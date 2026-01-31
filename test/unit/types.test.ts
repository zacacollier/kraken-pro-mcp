import { describe, expect, it } from 'vitest'
import type { AssetInfo, SystemStatus, TickerData } from '../../src/types.js'

describe('Types', () => {
	describe('TickerData', () => {
		it('should accept valid ticker data', () => {
			const ticker: TickerData = {
				change: '2.5',
				pair: 'XBTUSD',
				price: '50000.00',
				volume: '1000.5',
			}

			expect(ticker.pair).toBe('XBTUSD')
			expect(ticker.price).toBe('50000.00')
			expect(ticker.volume).toBe('1000.5')
			expect(ticker.change).toBe('2.5')
		})

		it('should handle different trading pairs', () => {
			const pairs: TickerData[] = [
				{ change: '-1.2', pair: 'ETHUSD', price: '3000.00', volume: '500.0' },
				{ change: '0.8', pair: 'XBTETH', price: '15.5', volume: '200.0' },
				{ change: '0.0', pair: 'EURUSD', price: '1.08', volume: '10000.0' },
			]

			pairs.forEach(ticker => {
				expect(ticker.pair).toBeDefined()
				expect(ticker.price).toBeDefined()
				expect(ticker.volume).toBeDefined()
				expect(ticker.change).toBeDefined()
			})
		})
	})

	describe('AssetInfo', () => {
		it('should accept valid asset info', () => {
			const asset: AssetInfo = {
				asset: 'XXBT',
				displayDecimals: 5,
				name: 'Bitcoin',
				symbol: 'XBT',
			}

			expect(asset.asset).toBe('XXBT')
			expect(asset.name).toBe('Bitcoin')
			expect(asset.symbol).toBe('XBT')
			expect(asset.displayDecimals).toBe(5)
		})

		it('should work with different assets', () => {
			const assets: AssetInfo[] = [
				{ asset: 'ZUSD', displayDecimals: 2, name: 'US Dollar', symbol: 'USD' },
				{ asset: 'XETH', displayDecimals: 8, name: 'Ethereum', symbol: 'ETH' },
				{ asset: 'XLTC', displayDecimals: 8, name: 'Litecoin', symbol: 'LTC' },
			]

			expect(assets).toHaveLength(3)
			assets.forEach(asset => {
				expect(asset.displayDecimals).toBeGreaterThanOrEqual(0)
			})
		})
	})

	describe('SystemStatus', () => {
		it('should accept all valid status values', () => {
			const statuses: SystemStatus[] = [
				{ status: 'online', timestamp: '2024-01-01T00:00:00Z' },
				{ status: 'offline', timestamp: '2024-01-01T00:00:00Z' },
				{ status: 'post_only', timestamp: '2024-01-01T00:00:00Z' },
				{ status: 'limit_only', timestamp: '2024-01-01T00:00:00Z' },
			]

			expect(statuses).toHaveLength(4)
			statuses.forEach(s => {
				expect(s.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/)
			})
		})
	})
})
