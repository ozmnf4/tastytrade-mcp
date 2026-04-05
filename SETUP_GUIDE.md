# Tastytrade MCP Server - Setup Guide

## 📋 What You Need to Get

### From Tastytrade

1. **Tastytrade Account** (or sandbox account)
   - Website: [tastytrade.com](https://tastytrade.com)
   - Or: [developer.tastytrade.com](https://developer.tastytrade.com) for sandbox

2. **API Key**
   - Go to [developer.tastytrade.com](https://developer.tastytrade.com)
   - Create an application
   - Get your API key

3. **Login Credentials**
   - Your Tastytrade username
   - Your Tastytrade password

### From Your Computer

- **Node.js 18+**
  - Check: `node --version`
  - If missing: [nodejs.org](https://nodejs.org) or `brew install node`

---

## ✅ To-Do Checklist

### Step 1: Install Node.js
```bash
node --version
```

### Step 2: Clone the Project
```bash
# Already created at:
ls ~/tastytrade-mcp/
```

### Step 3: Install Dependencies
```bash
cd ~/tastytrade-mcp
npm install
```

### Step 4: Get API Credentials
1. Go to [developer.tastytrade.com](https://developer.tastytrade.com)
2. Sign up / Log in
3. Create a new application
4. Copy your API key

### Step 5: Create Environment File
```bash
cd ~/tastytrade-mcp
cp .env.example .env
```

### Step 6: Fill in Your Credentials
```bash
open .env
```

Fill in:
```env
TASTYTRADE_USERNAME=your_username
TASTYTRADE_PASSWORD=your_password
TASTYTRADE_API_KEY=your_api_key
```

### Step 7: Test Connection
```bash
cd ~/tastytrade-mcp
node -e "
const TastytradeAPI = require('./src/api');
const api = new TastytradeAPI();
api.healthCheck().then(console.log).catch(console.error);
"
```

**Expected output:**
```
🔐 Authenticating with Tastytrade API...
✅ Authentication successful
```

### Step 8: Get Your Username
```bash
echo $USER
```

### Step 9: Add to OpenCode

Create/edit `~/.config/opencode/opencode.json`:
```bash
mkdir -p ~/.config/opencode
cat > ~/.config/opencode/opencode.json << 'EOF'
{
  "mcp": {
    "tastytrade": {
      "type": "local",
      "command": ["node", "/Users/YOUR_USERNAME/tastytrade-mcp/src/server.js"],
      "enabled": true
    }
  }
}
EOF
```

Replace `YOUR_USERNAME` with output from Step 8.

### Step 10: Restart OpenCode and Verify
```bash
opencode mcp list
```

---

## 🚀 How to Run

### Test MCP Server
```bash
cd ~/tastytrade-mcp
node src/server.js
```

### Use in OpenCode
```
Show my Tastytrade positions
What's the price of AAPL?
Place an order to buy 1 AAPL
```

---

## 🔧 Troubleshooting

| Problem | Solution |
|---------|----------|
| "Auth failed" | Check username/password/API key |
| "No accounts" | Verify Tastytrade account is active |
| "Connection refused" | Check internet connection |

---

## 📞 Resources

- API Docs: [developer.tastytrade.com](https://developer.tastytrade.com)
- Tastytrade: [tastytrade.com](https://tastytrade.com)
- Support: Check developer portal

---

*Created: 2026-04-05*
