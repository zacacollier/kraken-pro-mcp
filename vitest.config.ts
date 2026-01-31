import { defineConfig } from 'vitest/config'

export default defineConfig({
	test: {
		environment: 'node',
		exclude: ['test/acceptance/**'],
		globals: true,
		include: ['test/**/*.{test,spec}.{js,ts}'],
	},
})
