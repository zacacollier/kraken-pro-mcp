import { beforeAll, describe, expect, it } from 'vitest'
import { handleTool } from '../../src/tools/public-tools.js'
import { krakenRateLimiter } from './utils/rate-limiter.js'

describe('Public Tools Acceptance Tests', () => {
	beforeAll(async () => {
		// Initial throttle to ensure we don't start too quickly
		await krakenRateLimiter.throttle()
	})

	describe('get_system_status', () => {
		it('should return a valid system status response from Kraken API', async () => {
			await krakenRateLimiter.throttle()

			const result = await handleTool('get_system_status', {})

			expect(result).toHaveProperty('content')
			expect(result.content).toHaveLength(1)
			expect(result.content[0]).toHaveProperty('type', 'text')
			expect(result.content[0]).toHaveProperty('text')

			const text = result.content[0].text
			expect(text).toMatch(/Kraken API Status:/)
			expect(text).toMatch(/online|offline|post_only|limit_only/)
			expect(text).toMatch(/Timestamp:/)
			expect(text).not.toMatch(/^Error:/)
		})
	})

	describe('get_ticker', () => {
		it('should return ticker data for default pair (XBTUSD)', async () => {
			await krakenRateLimiter.throttle()

			const result = await handleTool('get_ticker', {})

			expect(result).toHaveProperty('content')
			expect(result.content).toHaveLength(1)
			expect(result.content[0]).toHaveProperty('type', 'text')

			const text = result.content[0].text
			expect(text).toMatch(/Ticker for/)
			expect(text).toMatch(/Last Price:/)
			expect(text).toMatch(/Ask:/)
			expect(text).toMatch(/Bid:/)
			expect(text).toMatch(/24h Volume:/)
			expect(text).toMatch(/24h High:/)
			expect(text).toMatch(/24h Low:/)
			expect(text).not.toMatch(/^Error:/)
		})

		it('should return ticker data for ETHUSD pair', async () => {
			await krakenRateLimiter.throttle()

			const result = await handleTool('get_ticker', { pair: 'ETHUSD' })

			expect(result).toHaveProperty('content')
			expect(result.content).toHaveLength(1)
			expect(result.content[0]).toHaveProperty('type', 'text')

			const text = result.content[0].text
			expect(text).toMatch(/Ticker for ETHUSD/)
			expect(text).toMatch(/Last Price:/)
			expect(text).not.toMatch(/^Error:/)
		})

		it('should handle invalid trading pair gracefully', async () => {
			await krakenRateLimiter.throttle()

			const result = await handleTool('get_ticker', { pair: 'INVALIDPAIR' })

			expect(result).toHaveProperty('content')
			expect(result.content).toHaveLength(1)
			expect(result.content[0]).toHaveProperty('type', 'text')

			const text = result.content[0].text
			// Should either return valid data or an error message
			expect(text).toMatch(/Ticker for INVALIDPAIR|Error:/)
		})
	})

	describe('get_asset_info', () => {
		it('should return a list of available assets', async () => {
			await krakenRateLimiter.throttle()

			const result = await handleTool('get_asset_info', {})

			expect(result).toHaveProperty('content')
			expect(result.content).toHaveLength(1)
			expect(result.content[0]).toHaveProperty('type', 'text')

			const text = result.content[0].text
			expect(text).toMatch(/Available Assets:/)
			expect(text).toMatch(/more assets$/m)
			expect(text).not.toMatch(/^Error:/)

			// Should list at least one asset with the expected format
			const lines = text.split('\n')
			const assetLines = lines.filter(line => line.startsWith('- '))
			expect(assetLines.length).toBeGreaterThan(0)
			expect(assetLines[0]).toMatch(/- \w+ \([^)]+\): \d+ decimals, display: \d+/)
		})
	})

	describe('get_tradable_pairs', () => {
		it('should return a list of tradable asset pairs', async () => {
			await krakenRateLimiter.throttle()

			const result = await handleTool('get_tradable_pairs', {})

			expect(result).toHaveProperty('content')
			expect(result.content).toHaveLength(1)
			expect(result.content[0]).toHaveProperty('type', 'text')

			const text = result.content[0].text
			expect(text).toMatch(/Tradable Asset Pairs:/)
			expect(text).toMatch(/more pairs$/m)
			expect(text).not.toMatch(/^Error:/)

			// Should list at least one pair with the expected format
			const lines = text.split('\n')
			const pairLines = lines.filter(line => line.startsWith('- '))
			expect(pairLines.length).toBeGreaterThan(0)
			expect(pairLines[0]).toMatch(/- \w+ \([^)]+\): status=\w+, fees=/)
		})

		it('should return specific pair info when pair is provided', async () => {
			await krakenRateLimiter.throttle()

			const result = await handleTool('get_tradable_pairs', { pair: 'XBTUSD' })

			expect(result).toHaveProperty('content')
			expect(result.content).toHaveLength(1)
			expect(result.content[0]).toHaveProperty('type', 'text')

			const text = result.content[0].text
			expect(text).toMatch(/Tradable Asset Pairs:/)
			expect(text).not.toMatch(/^Error:/)
		})
	})

	describe('get_ohlc_data', () => {
		it('should return OHLC data for XBTUSD with default interval', async () => {
			await krakenRateLimiter.throttle()

			const result = await handleTool('get_ohlc_data', { pair: 'XBTUSD' })

			expect(result).toHaveProperty('content')
			expect(result.content).toHaveLength(1)
			expect(result.content[0]).toHaveProperty('type', 'text')

			const text = result.content[0].text
			expect(text).toMatch(/OHLC Data for XBTUSD/)
			expect(text).toMatch(/Open=\$\d+\.?\d*/)
			expect(text).toMatch(/High=\$\d+\.?\d*/)
			expect(text).toMatch(/Low=\$\d+\.?\d*/)
			expect(text).toMatch(/Close=\$\d+\.?\d*/)
			expect(text).not.toMatch(/^Error:/)
		})

		it('should return OHLC data with custom interval', async () => {
			await krakenRateLimiter.throttle()

			const result = await handleTool('get_ohlc_data', { interval: 1440, pair: 'ETHUSD' })

			expect(result).toHaveProperty('content')
			expect(result.content).toHaveLength(1)
			expect(result.content[0]).toHaveProperty('type', 'text')

			const text = result.content[0].text
			expect(text).toMatch(/OHLC Data for ETHUSD/)
			expect(text).toMatch(/1440min interval/)
			expect(text).not.toMatch(/^Error:/)
		})
	})

	describe('get_order_book', () => {
		it('should return order book for XBTUSD', async () => {
			await krakenRateLimiter.throttle()

			const result = await handleTool('get_order_book', { pair: 'XBTUSD' })

			expect(result).toHaveProperty('content')
			expect(result.content).toHaveLength(1)
			expect(result.content[0]).toHaveProperty('type', 'text')

			const text = result.content[0].text
			expect(text).toMatch(/Order Book for XBTUSD/)
			expect(text).toMatch(/Top \d+ Asks/)
			expect(text).toMatch(/Top \d+ Bids/)
			expect(text).toMatch(/Spread: \$\d+\.?\d*/)
			expect(text).not.toMatch(/^Error:/)
		})

		it('should return order book with custom count', async () => {
			await krakenRateLimiter.throttle()

			const result = await handleTool('get_order_book', { count: 10, pair: 'ETHUSD' })

			expect(result).toHaveProperty('content')
			expect(result.content).toHaveLength(1)
			expect(result.content[0]).toHaveProperty('type', 'text')

			const text = result.content[0].text
			expect(text).toMatch(/Order Book for ETHUSD/)
			expect(text).not.toMatch(/^Error:/)
		})
	})

	describe('get_recent_trades', () => {
		it('should return recent trades for XBTUSD', async () => {
			await krakenRateLimiter.throttle()

			const result = await handleTool('get_recent_trades', { pair: 'XBTUSD' })

			expect(result).toHaveProperty('content')
			expect(result.content).toHaveLength(1)
			expect(result.content[0]).toHaveProperty('type', 'text')

			const text = result.content[0].text
			expect(text).toMatch(/Recent Trades for XBTUSD/)
			expect(text).toMatch(/BUY|SELL/)
			expect(text).toMatch(/\$\d+\.?\d*/)
			expect(text).not.toMatch(/^Error:/)
		})
	})

	describe('get_recent_spreads', () => {
		it('should return recent spreads for XBTUSD', async () => {
			await krakenRateLimiter.throttle()

			const result = await handleTool('get_recent_spreads', { pair: 'XBTUSD' })

			expect(result).toHaveProperty('content')
			expect(result.content).toHaveLength(1)
			expect(result.content[0]).toHaveProperty('type', 'text')

			const text = result.content[0].text
			expect(text).toMatch(/Recent Spreads for XBTUSD/)
			expect(text).toMatch(/Bid: \$\d+\.?\d*/)
			expect(text).toMatch(/Ask: \$\d+\.?\d*/)
			expect(text).toMatch(/Spread: \$\d+\.?\d*/)
			expect(text).not.toMatch(/^Error:/)
		})
	})
})
