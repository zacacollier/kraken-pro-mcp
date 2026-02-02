#!/usr/bin/env node

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { KrakenClient } from './kraken-client.js'

const server = new McpServer({
	name: 'kraken-mcp',
	version: '1.0.0',
})

const client = new KrakenClient()

// Tool: get_system_status
server.registerTool(
	'get_system_status',
	{
		description: 'Check if Kraken API is online and operational',
		inputSchema: {},
		title: 'Get System Status',
	},
	async () => {
		const status = await client.getSystemStatus()
		if (status.error.length > 0) {
			return {
				content: [{ text: `Error: ${status.error.join(', ')}`, type: 'text' }],
			}
		}
		return {
			content: [
				{
					text: `Kraken API Status: ${status.result.status}\nTimestamp: ${status.result.timestamp}`,
					type: 'text',
				},
			],
		}
	},
)

// Tool: get_ticker
server.registerTool(
	'get_ticker',
	{
		description: 'Get real-time ticker data for a trading pair (default: BTC/USD)',
		inputSchema: {
			pair: z.string().describe('Trading pair (e.g., XBTUSD, ETHUSD)'),
		},
		title: 'Get Ticker',
	},
	async ({ pair }) => {
		const ticker = await client.getTicker(pair)
		if (ticker.error.length > 0) {
			return {
				content: [{ text: `Error: ${ticker.error.join(', ')}`, type: 'text' }],
			}
		}
		const data = ticker.result[pair] || ticker.result[Object.keys(ticker.result)[0]]
		return {
			content: [
				{
					text: `Ticker for ${pair}:\nLast Price: $${data.c[0]}\nAsk: $${data.a[0]}\nBid: $${data.b[0]}\n24h Volume: ${data.v[1]}\n24h High: $${data.h[1]}\n24h Low: $${data.l[1]}`,
					type: 'text',
				},
			],
		}
	},
)

// Tool: get_asset_info
server.registerTool(
	'get_asset_info',
	{
		description: 'List all available assets on Kraken with their details',
		inputSchema: {},
		title: 'Get Asset Info',
	},
	async () => {
		const assets = await client.getAssets()
		if (assets.error.length > 0) {
			return {
				content: [{ text: `Error: ${assets.error.join(', ')}`, type: 'text' }],
			}
		}
		const assetList = Object.entries(assets.result).map(([key, info]) => {
			return `- ${key} (${info.altname}): ${info.decimals} decimals, display: ${info.display_decimals}`
		})
		return {
			content: [
				{
					text: `Available Assets:\n${assetList.slice(0, 20).join('\n')}\n\n... and ${assetList.length - 20} more assets`,
					type: 'text',
				},
			],
		}
	},
)

// Tool: get_tradable_pairs
server.registerTool(
	'get_tradable_pairs',
	{
		description: 'Get all tradable asset pairs on Kraken with fees, leverage, and limits',
		inputSchema: {
			pair: z
				.string()
				.optional()
				.describe('Specific pair to filter (e.g., XBTUSD), or leave empty for all pairs'),
		},
		title: 'Get Tradable Pairs',
	},
	async ({ pair }) => {
		const pairs = await client.getAssetPairs(pair)
		if (pairs.error.length > 0) {
			return {
				content: [{ text: `Error: ${pairs.error.join(', ')}`, type: 'text' }],
			}
		}
		const pairList = Object.entries(pairs.result).map(([key, info]) => {
			return `- ${key} (${info.wsname}): status=${info.status}, fees=${info.fees[0]?.[1]}%, margin=${info.leverage_buy.length > 0 ? 'yes' : 'no'}`
		})
		return {
			content: [
				{
					text: `Tradable Asset Pairs:\n${pairList.slice(0, 20).join('\n')}\n\n... and ${pairList.length - 20} more pairs`,
					type: 'text',
				},
			],
		}
	},
)

// Tool: get_ohlc_data
server.registerTool(
	'get_ohlc_data',
	{
		description: 'Get OHLC/candlestick data for a trading pair (price history)',
		inputSchema: {
			interval: z
				.number()
				.default(60)
				.describe('Timeframe in minutes (1, 5, 15, 30, 60, 240, 1440, 10080, 21600)'),
			pair: z.string().describe('Trading pair (e.g., XBTUSD, ETHUSD)'),
			since: z.number().optional().describe('Return data since given timestamp (optional)'),
		},
		title: 'Get OHLC Data',
	},
	async ({ pair, interval, since }) => {
		const ohlc = await client.getOHLC(pair, interval, since)
		if (ohlc.error.length > 0) {
			return {
				content: [{ text: `Error: ${ohlc.error.join(', ')}`, type: 'text' }],
			}
		}
		const pairKey = Object.keys(ohlc.result).find(k => k !== 'last') || pair
		const data = ohlc.result[pairKey]
		if (!Array.isArray(data) || data.length === 0) {
			return {
				content: [{ text: `No OHLC data available for ${pair}`, type: 'text' }],
			}
		}
		const candles = data
			.slice(-5)
			.map((candle: [number, string, string, string, string, string, string, number]) => {
				const [time, open, high, low, close] = candle
				const date = new Date(time * 1000).toISOString().split('T')[0]
				return `${date}: Open=$${open}, High=$${high}, Low=$${low}, Close=$${close}`
			})
		return {
			content: [
				{
					text: `OHLC Data for ${pair} (last ${candles.length} candles, ${interval}min interval):\n${candles.join('\n')}`,
					type: 'text',
				},
			],
		}
	},
)

// Tool: get_order_book
server.registerTool(
	'get_order_book',
	{
		description: 'Get order book (depth) for a trading pair showing bids and asks',
		inputSchema: {
			count: z
				.number()
				.default(100)
				.describe('Number of price levels to return (default: 100, max: 500)'),
			pair: z.string().describe('Trading pair (e.g., XBTUSD, ETHUSD)'),
		},
		title: 'Get Order Book',
	},
	async ({ pair, count }) => {
		const depth = await client.getDepth(pair, count)
		if (depth.error.length > 0) {
			return {
				content: [{ text: `Error: ${depth.error.join(', ')}`, type: 'text' }],
			}
		}
		const pairKey = Object.keys(depth.result)[0] || pair
		const data = depth.result[pairKey]
		if (!data) {
			return {
				content: [{ text: `No order book data available for ${pair}`, type: 'text' }],
			}
		}
		const topAsks = data.asks.slice(0, 5).map(ask => `  $${ask[0]} - Vol: ${ask[1]}`)
		const topBids = data.bids.slice(0, 5).map(bid => `  $${bid[0]} - Vol: ${bid[1]}`)
		const spread = Number(data.asks[0][0]) - Number(data.bids[0][0])
		return {
			content: [
				{
					text: `Order Book for ${pair}:\n\nTop 5 Asks:\n${topAsks.join('\n')}\n\nTop 5 Bids:\n${topBids.join('\n')}\n\nSpread: $${spread.toFixed(1)}`,
					type: 'text',
				},
			],
		}
	},
)

// Tool: get_recent_trades
server.registerTool(
	'get_recent_trades',
	{
		description: 'Get recent trades for a trading pair',
		inputSchema: {
			pair: z.string().describe('Trading pair (e.g., XBTUSD, ETHUSD)'),
			since: z
				.number()
				.optional()
				.describe('Return trades since given timestamp (optional, for pagination)'),
		},
		title: 'Get Recent Trades',
	},
	async ({ pair, since }) => {
		const trades = await client.getTrades(pair, since)
		if (trades.error.length > 0) {
			return {
				content: [{ text: `Error: ${trades.error.join(', ')}`, type: 'text' }],
			}
		}
		const pairKey = Object.keys(trades.result).find(k => k !== 'last') || pair
		const data = trades.result[pairKey]
		if (!Array.isArray(data)) {
			return {
				content: [{ text: `No recent trades for ${pair}`, type: 'text' }],
			}
		}
		if (data.length === 0) {
			return {
				content: [{ text: `No recent trades for ${pair}`, type: 'text' }],
			}
		}
		const recentTrades = data
			.slice(0, 10)
			.map((trade: [string, string, number, string, string, string]) => {
				const [price, volume, time, side] = trade
				const date = new Date(time * 1000).toLocaleTimeString()
				return `${date} | ${side.toUpperCase()} | $${price} | Vol: ${volume}`
			})
		return {
			content: [
				{
					text: `Recent Trades for ${pair} (last 10 of ${data.length}):\n${recentTrades.join('\n')}`,
					type: 'text',
				},
			],
		}
	},
)

// Tool: get_recent_spreads
server.registerTool(
	'get_recent_spreads',
	{
		description: 'Get recent bid-ask spreads for a trading pair',
		inputSchema: {
			pair: z.string().describe('Trading pair (e.g., XBTUSD, ETHUSD)'),
			since: z
				.number()
				.optional()
				.describe('Return spreads since given timestamp (optional, for pagination)'),
		},
		title: 'Get Recent Spreads',
	},
	async ({ pair, since }) => {
		const spreads = await client.getSpread(pair, since)
		if (spreads.error.length > 0) {
			return {
				content: [{ text: `Error: ${spreads.error.join(', ')}`, type: 'text' }],
			}
		}
		const pairKey = Object.keys(spreads.result).find(k => k !== 'last') || pair
		const data = spreads.result[pairKey]
		if (!Array.isArray(data)) {
			return {
				content: [{ text: `No spread data for ${pair}`, type: 'text' }],
			}
		}
		if (data.length === 0) {
			return {
				content: [{ text: `No spread data for ${pair}`, type: 'text' }],
			}
		}
		const recentSpreads = data.slice(-10).map((spread: [number, string, string]) => {
			const [time, bid, ask] = spread
			const date = new Date(time * 1000).toLocaleTimeString()
			const spreadVal = Number(ask) - Number(bid)
			return `${date} | Bid: $${bid} | Ask: $${ask} | Spread: $${spreadVal.toFixed(2)}`
		})
		return {
			content: [
				{
					text: `Recent Spreads for ${pair} (last 10 of ${data.length}):\n${recentSpreads.join('\n')}`,
					type: 'text',
				},
			],
		}
	},
)

async function main() {
	const transport = new StdioServerTransport()
	await server.connect(transport)
	console.error('Kraken MCP server running on stdio')
}

main().catch(error => {
	console.error('Fatal error:', error)
	process.exit(1)
})
