# Todos

## Tools to Implement (from community MCP)

### Public / Market Data Tools
- [ ] `server_time` - Get Kraken server time (UTC)
- [ ] `system_status` - Get current system status / trading mode
- [ ] `asset_info` - Get asset metadata (supports filtering by assets and aclass)
- [ ] `tradable_asset_pairs` - Get tradable pairs & metadata (supports info filter)
- [ ] `ticker` - Get Level-1 ticker stats for trading pairs
- [ ] `ohlc` - Get OHLC candlestick data (supports interval: 1, 5, 15, 30, 60, 240, 1440, 10080, 21600 minutes)
- [ ] `order_book` - Get L2 order book (aggregated per price level, supports count param)
- [ ] `recent_trades` - Get recent trades (supports since for pagination)
- [ ] `recent_spreads` - Get recent top-of-book spreads (bid/ask)

### Private / Account & Trading Tools (requires API key/secret)
- [ ] `add_order` - Place a new order (market, limit, stop-loss, take-profit, trailing-stop, etc.)
- [ ] `cancel_order` - Cancel open order(s) by txid or userref
- [ ] `open_orders` - Fetch all open orders (supports userref filter)
- [ ] `amend_order` - Atomically amend an order in-place
- [ ] `cancel_all_orders_after` - Dead man's switch: cancel all orders after timeout
- [ ] `account_balance` - Get all cash balances
- [ ] `closed_orders` - Get closed orders history (supports filtering by date, userref, etc.)
- [ ] `trades_history` - Get trades history/fills (50 results per page)

## Infrastructure
- [ ] Run via HTTP instead of stdio
- [ ] Support running in Docker
- [ ] Build GitHub Action to run lint and tests on PRs
