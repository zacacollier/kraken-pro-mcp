import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
	type AssetPairsResponse,
	type AssetResponse,
	type DepthResponse,
	KrakenClient,
	type OHLCResponse,
	type SpreadResponse,
	type SystemStatusResponse,
	type TickerResponse,
	type TradesResponse,
} from '../../src/kraken-client.js'

describe('KrakenClient', () => {
	let client: KrakenClient

	beforeEach(() => {
		client = new KrakenClient()
		vi.restoreAllMocks()
	})

	describe('getSystemStatus', () => {
		it('should return system status successfully', async () => {
			const mockResponse: SystemStatusResponse = {
				error: [],
				result: {
					status: 'online',
					timestamp: '2024-01-01T00:00:00Z',
				},
			}

			globalThis.fetch = vi.fn().mockResolvedValueOnce({
				json: async () => mockResponse,
				ok: true,
			} as Response)

			const result = await client.getSystemStatus()

			expect(result).toEqual(mockResponse)
			expect(globalThis.fetch).toHaveBeenCalledWith('https://api.kraken.com/0/public/SystemStatus')
		})

		it('should throw error on HTTP error', async () => {
			globalThis.fetch = vi.fn().mockResolvedValueOnce({
				ok: false,
				status: 500,
			} as Response)

			await expect(client.getSystemStatus()).rejects.toThrow('HTTP error! status: 500')
		})
	})

	describe('getTicker', () => {
		it('should return ticker data for a pair', async () => {
			const mockResponse: TickerResponse = {
				error: [],
				result: {
					XBTUSD: {
						a: ['50000.0', '1', '1.000'],
						b: ['49999.0', '1', '1.000'],
						c: ['50000.0', '0.1'],
						h: ['51000.0', '52000.0'],
						l: ['48000.0', '49000.0'],
						o: '49000.0',
						p: ['49000.0', '49500.0'],
						t: [1000, 2000],
						v: ['1000.0', '2000.0'],
					},
				},
			}

			globalThis.fetch = vi.fn().mockResolvedValueOnce({
				json: async () => mockResponse,
				ok: true,
			} as Response)

			const result = await client.getTicker('XBTUSD')

			expect(result).toEqual(mockResponse)
			expect(globalThis.fetch).toHaveBeenCalledWith(
				'https://api.kraken.com/0/public/Ticker?pair=XBTUSD',
			)
		})

		it('should handle error in response', async () => {
			const mockResponse: TickerResponse = {
				error: ['Invalid pair'],
				result: {},
			}

			globalThis.fetch = vi.fn().mockResolvedValueOnce({
				json: async () => mockResponse,
				ok: true,
			} as Response)

			const result = await client.getTicker('INVALID')

			expect(result.error).toContain('Invalid pair')
		})
	})

	describe('getAssets', () => {
		it('should return asset list successfully', async () => {
			const mockResponse: AssetResponse = {
				error: [],
				result: {
					XXBT: {
						aclass: 'currency',
						altname: 'XBT',
						decimals: 10,
						display_decimals: 5,
					},
					ZUSD: {
						aclass: 'currency',
						altname: 'USD',
						decimals: 4,
						display_decimals: 2,
					},
				},
			}

			globalThis.fetch = vi.fn().mockResolvedValueOnce({
				json: async () => mockResponse,
				ok: true,
			} as Response)

			const result = await client.getAssets()

			expect(result).toEqual(mockResponse)
			expect(globalThis.fetch).toHaveBeenCalledWith('https://api.kraken.com/0/public/Assets')
		})

		it('should throw error on network failure', async () => {
			globalThis.fetch = vi.fn().mockRejectedValueOnce(new Error('Network error'))

			await expect(client.getAssets()).rejects.toThrow('Network error')
		})
	})

	describe('getAssetPairs', () => {
		it('should return asset pairs successfully', async () => {
			const mockResponse: AssetPairsResponse = {
				error: [],
				result: {
					XXBTZUSD: {
						aclass_base: 'currency',
						aclass_quote: 'currency',
						altname: 'XBTUSD',
						base: 'XXBT',
						cost_decimals: 5,
						costmin: '0.5',
						fee_volume_currency: 'ZUSD',
						fees: [
							[0, 0.4],
							[10000, 0.35],
						],
						fees_maker: [
							[0, 0.25],
							[10000, 0.2],
						],
						leverage_buy: [2, 3, 4, 5],
						leverage_sell: [2, 3, 4, 5],
						long_position_limit: 300,
						lot: 'unit',
						lot_decimals: 8,
						lot_multiplier: 1,
						margin_call: 80,
						margin_stop: 40,
						ordermin: '0.00005',
						pair_decimals: 1,
						quote: 'ZUSD',
						short_position_limit: 240,
						status: 'online',
						tick_size: '0.1',
						wsname: 'XBT/USD',
					},
				},
			}

			globalThis.fetch = vi.fn().mockResolvedValueOnce({
				json: async () => mockResponse,
				ok: true,
			} as Response)

			const result = await client.getAssetPairs()

			expect(result).toEqual(mockResponse)
			expect(globalThis.fetch).toHaveBeenCalledWith('https://api.kraken.com/0/public/AssetPairs')
		})

		it('should fetch specific pair when provided', async () => {
			const mockResponse: AssetPairsResponse = {
				error: [],
				result: {
					XXBTZUSD: {
						aclass_base: 'currency',
						aclass_quote: 'currency',
						altname: 'XBTUSD',
						base: 'XXBT',
						cost_decimals: 5,
						costmin: '1',
						fee_volume_currency: 'ZUSD',
						fees: [],
						fees_maker: [],
						leverage_buy: [],
						leverage_sell: [],
						long_position_limit: 0,
						lot: 'unit',
						lot_decimals: 8,
						lot_multiplier: 1,
						margin_call: 80,
						margin_stop: 40,
						ordermin: '0.0001',
						pair_decimals: 1,
						quote: 'ZUSD',
						short_position_limit: 0,
						status: 'online',
						tick_size: '0.1',
						wsname: 'XBT/USD',
					},
				},
			}

			globalThis.fetch = vi.fn().mockResolvedValueOnce({
				json: async () => mockResponse,
				ok: true,
			} as Response)

			const result = await client.getAssetPairs('XBTUSD')

			expect(result).toEqual(mockResponse)
			expect(globalThis.fetch).toHaveBeenCalledWith(
				'https://api.kraken.com/0/public/AssetPairs?pair=XBTUSD',
			)
		})
	})

	describe('getOHLC', () => {
		it('should return OHLC data for a pair', async () => {
			const mockResponse: OHLCResponse = {
				error: [],
				result: {
					last: 1609545600,
					XXBTZUSD: [
						[1609459200, '29000.0', '29500.0', '28800.0', '29300.0', '29150.0', '1000.5', 500],
						[1609545600, '29300.0', '29800.0', '29200.0', '29600.0', '29500.0', '1200.3', 650],
					],
				},
			}

			globalThis.fetch = vi.fn().mockResolvedValueOnce({
				json: async () => mockResponse,
				ok: true,
			} as Response)

			const result = await client.getOHLC('XBTUSD', 1440)

			expect(result).toEqual(mockResponse)
			expect(globalThis.fetch).toHaveBeenCalledWith(
				'https://api.kraken.com/0/public/OHLC?interval=1440&pair=XBTUSD',
			)
		})

		it('should include since parameter when provided', async () => {
			const mockResponse: OHLCResponse = {
				error: [],
				result: {
					XXBTZUSD: [],
				},
			}

			globalThis.fetch = vi.fn().mockResolvedValueOnce({
				json: async () => mockResponse,
				ok: true,
			} as Response)

			await client.getOHLC('XBTUSD', 60, 1609459200)

			expect(globalThis.fetch).toHaveBeenCalledWith(
				'https://api.kraken.com/0/public/OHLC?interval=60&pair=XBTUSD&since=1609459200',
			)
		})
	})

	describe('getDepth', () => {
		it('should return order book depth for a pair', async () => {
			const mockResponse: DepthResponse = {
				error: [],
				result: {
					XXBTZUSD: {
						asks: [
							['50000.0', '1.5', 1609459200],
							['50100.0', '2.0', 1609459201],
						],
						bids: [
							['49900.0', '1.2', 1609459200],
							['49800.0', '3.5', 1609459201],
						],
					},
				},
			}

			globalThis.fetch = vi.fn().mockResolvedValueOnce({
				json: async () => mockResponse,
				ok: true,
			} as Response)

			const result = await client.getDepth('XBTUSD')

			expect(result).toEqual(mockResponse)
			expect(globalThis.fetch).toHaveBeenCalledWith(
				'https://api.kraken.com/0/public/Depth?pair=XBTUSD',
			)
		})

		it('should include count parameter when provided', async () => {
			const mockResponse: DepthResponse = {
				error: [],
				result: {
					XXBTZUSD: {
						asks: [],
						bids: [],
					},
				},
			}

			globalThis.fetch = vi.fn().mockResolvedValueOnce({
				json: async () => mockResponse,
				ok: true,
			} as Response)

			await client.getDepth('XBTUSD', 50)

			expect(globalThis.fetch).toHaveBeenCalledWith(
				'https://api.kraken.com/0/public/Depth?pair=XBTUSD&count=50',
			)
		})
	})

	describe('getTrades', () => {
		it('should return recent trades for a pair', async () => {
			const mockResponse: TradesResponse = {
				error: [],
				result: {
					last: 1609459201,
					XXBTZUSD: [
						['50000.0', '0.5', 1609459200, 'b', 'l', ''],
						['50100.0', '1.2', 1609459201, 's', 'm', ''],
					],
				},
			}

			globalThis.fetch = vi.fn().mockResolvedValueOnce({
				json: async () => mockResponse,
				ok: true,
			} as Response)

			const result = await client.getTrades('XBTUSD')

			expect(result).toEqual(mockResponse)
			expect(globalThis.fetch).toHaveBeenCalledWith(
				'https://api.kraken.com/0/public/Trades?pair=XBTUSD',
			)
		})

		it('should include since parameter when provided', async () => {
			const mockResponse: TradesResponse = {
				error: [],
				result: {
					last: 0,
					XXBTZUSD: [],
				},
			}

			globalThis.fetch = vi.fn().mockResolvedValueOnce({
				json: async () => mockResponse,
				ok: true,
			} as Response)

			await client.getTrades('XBTUSD', 1609459200)

			expect(globalThis.fetch).toHaveBeenCalledWith(
				'https://api.kraken.com/0/public/Trades?pair=XBTUSD&since=1609459200',
			)
		})
	})

	describe('getSpread', () => {
		it('should return spread data for a pair', async () => {
			const mockResponse: SpreadResponse = {
				error: [],
				result: {
					last: 1609459201,
					XXBTZUSD: [
						[1609459200, '49900.0', '50000.0'],
						[1609459201, '49910.0', '50010.0'],
					],
				},
			}

			globalThis.fetch = vi.fn().mockResolvedValueOnce({
				json: async () => mockResponse,
				ok: true,
			} as Response)

			const result = await client.getSpread('XBTUSD')

			expect(result).toEqual(mockResponse)
			expect(globalThis.fetch).toHaveBeenCalledWith(
				'https://api.kraken.com/0/public/Spread?pair=XBTUSD',
			)
		})

		it('should include since parameter when provided', async () => {
			const mockResponse: SpreadResponse = {
				error: [],
				result: {
					last: 0,
					XXBTZUSD: [],
				},
			}

			globalThis.fetch = vi.fn().mockResolvedValueOnce({
				json: async () => mockResponse,
				ok: true,
			} as Response)

			await client.getSpread('XBTUSD', 1609459200)

			expect(globalThis.fetch).toHaveBeenCalledWith(
				'https://api.kraken.com/0/public/Spread?pair=XBTUSD&since=1609459200',
			)
		})
	})
})
