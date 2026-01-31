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
})
