# Tastytrade MCP Server

MCP (Model Context Protocol) server for Tastytrade trading platform. Provides AI assistants with tools to read positions, place orders, access market data, and more.

## Features

- **Account Management**: View accounts, balances, net liquidating value
- **Position Tracking**: Monitor open positions
- **Order Management**: Place, modify, and cancel orders
- **Market Data**: Get quotes, option chains, historical prices
- **Symbol Search**: Find symbols by name or ticker
- **Watchlists**: Read your watchlists
- **Transactions**: View account history
- **Sandbox Mode**: Test without risking real money

## Prerequisites

- Node.js 18+
- Tastytrade account (or sandbox account)
- API key from [developer.tastytrade.com](https://developer.tastytrade.com)

## Setup

### 1. Clone and Install

```bash
git clone https://github.com/YOUR_USERNAME/tastytrade-mcp.git ~/tastytrade-mcp
cd ~/tastytrade-mcp
npm install
```

### 2. Get API Credentials

1. Go to [developer.tastytrade.com](https://developer.tastytrade.com)
2. Create an account or log in
3. Create a new application to get your API key
4. Note your Tastytrade login credentials

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:
```env
TASTYTRADE_USERNAME=your_username
TASTYTRADE_PASSWORD=your_password
TASTYTRADE_API_KEY=your_api_key
```

### 4. Test Connection

```bash
node -e "
const TastytradeAPI = require('./src/api');
const api = new TastytradeAPI();
api.healthCheck().then(console.log);
"
```

### 5. Add to OpenCode

Add to `~/.config/opencode/opencode.json`:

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

### 6. Restart OpenCode and Verify

```bash
opencode mcp list
```

## Available Tools

### Account
- `tt_accounts` - List all accounts
- `tt_account_info` - Get account details
- `tt_account_balance` - Get balances
- `tt_net_liq` - Get net liquidating value

### Positions
- `tt_positions` - List all positions
- `tt_position` - Get specific position

### Orders
- `tt_orders` - List orders
- `tt_order` - Get order details
- `tt_place_order` - Place new order
- `tt_cancel_order` - Cancel order
- `tt_cancel_all_orders` - Cancel all orders

### Market Data
- `tt_quote` - Get single quote
- `tt_quotes` - Get multiple quotes
- `tt_search_symbols` - Search symbols
- `tt_option_chain` - Get option chain
- `tt_historical_prices` - Get price history

### Watchlists & Transactions
- `tt_watchlists` - List watchlists
- `tt_watchlist` - Get watchlist details
- `tt_transactions` - Get transactions

### Utility
- `tt_health_check` - Verify connection

## Usage Examples

### Check Your Positions
```
Use tt_positions to show my current positions
```

### Get a Quote
```
What's the current price of AAPL?
Use tt_quote with symbol "AAPL"
```

### Place an Order
```
Use tt_place_order to buy 1 share of AAPL at market
```

### Get Option Chain
```
Show me the AAPL options chain
Use tt_option_chain with underlyingSymbol "AAPL"
```

### Search for Symbols
```
Find stock symbols for Apple
Use tt_search_symbols with query "Apple"
```

## Sandbox Mode

To test without real money:

```env
TASTYTRADE_SANDBOX=true
```

Create a sandbox account at [developer.tastytrade.com](https://developer.tastytrade.com).

## Troubleshooting

### "Authentication failed"
- Verify username/password are correct
- Check API key is valid
- Ensure Tastytrade account is active

### "Connection refused"
- Check internet connection
- Verify API URL is correct

### "Account not found"
- Verify you have a Tastytrade account
- Check account has proper permissions

## Architecture

```
Claude Code  ←→  MCP Server (stdio)  ←→  Tastytrade REST API
```

## Documentation

- API Docs: [developer.tastytrade.com](https://developer.tastytrade.com)
- SDKs: Python, JavaScript available

## License

MIT
