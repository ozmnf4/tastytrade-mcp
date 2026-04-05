# Tastytrade MCP - To-Do List

## ✅ Completed

- [x] Created project structure
- [x] Created API wrapper
- [x] Created MCP server
- [x] Created README
- [x] Created SETUP_GUIDE
- [ ] Push to GitHub
- [ ] Add to OpenCode config

---

## ⏳ Pending

### Step 1: Get Tastytrade API Credentials

1. Go to [developer.tastytrade.com](https://developer.tastytrade.com)
2. Create account / log in
3. Create a new application
4. Copy API key

---

### Step 2: Configure Credentials

```bash
cd ~/tastytrade-mcp
cp .env.example .env
open .env
```

Fill in:
```
TASTYTRADE_USERNAME=your_username
TASTYTRADE_PASSWORD=your_password
TASTYTRADE_API_KEY=your_api_key
```

---

### Step 3: Test Connection

```bash
cd ~/tastytrade-mcp
node -e "
const api = require('./src/api');
new api().healthCheck().then(console.log);
"
```

---

### Step 4: Push to GitHub

```bash
cd ~/tastytrade-mcp
git init
git add -A
git commit -m "Initial commit: Tastytrade MCP Server"
git remote add origin https://github.com/ozmnf4/tastytrade-mcp.git
git push -u origin main
```

---

### Step 5: Add to OpenCode

Edit `~/.config/opencode/opencode.json`:
```json
{
  "mcp": {
    "tastytrade": {
      "type": "local",
      "command": ["node", "/Users/YOUR_USERNAME/tastytrade-mcp/src/server.js"],
      "enabled": true
    }
  }
}
```

---

## Quick Summary

| Task | Status |
|------|--------|
| Project created | ✅ Done |
| API wrapper | ✅ Done |
| MCP server | ✅ Done |
| README | ✅ Done |
| Get API credentials | ⏳ Pending |
| Configure .env | ⏳ Pending |
| Test connection | ⏳ Pending |
| Push to GitHub | ⏳ Pending |
| Add to OpenCode | ⏳ Pending |

---

*Last updated: 2026-04-05*
