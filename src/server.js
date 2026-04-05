#!/usr/bin/env node

/**
 * Tastytrade MCP Server
 * Provides Claude Code with tools to interact with Tastytrade trading platform
 * 
 * Docs: https://developer.tastytrade.com
 */

const readline = require('readline');
const TastytradeAPI = require('./api');

const api = new TastytradeAPI();

// MCP Protocol helpers
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: false
});

let messageBuffer = '';

rl.on('line', (line) => {
    if (line.trim() === '') return;
    messageBuffer += line;
    
    try {
        const message = JSON.parse(messageBuffer);
        messageBuffer = '';
        handleMessage(message);
    } catch (e) {
        // Continue buffering
    }
});

async function handleMessage(message) {
    const { method, id, params } = message;

    switch (method) {
        case 'initialize':
            sendResponse(id, {
                protocolVersion: '2024-11-05',
                capabilities: { tools: {} },
                serverInfo: { name: 'tastytrade-mcp', version: '1.0.0' }
            });
            break;

        case 'tools/list':
            sendResponse(id, { tools: TOOL_DEFINITIONS });
            break;

        case 'tools/call':
            await handleToolCall(id, params);
            break;

        case 'notifications/initialized':
            // Client ready
            break;

        default:
            console.error('Unknown method:', method);
    }
}

async function handleToolCall(id, params) {
    const { name, arguments: args } = params;
    
    try {
        let result;
        
        switch (name) {
            // ========== ACCOUNT TOOLS ==========
            case 'tt_accounts':
                result = await api.getAccounts();
                break;

            case 'tt_account_info':
                result = await api.getAccount(args?.accountNumber);
                break;

            case 'tt_account_balance':
                result = await api.getAccountBalance(args?.accountNumber);
                break;

            case 'tt_net_liq':
                result = await api.getNetLiq(args?.accountNumber);
                break;

            // ========== POSITION TOOLS ==========
            case 'tt_positions':
                result = await api.getPositions(args?.accountNumber);
                break;

            case 'tt_position':
                result = await api.getPosition(args?.accountNumber, args?.symbol);
                break;

            // ========== ORDER TOOLS ==========
            case 'tt_orders':
                result = await api.getOrders(args?.accountNumber, args?.status);
                break;

            case 'tt_order':
                result = await api.getOrder(args?.orderId);
                break;

            case 'tt_place_order':
                result = await api.placeOrder(args?.accountNumber, args?.orderData);
                break;

            case 'tt_cancel_order':
                result = await api.cancelOrder(args?.orderId);
                break;

            case 'tt_cancel_all_orders':
                result = await api.cancelAllOrders(args?.accountNumber);
                break;

            // ========== MARKET DATA TOOLS ==========
            case 'tt_quote':
                result = await api.getQuote(args?.symbol);
                break;

            case 'tt_quotes':
                result = await api.getQuotes(args?.symbols);
                break;

            case 'tt_search_symbols':
                result = await api.searchSymbols(args?.query);
                break;

            case 'tt_option_chain':
                result = await api.getOptionChain(args?.underlyingSymbol);
                break;

            case 'tt_historical_prices':
                result = await api.getHistoricalPrices(args?.symbol, args?.interval, args?.duration);
                break;

            // ========== WATCHLIST TOOLS ==========
            case 'tt_watchlists':
                result = await api.getWatchlists();
                break;

            case 'tt_watchlist':
                result = await api.getWatchlist(args?.id);
                break;

            // ========== TRANSACTIONS ==========
            case 'tt_transactions':
                result = await api.getTransactions(args?.accountNumber, args?.startDate, args?.endDate);
                break;

            // ========== HEALTH CHECK ==========
            case 'tt_health_check':
                result = await api.healthCheck();
                break;

            default:
                result = { success: false, error: `Unknown tool: ${name}` };
        }

        sendResponse(id, {
            content: [{
                type: 'text',
                text: JSON.stringify(result, null, 2)
            }]
        });

    } catch (error) {
        sendResponse(id, {
            content: [{
                type: 'text',
                text: JSON.stringify({ success: false, error: error.message })
            }],
            isError: true
        });
    }
}

function sendResponse(id, result) {
    console.log(JSON.stringify({ id, ...result }));
}

// ========== TOOL DEFINITIONS ==========
const TOOL_DEFINITIONS = [
    // Account Tools
    {
        name: 'tt_accounts',
        description: 'Get all Tastytrade accounts for the user',
        inputSchema: { type: 'object', properties: {} }
    },
    {
        name: 'tt_account_info',
        description: 'Get detailed information about a specific account',
        inputSchema: {
            type: 'object',
            properties: { accountNumber: { type: 'string', description: 'Account number' } }
        }
    },
    {
        name: 'tt_account_balance',
        description: 'Get balance information for an account (cash, buying power, etc.)',
        inputSchema: {
            type: 'object',
            properties: { accountNumber: { type: 'string', description: 'Account number' } }
        }
    },
    {
        name: 'tt_net_liq',
        description: 'Get net liquidating value for an account',
        inputSchema: {
            type: 'object',
            properties: { accountNumber: { type: 'string', description: 'Account number' } }
        }
    },

    // Position Tools
    {
        name: 'tt_positions',
        description: 'Get all open positions for an account',
        inputSchema: {
            type: 'object',
            properties: { accountNumber: { type: 'string', description: 'Account number' } }
        }
    },
    {
        name: 'tt_position',
        description: 'Get a specific position by account and symbol',
        inputSchema: {
            type: 'object',
            properties: {
                accountNumber: { type: 'string' },
                symbol: { type: 'string' }
            }
        }
    },

    // Order Tools
    {
        name: 'tt_orders',
        description: 'List all orders, optionally filtered by account or status',
        inputSchema: {
            type: 'object',
            properties: {
                accountNumber: { type: 'string' },
                status: { type: 'string', description: 'Filter by status: open, filled, canceled' }
            }
        }
    },
    {
        name: 'tt_order',
        description: 'Get details of a specific order by ID',
        inputSchema: {
            type: 'object',
            properties: { orderId: { type: 'number' } }
        }
    },
    {
        name: 'tt_place_order',
        description: 'Place a new trading order',
        inputSchema: {
            type: 'object',
            properties: {
                accountNumber: { type: 'string' },
                orderData: { 
                    type: 'object',
                    description: 'Order object with symbol, quantity, side, order-type, etc.',
                    properties: {
                        symbol: { type: 'string' },
                        quantity: { type: 'number' },
                        action: { type: 'string', enum: ['Buy', 'Sell'] },
                        orderType: { type: 'string', enum: ['Market', 'Limit', 'Stop', 'StopLimit'] },
                        price: { type: 'number' },
                        timeInForce: { type: 'string', enum: ['Day', 'GTC', 'IOC', 'FOK'] }
                    }
                }
            }
        }
    },
    {
        name: 'tt_cancel_order',
        description: 'Cancel a specific order by ID',
        inputSchema: {
            type: 'object',
            properties: { orderId: { type: 'number' } }
        }
    },
    {
        name: 'tt_cancel_all_orders',
        description: 'Cancel all open orders for an account',
        inputSchema: {
            type: 'object',
            properties: { accountNumber: { type: 'string' } }
        }
    },

    // Market Data Tools
    {
        name: 'tt_quote',
        description: 'Get current quote for a single symbol',
        inputSchema: {
            type: 'object',
            properties: { symbol: { type: 'string' } },
            required: ['symbol']
        }
    },
    {
        name: 'tt_quotes',
        description: 'Get current quotes for multiple symbols',
        inputSchema: {
            type: 'object',
            properties: { symbols: { type: 'array', items: { type: 'string' } } }
        }
    },
    {
        name: 'tt_search_symbols',
        description: 'Search for symbols by name or ticker',
        inputSchema: {
            type: 'object',
            properties: { query: { type: 'string' } },
            required: ['query']
        }
    },
    {
        name: 'tt_option_chain',
        description: 'Get option chain for an underlying symbol',
        inputSchema: {
            type: 'object',
            properties: { underlyingSymbol: { type: 'string' } },
            required: ['underlyingSymbol']
        }
    },
    {
        name: 'tt_historical_prices',
        description: 'Get historical price data',
        inputSchema: {
            type: 'object',
            properties: {
                symbol: { type: 'string' },
                interval: { type: 'string', default: 'day', description: '1, 5, 15, 30, day, week' },
                duration: { type: 'string', default: '60', description: 'Number of intervals' }
            },
            required: ['symbol']
        }
    },

    // Watchlist Tools
    {
        name: 'tt_watchlists',
        description: 'Get all watchlists',
        inputSchema: { type: 'object', properties: {} }
    },
    {
        name: 'tt_watchlist',
        description: 'Get a specific watchlist by ID',
        inputSchema: {
            type: 'object',
            properties: { id: { type: 'string' } }
        }
    },

    // Transaction Tools
    {
        name: 'tt_transactions',
        description: 'Get transactions for an account',
        inputSchema: {
            type: 'object',
            properties: {
                accountNumber: { type: 'string' },
                startDate: { type: 'string', description: 'YYYY-MM-DD' },
                endDate: { type: 'string', description: 'YYYY-MM-DD' }
            }
        }
    },

    // Health Check
    {
        name: 'tt_health_check',
        description: 'Verify connection to Tastytrade API',
        inputSchema: { type: 'object', properties: {} }
    }
];

console.error('🚀 Tastytrade MCP Server starting...');
console.error('📡 Ready for MCP connections');
