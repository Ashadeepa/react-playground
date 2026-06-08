import { execSync, spawnSync } from 'node:child_process';
import { platform, homedir } from 'node:os';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const isWin = platform() === 'win32';
const isMac = platform() === 'darwin';

const green = (msg) => console.log(`\x1b[32m${msg}\x1b[0m`);
const yellow = (msg) => console.log(`\x1b[33m${msg}\x1b[0m`);
const red = (msg) => console.error(`\x1b[31m${msg}\x1b[0m`);

// On Windows, find gh.exe in common install locations and add to PATH
function findGhOnWindows() {
  const candidates = [
    join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links'),
    join(process.env.ProgramFiles || 'C:\\Program Files', 'GitHub CLI'),
    join(process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', 'GitHub CLI'),
    join(homedir(), 'AppData', 'Local', 'GitHub CLI'),
  ];
  for (const dir of candidates) {
    if (existsSync(join(dir, 'gh.exe'))) return dir;
  }
  return null;
}

function commandExists(cmd) {
  try {
    execSync(isWin ? `where ${cmd}` : `which ${cmd}`, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function run(cmd) {
  execSync(cmd, { stdio: 'inherit' });
}

function hasCopilotScope() {
  try {
    const result = spawnSync('gh', ['auth', 'status'], { encoding: 'utf-8' });
    const output = (result.stdout || '') + (result.stderr || '');
    const scopesLine = output.split('\n').find(line => line.includes('Token scopes'));
    return scopesLine ? scopesLine.includes("'copilot'") : false;
  } catch {
    return false;
  }
}

// ─── Step 1: Install gh CLI ─────────────────────────────────────────────────

yellow('==> Step 1: Checking gh CLI...');

if (!commandExists('gh')) {
  yellow('gh CLI not found. Installing...');

  if (isWin) {
    run('winget install --id GitHub.cli -e --accept-source-agreements --accept-package-agreements');
    // winget installs gh but the current process PATH is stale — find and add it
    if (!commandExists('gh')) {
      const ghDir = findGhOnWindows();
      if (ghDir) {
        process.env.PATH = `${ghDir};${process.env.PATH}`;
        yellow(`Added ${ghDir} to PATH for this session.`);
      }
      if (!commandExists('gh')) {
        yellow('\ngh installed but not found in PATH.');
        yellow('Reopen your terminal and run: npm run setup');
        process.exit(1);
      }
    }
  } else if (isMac) {
    if (commandExists('brew')) {
      run('brew install gh');
    } else {
      red('Homebrew not found. Install gh manually: https://cli.github.com');
      process.exit(1);
    }
  } else {
    // Linux
    if (commandExists('apt-get')) {
      run('curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg');
      run('echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null');
      run('sudo apt-get update -q && sudo apt-get install -y gh');
    } else if (commandExists('dnf')) {
      run("sudo dnf install -y 'dnf-command(config-manager)'");
      run('sudo dnf config-manager --add-repo https://cli.github.com/packages/rpm/gh-cli.repo');
      run('sudo dnf install -y gh');
    } else {
      red('Unsupported Linux distro. Install gh manually: https://cli.github.com');
      process.exit(1);
    }
  }
  green('gh CLI installed successfully.');
} else {
  green('gh CLI already installed.');
}

// ─── Step 2: Authenticate with GitHub ───────────────────────────────────────

yellow('\n==> Step 2: Checking GitHub authentication...');

try {
  execSync('gh auth status', { stdio: 'ignore' });
  green('Already authenticated with GitHub.');
  run('gh auth status');
} catch {
  yellow('Not logged in. Starting GitHub login...');
  const result = spawnSync('gh', ['auth', 'login'], { stdio: 'inherit' });
  if (result.status !== 0) {
    red('GitHub login failed. Run "gh auth login" manually.');
    process.exit(result.status || 1);
  }
}

// ─── Step 3: Verify Copilot access ─────────────────────────────────────────

yellow('\n==> Step 3: Verifying GitHub Copilot access...');

// 3a: Check for copilot scope, auto-refresh if missing
if (!hasCopilotScope()) {
  yellow('Token missing "copilot" scope. Refreshing authentication...');
  const refreshResult = spawnSync('gh', ['auth', 'refresh', '-h', 'github.com', '-s', 'copilot'], {
    stdio: 'inherit',
  });
  if (refreshResult.status !== 0) {
    red('Failed to add copilot scope. Try manually: gh auth refresh -h github.com -s copilot');
    process.exit(refreshResult.status || 1);
  }

  if (!hasCopilotScope()) {
    red('Copilot scope still not present after refresh.');
    red('Try: gh auth logout && npm run setup');
    process.exit(1);
  }
  green('Copilot scope added successfully.');
} else {
  green('Copilot scope already present.');
}

// 3b: SDK smoke test — verify Copilot subscription works end-to-end
yellow('Validating Copilot SDK access (this may take a few seconds)...');
let client;
try {
  const { CopilotClient } = await import('@github/copilot-sdk');
  client = new CopilotClient();
  await client.start();

  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Timed out after 15s')), 15000);
  });
  const models = await Promise.race([client.listModels(), timeout]);
  clearTimeout(timer);

  if (!models || models.length === 0) {
    throw new Error('No models returned — Copilot access may not be active.');
  }

  green(`Copilot access verified! (${models.length} models available)`);
} catch (err) {
  const msg = err.message || String(err);

  if (msg.includes('authentication') || msg.includes('401') || msg.includes('403') || msg.includes('not created')) {
    red('\n✗ GitHub Copilot subscription required.');
    red('  This app uses the GitHub Copilot SDK which requires an active Copilot subscription.\n');
    red('  To get access:');
    red('    • Individual: https://github.com/features/copilot');
    red('    • Organization: Ask your admin to assign you a Copilot seat\n');
    red('  After getting access, re-run: npm run setup');
  } else {
    red(`\n✗ Copilot verification failed: ${msg}`);
    red('  Run "gh auth status" to check your authentication setup.');
    red('  If the problem persists, try: gh auth logout && npm run setup');
  }
  process.exit(1);
} finally {
  await client?.stop?.();
}

// ─── Done ───────────────────────────────────────────────────────────────────

green('\n==> Setup complete! Run: npm run dev');
