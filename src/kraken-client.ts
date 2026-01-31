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
}
