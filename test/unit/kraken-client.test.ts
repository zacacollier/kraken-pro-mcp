import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
	type AssetResponse,
	KrakenClient,
	type SystemStatusResponse,
	type TickerResponse,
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
})
