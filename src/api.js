/**
 * Tastytrade API Wrapper
 * Handles OAuth authentication, REST API calls, and WebSocket connections
 * 
 * Docs: https://developer.tastytrade.com
 */

const axios = require('axios');
const WebSocket = require('ws');
require('dotenv').config();

class TastytradeAPI {
    constructor() {
        this.accessToken = null;
        this.refreshToken = null;
        this.tokenExpiry = null;
        this.sessionToken = null;
        this.accountNumbers = [];
        
        // Configuration from environment
        this.apiUrl = process.env.TASTYTRADE_API_URL || 'https://api.tastytrade.com';
        this.streamUrl = process.env.TASTYTRADE_STREAM_URL || 'wss://stream.tastytrade.com';
        this.sandboxUrl = process.env.TASTYTRADE_SANDBOX_URL || 'https://api.tastytrade.com';
        
        this.username = process.env.TASTYTRADE_USERNAME;
        this.password = process.env.TASTYTRADE_PASSWORD;
        this.apiKey = process.env.TASTYTRADE_API_KEY;
        
        // Use sandbox if enabled
        this.baseUrl = process.env.TASTYTRADE_SANDBOX === 'true' ? this.sandboxUrl : this.apiUrl;
        
        this.ws = null;
        this.messageHandlers = new Map();
    }

    // ============ OAUTH AUTHENTICATION ============
    
    async login() {
        console.log('🔐 Authenticating with Tastytrade API...');
        
        try {
            // Step 1: Get an access token
            const tokenResponse = await axios.post(`${this.baseUrl}/oauth/token`, {
                grant_type: 'password',
                username: this.username,
                password: this.password
            }, {
                headers: {
                    'Authorization': `Basic ${Buffer.from(this.apiKey + ':').toString('base64')}`,
                    'Content-Type': 'application/json'
                }
            });

            this.accessToken = tokenResponse.data.access_token;
            this.refreshToken = tokenResponse.data.refresh_token;
            this.tokenExpiry = Date.now() + (tokenResponse.data.expires_in * 1000);

            // Step 2: Create a session
            const sessionResponse = await axios.post(`${this.baseUrl}/sessions`, {
                "login-secret": this.password
            }, {
                headers: {
                    'Authorization': `Bearer ${this.accessToken}`,
                    'Content-Type': 'application/json'
                }
            });

            this.sessionToken = sessionResponse.data['session-token'];
            
            console.log('✅ Authentication successful');
            console.log(`   Token expires in: ${tokenResponse.data.expires_in} seconds`);
            
            return {
                success: true,
                accessToken: this.accessToken,
                sessionToken: this.sessionToken
            };
        } catch (error) {
            console.error('❌ Authentication failed:', error.response?.data?.message || error.message);
            return {
                success: false,
                error: error.response?.data?.message || error.message
            };
        }
    }

    async refreshTokenIfNeeded() {
        if (!this.accessToken || Date.now() >= this.tokenExpiry - 60000) {
            return await this.login();
        }
        return { success: true, accessToken: this.accessToken };
    }

    // ============ API CALL HELPER ============
    
    async apiCall(method, endpoint, data = null) {
        await this.refreshTokenIfNeeded();
        
        try {
            const config = {
                method,
                url: `${this.baseUrl}${endpoint}`,
                headers: {
                    'Authorization': `Bearer ${this.accessToken}`,
                    'Content-Type': 'application/json'
                }
            };

            if (data) {
                config.data = data;
            }

            const response = await axios(config);
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.message || error.message,
                status: error.response?.status
            };
        }
    }

    // ============ ACCOUNT METHODS ============
    
    async getAccounts() {
        const result = await this.apiCall('GET', '/accounts');
        if (result.success && result.data?.['items']) {
            this.accountNumbers = result.data['items'].map(a => a['account-number']);
        }
        return result;
    }

    async getAccount(accountNumber) {
        return await this.apiCall('GET', `/accounts/${accountNumber}`);
    }

    async getAccountBalance(accountNumber) {
        return await this.apiCall('GET', `/accounts/${accountNumber}/balances`);
    }

    async getNetLiq(accountNumber) {
        return await this.apiCall('GET', `/accounts/${accountNumber}/balances?fields=net-liquidating-value`);
    }

    // ============ POSITION METHODS ============
    
    async getPositions(accountNumber) {
        if (!accountNumber && this.accountNumbers.length > 0) {
            accountNumber = this.accountNumbers[0];
        }
        return await this.apiCall('GET', `/accounts/${accountNumber}/positions`);
    }

    async getPosition(accountNumber, symbol) {
        return await this.apiCall('GET', `/accounts/${accountNumber}/positions/${symbol}`);
    }

    // ============ ORDER METHODS ============
    
    async getOrders(accountNumber = null, status = null) {
        let endpoint = '/orders';
        const params = [];
        
        if (accountNumber) params.push(`account-id=${accountNumber}`);
        if (status) params.push(`status=${status}`);
        
        if (params.length) {
            endpoint += '?' + params.join('&');
        }
        
        return await this.apiCall('GET', endpoint);
    }

    async getOrder(orderId) {
        return await this.apiCall('GET', `/orders/${orderId}`);
    }

    async placeOrder(accountNumber, orderData) {
        return await this.apiCall('POST', `/accounts/${accountNumber}/orders`, orderData);
    }

    async cancelOrder(orderId) {
        return await this.apiCall('DELETE', `/orders/${orderId}`);
    }

    async cancelAllOrders(accountNumber) {
        return await this.apiCall('DELETE', `/accounts/${accountNumber}/orders`);
    }

    // ============ MARKET DATA METHODS ============
    
    async getQuote(symbol) {
        return await this.apiCall('GET', `/instruments/${encodeURIComponent(symbol)}/quoted`);
    }

    async getQuotes(symbols) {
        const symbolList = Array.isArray(symbols) ? symbols.join(',') : symbols;
        return await this.apiCall('GET', `/instruments/quotes?symbol=${encodeURIComponent(symbolList)}`);
    }

    async searchSymbols(query) {
        return await this.apiCall('GET', `/instruments/search?query=${encodeURIComponent(query)}`);
    }

    async getOptionChain(underlyingSymbol) {
        return await this.apiCall('GET', `/instruments/options/chain?symbol=${encodeURIComponent(underlyingSymbol)}`);
    }

    async getHistoricalPrices(symbol, interval, duration) {
        const params = new URLSearchParams({
            interval: interval || 'day',
            duration: duration || '60'
        });
        return await this.apiCall('GET', `/instruments/${encodeURIComponent(symbol)}/prices?${params}`);
    }

    // ============ WATCHLIST METHODS ============
    
    async getWatchlists() {
        return await this.apiCall('GET', '/watchlists');
    }

    async getWatchlist(id) {
        return await this.apiCall('GET', `/watchlists/${id}`);
    }

    // ============ TRANSACTIONS ============
    
    async getTransactions(accountNumber, startDate, endDate) {
        let endpoint = `/accounts/${accountNumber}/transactions`;
        const params = [];
        if (startDate) params.push(`start-date=${startDate}`);
        if (endDate) params.push(`end-date=${endDate}`);
        if (params.length) endpoint += '?' + params.join('&');
        return await this.apiCall('GET', endpoint);
    }

    // ============ WEBSOCKET METHODS ============
    
    async connectWebSocket() {
        return new Promise((resolve, reject) => {
            if (this.ws && this.ws.readyState === WebSocket.OPEN) {
                resolve();
                return;
            }

            console.log('🔌 Connecting to Tastytrade WebSocket...');
            
            this.ws = new WebSocket(`${this.streamUrl}/quotes`);
            
            this.ws.on('open', () => {
                console.log('✅ WebSocket connected');
                
                // Authenticate if we have a session token
                if (this.sessionToken) {
                    this.ws.send(JSON.stringify({
                        action: 'auth',
                        token: this.sessionToken
                    }));
                }
            });

            this.ws.on('message', (data) => {
                const message = JSON.parse(data);
                this.handleMessage(message);
            });

            this.ws.on('error', (error) => {
                console.error('❌ WebSocket error:', error.message);
                reject(error);
            });

            this.ws.on('close', () => {
                console.log('⚠️ WebSocket disconnected');
                this.ws = null;
            });
        });
    }

    handleMessage(message) {
        if (message.type && this.messageHandlers.has(message.type)) {
            this.messageHandlers.get(message.type).forEach(handler => handler(message.data));
        }
    }

    onMessage(type, handler) {
        if (!this.messageHandlers.has(type)) {
            this.messageHandlers.set(type, []);
        }
        this.messageHandlers.get(type).push(handler);
    }

    subscribeToSymbol(symbol) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({
                action: 'subscribe',
                channel: 'quotes',
                symbol: symbol
            }));
        }
    }

    unsubscribeFromSymbol(symbol) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({
                action: 'unsubscribe',
                channel: 'quotes',
                symbol: symbol
            }));
        }
    }

    disconnectWebSocket() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
    }

    // ============ HEALTH CHECK ============
    
    async healthCheck() {
        const result = await this.login();
        if (result.success) {
            const accounts = await this.getAccounts();
            return {
                success: true,
                connected: true,
                sessionToken: this.sessionToken ? 'active' : 'none',
                accountCount: this.accountNumbers.length,
                accounts: this.accountNumbers
            };
        }
        return { success: false, connected: false };
    }
}

module.exports = TastytradeAPI;
