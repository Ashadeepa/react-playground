import { execSync, spawn } from 'node:child_process';
import { platform } from 'node:os';

const isWin = platform() === 'win32';

const green = (msg) => console.log(`\x1b[32m${msg}\x1b[0m`);
const yellow = (msg) => console.log(`\x1b[33m${msg}\x1b[0m`);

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

// Check gh CLI
yellow('==> Checking gh CLI...');

if (!commandExists('gh')) {
  yellow('gh CLI not found. Installing...');

  if (isWin) {
    run('winget install --id GitHub.cli -e --accept-source-agreements --accept-package-agreements');
  } else if (platform() === 'darwin') {
    if (commandExists('brew')) {
      run('brew install gh');
    } else {
      console.error('Homebrew not found. Install gh manually: https://cli.github.com');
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
      console.error('Unsupported Linux distro. Install gh manually: https://cli.github.com');
      process.exit(1);
    }
  }
} else {
  green('gh CLI already installed.');
}

// Check auth
yellow('==> Checking gh auth status...');

try {
  execSync('gh auth status', { stdio: 'ignore' });
  green('Already authenticated with GitHub.');
  run('gh auth status');
} catch {
  yellow('Not logged in. Starting GitHub login...');
  const child = spawn('gh', ['auth', 'login'], { stdio: 'inherit' });
  child.on('close', (code) => {
    if (code === 0) {
      green('\n==> Setup complete! Run: npm install && npm run dev');
    } else {
      process.exit(code);
    }
  });
}
