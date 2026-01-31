// Kraken MCP Server Types

export interface TickerData {
	pair: string
	price: string
	volume: string
	change: string
}

export interface AssetInfo {
	asset: string
	name: string
	symbol: string
	displayDecimals: number
}

export interface SystemStatus {
	status: 'online' | 'offline' | 'post_only' | 'limit_only'
	timestamp: string
}
