import { defineConfig } from 'vitest/config'

export default defineConfig({
	test: {
		environment: 'node',
		globals: true,
		include: ['test/acceptance/**/*.{test,spec}.{js,ts}'],
		testTimeout: 60000,
	},
})
