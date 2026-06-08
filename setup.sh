#!/usr/bin/env bash
set -e

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}==> Checking gh CLI...${NC}"

if ! command -v gh &>/dev/null; then
  echo -e "${YELLOW}gh CLI not found. Installing...${NC}"

  if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    if command -v apt-get &>/dev/null; then
      curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg \
        | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
      echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" \
        | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
      sudo apt-get update -q && sudo apt-get install -y gh
    elif command -v dnf &>/dev/null; then
      sudo dnf install -y 'dnf-command(config-manager)'
      sudo dnf config-manager --add-repo https://cli.github.com/packages/rpm/gh-cli.repo
      sudo dnf install -y gh
    else
      echo "Unsupported Linux distro. Install gh manually: https://cli.github.com"
      exit 1
    fi
  elif [[ "$OSTYPE" == "darwin"* ]]; then
    if command -v brew &>/dev/null; then
      brew install gh
    else
      echo "Homebrew not found. Install gh manually: https://cli.github.com"
      exit 1
    fi
  elif [[ "$OSTYPE" == "msys"* ]] || [[ "$OSTYPE" == "cygwin"* ]]; then
    winget install --id GitHub.cli
  else
    echo "Unknown OS. Install gh manually: https://cli.github.com"
    exit 1
  fi
else
  echo -e "${GREEN}gh CLI already installed: $(gh --version | head -1)${NC}"
fi

echo -e "${YELLOW}==> Checking gh auth status...${NC}"
if ! gh auth status &>/dev/null; then
  echo -e "${YELLOW}Not logged in. Starting GitHub login...${NC}"
  gh auth login
else
  echo -e "${GREEN}Already authenticated with GitHub.${NC}"
  gh auth status
fi

echo ""
echo -e "${GREEN}==> Setup complete! Run: npm install && npm run dev${NC}"
