# Kraken Pro MCP Server - Implementation Plan

## Project Overview

A TypeScript Node.js MCP (Model Context Protocol) server that provides tools for interacting with the Kraken cryptocurrency exchange via API.

---

## Project Structure

```
kraken-mcp/
├── src/
│   ├── index.ts              # MCP server entry point
│   ├── kraken-client.ts      # Kraken API wrapper
│   ├── types.ts              # TypeScript interfaces
│   └── tools/
│       ├── public-tools.ts   # Public market data tools
│       └── private-tools.ts  # Account/trading tools (requires auth)
├── dist/                     # Compiled output
├── biome.json                # Linting config
├── tsconfig.json             # TypeScript config
├── package.json              # Dependencies & scripts
├── .gitignore                # Git ignores
└── README.md                 # Documentation
```

---

## MCP Tools to Implement

### Public Tools (No API credentials required)

1. **`get_ticker`** - Get real-time price/volume for trading pairs (e.g., `BTC/USD`)
2. **`get_asset_info`** - Get details about available cryptocurrencies
3. **`get_tradable_pairs`** - List all available trading pairs with info
4. **`get_ohlc`** - Get OHLC (candlestick) historical data
5. **`get_order_book`** - Get current order book depth
6. **`get_recent_trades`** - Get recent trades for a pair
7. **`get_system_status`** - Check Kraken API status

### Private Tools (Requires API credentials)

8. **`get_balance`** - Get account balances for all assets
9. **`get_open_orders`** - List all open orders
10. **`get_closed_orders`** - Get order history
11. **`add_order`** - Place buy/sell orders (market/limit)
12. **`cancel_order`** - Cancel specific order by ID
13. **`cancel_all_orders`** - Cancel all open orders
14. **`get_trade_history`** - Get past trade history

---

## Technology Stack

### Package Manager
- **pnpm** v10.x

### Core Dependencies
- **`@modelcontextprotocol/sdk`** ^1.12.0 - MCP server SDK
- **`node-kraken-api`** ^3.0.0 - Kraken API client (typed, with auth & rate limiting)
- **`zod`** ^3.23.0 - Runtime validation

### Development Dependencies
- **`typescript`** ^5.8.0
- **`@types/node`** ^22.15.0
- **`tsx`** ^4.19.0 - Fast TypeScript execution
- **`@biomejs/biome`** ^1.9.0 - Linter & formatter
- **`@ivangabriele/biome-config`** ^1.1.0 - Community Biome config

### Why `node-kraken-api`?
- Well-typed TypeScript support
- Handles HMAC-SHA512 authentication
- Built-in rate limiting
- Active maintenance
- Battle-tested in production

---

## Configuration

### Environment Variables

```bash
# Required for private tools
KRAKEN_API_KEY=your-api-key
KRAKEN_API_SECRET=your-api-secret

# Optional: affects rate limits
KRAKEN_TIER=starter  # Options: starter, intermediate, pro
```

### MCP Server Configuration
- **Name**: `kraken-mcp`
- **Version**: `1.0.0`
- **Transport**: stdio

---

## Tool Schemas

### Example: get_ticker

```typescript
{
  name: "get_ticker",
  description: "Get real-time ticker data for trading pairs",
  parameters: {
    pair: string  // e.g., "BTCUSD", "ETHUSD"
  }
}
```

### Example: add_order (private)

```typescript
{
  name: "add_order",
  description: "Place a buy or sell order on Kraken",
  parameters: {
    pair: string,      // Trading pair (e.g., "XXBTZUSD")
    type: enum,        // "buy" | "sell"
    ordertype: enum,   // "market" | "limit"
    volume: number,    // Order volume
    price?: number     // Required for limit orders
  }
}
```

---

## NPM Scripts

```json
{
  "build": "tsc",
  "dev": "tsx src/index.ts",
  "lint": "biome lint .",
  "format": "biome format . --write",
  "check": "biome check . --write",
  "start": "node dist/index.js"
}
```

---

## Biome Configuration

Extends **`@ivangabriele/biome-config`** (popular community standard) with overrides:
- Single quotes
- Semicolons: asNeeded
- Line width: 100 characters
- Organize imports: enabled

---

## TypeScript Configuration

- Target: ES2022
- Module: Node16
- Strict mode: enabled
- Output: `dist/`
- Source maps: enabled

---

## Security Considerations

- API keys stored in environment variables only
- Private tools validate credentials and throw descriptive errors if missing
- No logging of sensitive data (keys, secrets, order details)
- Rate limiting handled by client library

---

## Usage

### Claude Desktop Configuration

```json
{
  "mcpServers": {
    "kraken": {
      "command": "node",
      "args": ["/path/to/kraken-mcp/dist/index.js"],
      "env": {
        "KRAKEN_API_KEY": "your-key",
        "KRAKEN_API_SECRET": "your-secret"
      }
    }
  }
}
```

### Testing Without API Keys

The server includes public tools that work immediately without credentials:
- `get_system_status` - Check if Kraken API is online
- `get_ticker` - Get BTC/USD price
- `get_asset_info` - List available assets

---

## Implementation Phases

### Phase 1: Foundation
- [ ] Initialize pnpm project
- [ ] Install dependencies
- [ ] Configure TypeScript
- [ ] Configure Biome
- [ ] Create basic MCP server structure

### Phase 2: Public Tools
- [ ] Implement Kraken client wrapper
- [ ] Add public API tools (ticker, assets, pairs, OHLC, order book, trades, status)

### Phase 3: Private Tools
- [ ] Implement authentication handling
- [ ] Add private API tools (balance, orders, trades)
- [ ] Add trading tools (add_order, cancel_order, etc.)

### Phase 4: Polish
- [ ] Add error handling
- [ ] Add comprehensive README
- [ ] Test all tools

---

## Getting Kraken API Keys

1. Log in to [Kraken](https://kraken.com)
2. Go to Settings → API
3. Create a new API key
4. Enable permissions needed:
   - **Query**: Check account balances, orders, history
   - **Orders and trades**: Place/cancel orders
5. Copy the API Key and Private Key to your environment variables

---

## Resources

- [Kraken API Documentation](https://docs.kraken.com/rest/)
- [MCP SDK Documentation](https://github.com/modelcontextprotocol/typescript-sdk)
- [node-kraken-api GitHub](https://github.com/jpcx/node-kraken-api)
- [Biome Configuration Guide](https://biomejs.dev/guides/configure-biome/)

---

## Notes

- Rate limits vary by tier: Starter (15 req/s), Intermediate (20 req/s), Pro (20 req/s)
- Some pairs use different naming (e.g., `XXBTZUSD` for BTC/USD)
- The server gracefully handles missing credentials for private tools
- All API responses are validated with Zod schemas
