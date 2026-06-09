# Sharing Copilot Access

This guide explains how to share access to this app with users who don't have their own GitHub Copilot subscription.

## For Repository Owners: Creating a Shared Token

### Step 1: Generate a Personal Access Token

**Option A: Fine-Grained Token (Recommended - More Secure)**

1. Go to: **https://github.com/settings/personal-access-tokens/new**
2. Give it a descriptive name: `tinyChat Shared Token`
3. Select **Expiration**: 90 days (recommended)
4. **Repository access**: All repositories (or select specific repos)
5. **Permissions** → **Account permissions**:
   - `Copilot`: **Read-only** access
6. Click **Generate token**
7. **Copy the token immediately** (starts with `github_pat_` and is only shown once!)

**Option B: Classic Token**

1. Go to: **https://github.com/settings/tokens/new**
2. Give it a descriptive name: `tinyChat Shared Token`
3. Select **Expiration**: 90 days (recommended)
4. Select **Scopes**:
   - ✅ `copilot` - Access to GitHub Copilot
5. Click **Generate token**
6. **Copy the token immediately** (starts with `ghp_` and is only shown once!)

### Step 2: Share the Token Securely

Send the token via a secure channel:
- ✅ Password manager (1Password, LastPass)
- ✅ Encrypted messaging (Signal, WhatsApp)
- ✅ Slack/Teams DM
- ❌ Never commit to git or share in public channels

### Step 3: Tell Users to Run Setup

Users should:
```bash
npm install
npm run setup
```

When prompted "Do you have your own GitHub Copilot subscription?", they answer **"no"** and paste the shared token.

---

## For Users: Using a Shared Token

### Interactive Setup (Recommended)

```bash
npm install
npm run setup
```

When asked "Do you have your own GitHub Copilot subscription?":
- Type: **no**
- Paste the token provided by the repository owner
- Press Enter

The setup will verify the token works and save it to `.env`.

### Manual Setup

If you prefer to configure manually:

1. Create a `.env` file in the project root
2. Add the token:
   ```
   GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```
3. Save the file
4. Run `npm run dev`

---

## Token Security

### Best Practices

- 🔒 **Treat tokens like passwords** - never share publicly
- ♻️ **Rotate regularly** - generate new tokens every 90 days
- 👥 **Limit sharing** - only share with trusted team members
- 🗑️ **Revoke if compromised** - delete at https://github.com/settings/tokens

### Token Owner Requirements

⚠️ **Important**: The GitHub account that creates the token **must have an active Copilot subscription**. The token inherits the subscription access.

### Revoking Access

To revoke access for all users using a shared token:

1. Go to: https://github.com/settings/tokens
2. Find the token in the list
3. Click **Delete** or **Revoke**
4. Users will immediately lose access

---

## Troubleshooting

### "Invalid token format"
- Token must start with `ghp_` (classic) or `github_pat_` (fine-grained)
- Copy the entire token without extra spaces

### "Token is valid but no models available"
- The token owner's account needs an active Copilot subscription
- Ask the repository owner to verify their Copilot access

### "Shared token failed"
- Token may have expired (check expiration date)
- Token may have been revoked
- Ask the repository owner for a new token

---

## Alternative: GitHub Apps (For Organizations)

For larger teams or production use, consider using GitHub Apps instead of personal access tokens:

1. More granular permissions
2. Better audit logs
3. No user-specific rate limits
4. Can be managed by organization admins

Contact your GitHub organization admin for GitHub App setup.
