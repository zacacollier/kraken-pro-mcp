// Public Tools - No authentication required

import { z } from 'zod'
import { KrakenClient } from '../kraken-client.js'

const client = new KrakenClient()

export const tools = [
	{
		description: 'Check if Kraken API is online and operational',
		inputSchema: {
			properties: {},
			type: 'object' as const,
		},
		name: 'get_system_status',
	},
	{
		description: 'Get real-time ticker data for a trading pair (default: BTC/USD)',
		inputSchema: {
			properties: {
				pair: {
					default: 'XBTUSD',
					description: 'Trading pair (e.g., XBTUSD, ETHUSD)',
					type: 'string' as const,
				},
			},
			type: 'object' as const,
		},
		name: 'get_ticker',
	},
	{
		description: 'List all available assets on Kraken with their details',
		inputSchema: {
			properties: {},
			type: 'object' as const,
		},
		name: 'get_asset_info',
	},
	{
		description: 'Get all tradable asset pairs on Kraken with fees, leverage, and limits',
		inputSchema: {
			properties: {
				pair: {
					description: 'Specific pair to filter (e.g., XBTUSD), or leave empty for all pairs',
					type: 'string' as const,
				},
			},
			type: 'object' as const,
		},
		name: 'get_tradable_pairs',
	},
	{
		description: 'Get OHLC/candlestick data for a trading pair (price history)',
		inputSchema: {
			properties: {
				interval: {
					default: 60,
					description: 'Timeframe in minutes (1, 5, 15, 30, 60, 240, 1440, 10080, 21600)',
					type: 'number' as const,
				},
				pair: {
					description: 'Trading pair (e.g., XBTUSD, ETHUSD)',
					type: 'string' as const,
				},
				since: {
					description: 'Return data since given timestamp (optional)',
					type: 'number' as const,
				},
			},
			required: ['pair'],
			type: 'object' as const,
		},
		name: 'get_ohlc_data',
	},
	{
		description: 'Get order book (depth) for a trading pair showing bids and asks',
		inputSchema: {
			properties: {
				count: {
					default: 100,
					description: 'Number of price levels to return (default: 100, max: 500)',
					type: 'number' as const,
				},
				pair: {
					description: 'Trading pair (e.g., XBTUSD, ETHUSD)',
					type: 'string' as const,
				},
			},
			required: ['pair'],
			type: 'object' as const,
		},
		name: 'get_order_book',
	},
	{
		description: 'Get recent trades for a trading pair',
		inputSchema: {
			properties: {
				pair: {
					description: 'Trading pair (e.g., XBTUSD, ETHUSD)',
					type: 'string' as const,
				},
				since: {
					description: 'Return trades since given timestamp (optional, for pagination)',
					type: 'number' as const,
				},
			},
			required: ['pair'],
			type: 'object' as const,
		},
		name: 'get_recent_trades',
	},
	{
		description: 'Get recent bid-ask spreads for a trading pair',
		inputSchema: {
			properties: {
				pair: {
					description: 'Trading pair (e.g., XBTUSD, ETHUSD)',
					type: 'string' as const,
				},
				since: {
					description: 'Return spreads since given timestamp (optional, for pagination)',
					type: 'number' as const,
				},
			},
			required: ['pair'],
			type: 'object' as const,
		},
		name: 'get_recent_spreads',
	},
]

const TickerSchema = z.object({
	pair: z.string().optional(),
})

const AssetPairsSchema = z.object({
	pair: z.string().optional(),
})

const OHLCSchema = z.object({
	interval: z.number().default(60),
	pair: z.string(),
	since: z.number().optional(),
})

const OrderBookSchema = z.object({
	count: z.number().default(100),
	pair: z.string(),
})

const TradesSchema = z.object({
	pair: z.string(),
	since: z.number().optional(),
})

const SpreadSchema = z.object({
	pair: z.string(),
	since: z.number().optional(),
})

export async function handleTool(
	name: string,
	args: unknown,
): Promise<{ content: Array<{ type: string; text: string }> }> {
	switch (name) {
		case 'get_system_status': {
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
		}

		case 'get_ticker': {
			const parsed = TickerSchema.parse(args)
			const pair = parsed.pair || 'XBTUSD'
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
		}

		case 'get_asset_info': {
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
		}

		case 'get_tradable_pairs': {
			const parsed = AssetPairsSchema.parse(args)
			const pairs = await client.getAssetPairs(parsed.pair)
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
		}

		case 'get_ohlc_data': {
			const parsed = OHLCSchema.parse(args)
			const ohlc = await client.getOHLC(parsed.pair, parsed.interval, parsed.since)
			if (ohlc.error.length > 0) {
				return {
					content: [{ text: `Error: ${ohlc.error.join(', ')}`, type: 'text' }],
				}
			}
			const pairKey = Object.keys(ohlc.result).find(k => k !== 'last') || parsed.pair
			const data = ohlc.result[pairKey]
			if (!Array.isArray(data) || data.length === 0) {
				return {
					content: [{ text: `No OHLC data available for ${parsed.pair}`, type: 'text' }],
				}
			}
			const candles = data.slice(-5).map(candle => {
				const [time, open, high, low, close] = candle
				const date = new Date(time * 1000).toISOString().split('T')[0]
				return `${date}: Open=$${open}, High=$${high}, Low=$${low}, Close=$${close}`
			})
			return {
				content: [
					{
						text: `OHLC Data for ${parsed.pair} (last ${candles.length} candles, ${parsed.interval}min interval):\n${candles.join('\n')}`,
						type: 'text',
					},
				],
			}
		}

		case 'get_order_book': {
			const parsed = OrderBookSchema.parse(args)
			const depth = await client.getDepth(parsed.pair, parsed.count)
			if (depth.error.length > 0) {
				return {
					content: [{ text: `Error: ${depth.error.join(', ')}`, type: 'text' }],
				}
			}
			const pairKey = Object.keys(depth.result)[0] || parsed.pair
			const data = depth.result[pairKey]
			if (!data) {
				return {
					content: [{ text: `No order book data available for ${parsed.pair}`, type: 'text' }],
				}
			}
			const topAsks = data.asks.slice(0, 5).map(ask => `  $${ask[0]} - Vol: ${ask[1]}`)
			const topBids = data.bids.slice(0, 5).map(bid => `  $${bid[0]} - Vol: ${bid[1]}`)
			const spread = Number(data.asks[0][0]) - Number(data.bids[0][0])
			return {
				content: [
					{
						text: `Order Book for ${parsed.pair}:\n\nTop 5 Asks:\n${topAsks.join('\n')}\n\nTop 5 Bids:\n${topBids.join('\n')}\n\nSpread: $${spread.toFixed(1)}`,
						type: 'text',
					},
				],
			}
		}

		case 'get_recent_trades': {
			const parsed = TradesSchema.parse(args)
			const trades = await client.getTrades(parsed.pair, parsed.since)
			if (trades.error.length > 0) {
				return {
					content: [{ text: `Error: ${trades.error.join(', ')}`, type: 'text' }],
				}
			}
			const pairKey = Object.keys(trades.result).find(k => k !== 'last') || parsed.pair
			const data = trades.result[pairKey]
			if (!Array.isArray(data)) {
				return {
					content: [{ text: `No recent trades for ${parsed.pair}`, type: 'text' }],
				}
			}
			if (data.length === 0) {
				return {
					content: [{ text: `No recent trades for ${parsed.pair}`, type: 'text' }],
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
						text: `Recent Trades for ${parsed.pair} (last 10 of ${data.length}):\n${recentTrades.join('\n')}`,
						type: 'text',
					},
				],
			}
		}

		case 'get_recent_spreads': {
			const parsed = SpreadSchema.parse(args)
			const spreads = await client.getSpread(parsed.pair, parsed.since)
			if (spreads.error.length > 0) {
				return {
					content: [{ text: `Error: ${spreads.error.join(', ')}`, type: 'text' }],
				}
			}
			const pairKey = Object.keys(spreads.result).find(k => k !== 'last') || parsed.pair
			const data = spreads.result[pairKey]
			if (!Array.isArray(data)) {
				return {
					content: [{ text: `No spread data for ${parsed.pair}`, type: 'text' }],
				}
			}
			if (data.length === 0) {
				return {
					content: [{ text: `No spread data for ${parsed.pair}`, type: 'text' }],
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
						text: `Recent Spreads for ${parsed.pair} (last 10 of ${data.length}):\n${recentSpreads.join('\n')}`,
						type: 'text',
					},
				],
			}
		}

		default:
			throw new Error(`Unknown tool: ${name}`)
	}
}
