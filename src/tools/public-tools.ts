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
]

const TickerSchema = z.object({
	pair: z.string().optional(),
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

		default:
			throw new Error(`Unknown tool: ${name}`)
	}
}
