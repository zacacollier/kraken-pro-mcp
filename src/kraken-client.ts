// Kraken API Client - Using native fetch

const KRAKEN_API_BASE = 'https://api.kraken.com/0/public'

export interface TickerResponse {
	error: string[]
	result: Record<
		string,
		{
			a: string[] // ask
			b: string[] // bid
			c: string[] // last trade closed
			v: string[] // volume
			p: string[] // volume weighted average price
			t: number[] // number of trades
			l: string[] // low
			h: string[] // high
			o: string // today's opening price
		}
	>
}

export interface AssetResponse {
	error: string[]
	result: Record<
		string,
		{
			aclass: string
			altname: string
			decimals: number
			display_decimals: number
		}
	>
}

export interface SystemStatusResponse {
	error: string[]
	result: {
		status: 'online' | 'offline' | 'post_only' | 'limit_only'
		timestamp: string
	}
}

export interface AssetPairsResponse {
	error: string[]
	result: Record<
		string,
		{
			altname: string
			wsname: string
			aclass_base: string
			base: string
			aclass_quote: string
			quote: string
			lot: string
			cost_decimals: number
			pair_decimals: number
			lot_decimals: number
			lot_multiplier: number
			leverage_buy: number[]
			leverage_sell: number[]
			fees: [number, number][]
			fees_maker: [number, number][]
			fee_volume_currency: string
			margin_call: number
			margin_stop: number
			ordermin: string
			costmin: string
			tick_size: string
			status: string
			long_position_limit: number
			short_position_limit: number
		}
	>
}

export interface OHLCResponse {
	error: string[]
	result: {
		[key: string]:
			| [number, string, string, string, string, string, string, number][]
			| number
			| undefined
		last?: number
	}
}

export interface DepthResponse {
	error: string[]
	result: Record<
		string,
		{
			asks: [string, string, number][]
			bids: [string, string, number][]
		}
	>
}

export interface TradesResponse {
	error: string[]
	result: {
		[key: string]: [string, string, number, string, string, string][] | number | undefined
		last?: number
	}
}

export interface SpreadResponse {
	error: string[]
	result: {
		[key: string]: [number, string, string][] | number | undefined
		last?: number
	}
}

export class KrakenClient {
	private async fetch<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
		const url = new URL(`${KRAKEN_API_BASE}/${endpoint}`)
		if (params) {
			Object.entries(params).forEach(([key, value]) => {
				url.searchParams.append(key, value)
			})
		}

		const response = await fetch(url.toString())
		if (!response.ok) {
			throw new Error(`HTTP error! status: ${response.status}`)
		}
		return response.json() as Promise<T>
	}

	async getSystemStatus(): Promise<SystemStatusResponse> {
		return this.fetch<SystemStatusResponse>('SystemStatus')
	}

	async getTicker(pair: string): Promise<TickerResponse> {
		return this.fetch<TickerResponse>('Ticker', { pair })
	}

	async getAssets(): Promise<AssetResponse> {
		return this.fetch<AssetResponse>('Assets')
	}

	async getAssetPairs(pair?: string): Promise<AssetPairsResponse> {
		const params: Record<string, string> = {}
		if (pair) {
			params.pair = pair
		}
		return this.fetch<AssetPairsResponse>('AssetPairs', params)
	}

	async getOHLC(pair: string, interval: number, since?: number): Promise<OHLCResponse> {
		const params: Record<string, string> = {
			interval: interval.toString(),
			pair,
		}
		if (since) {
			params.since = since.toString()
		}
		return this.fetch<OHLCResponse>('OHLC', params)
	}

	async getDepth(pair: string, count?: number): Promise<DepthResponse> {
		const params: Record<string, string> = {
			pair,
		}
		if (count) {
			params.count = count.toString()
		}
		return this.fetch<DepthResponse>('Depth', params)
	}

	async getTrades(pair: string, since?: number): Promise<TradesResponse> {
		const params: Record<string, string> = {
			pair,
		}
		if (since) {
			params.since = since.toString()
		}
		return this.fetch<TradesResponse>('Trades', params)
	}

	async getSpread(pair: string, since?: number): Promise<SpreadResponse> {
		const params: Record<string, string> = {
			pair,
		}
		if (since) {
			params.since = since.toString()
		}
		return this.fetch<SpreadResponse>('Spread', params)
	}
}
