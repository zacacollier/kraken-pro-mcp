import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const indexPath = join(__dirname, '../../src/index.ts')

describe('Index.ts Tool Registration', () => {
	it('should contain all 8 expected tool registrations', () => {
		const indexContent = readFileSync(indexPath, 'utf-8')

		const expectedTools = [
			'get_system_status',
			'get_ticker',
			'get_asset_info',
			'get_tradable_pairs',
			'get_ohlc_data',
			'get_order_book',
			'get_recent_trades',
			'get_recent_spreads',
		]

		for (const toolName of expectedTools) {
			expect(indexContent, `Tool ${toolName} should be registered in index.ts`).toContain(
				`server.registerTool(\n\t'${toolName}'`,
			)
		}
	})

	it('should register get_system_status with correct metadata', () => {
		const indexContent = readFileSync(indexPath, 'utf-8')
		expect(indexContent).toContain("'get_system_status'")
		expect(indexContent).toContain('Check if Kraken API is online')
		expect(indexContent).toContain('Get System Status')
	})

	it('should register get_ticker with correct metadata', () => {
		const indexContent = readFileSync(indexPath, 'utf-8')
		expect(indexContent).toContain("'get_ticker'")
		expect(indexContent).toContain('Get Ticker')
	})

	it('should register get_asset_info with correct metadata', () => {
		const indexContent = readFileSync(indexPath, 'utf-8')
		expect(indexContent).toContain("'get_asset_info'")
		expect(indexContent).toContain('Get Asset Info')
	})

	it('should register get_tradable_pairs with correct metadata', () => {
		const indexContent = readFileSync(indexPath, 'utf-8')
		expect(indexContent).toContain("'get_tradable_pairs'")
		expect(indexContent).toContain('Get Tradable Pairs')
	})

	it('should register get_ohlc_data with correct metadata', () => {
		const indexContent = readFileSync(indexPath, 'utf-8')
		expect(indexContent).toContain("'get_ohlc_data'")
		expect(indexContent).toContain('Get OHLC Data')
	})

	it('should register get_order_book with correct metadata', () => {
		const indexContent = readFileSync(indexPath, 'utf-8')
		expect(indexContent).toContain("'get_order_book'")
		expect(indexContent).toContain('Get Order Book')
	})

	it('should register get_recent_trades with correct metadata', () => {
		const indexContent = readFileSync(indexPath, 'utf-8')
		expect(indexContent).toContain("'get_recent_trades'")
		expect(indexContent).toContain('Get Recent Trades')
	})

	it('should register get_recent_spreads with correct metadata', () => {
		const indexContent = readFileSync(indexPath, 'utf-8')
		expect(indexContent).toContain("'get_recent_spreads'")
		expect(indexContent).toContain('Get Recent Spreads')
	})
})
