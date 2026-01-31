/**
 * Rate limiter for Kraken API acceptance tests.
 * Kraken public API limits: approximately 1 request per second
 */

export class RateLimiter {
	private lastRequestTime = 0
	private minIntervalMs: number

	constructor(requestsPerSecond = 1) {
		this.minIntervalMs = 1000 / requestsPerSecond
	}

	async throttle(): Promise<void> {
		const now = Date.now()
		const elapsed = now - this.lastRequestTime
		const waitTime = Math.max(0, this.minIntervalMs - elapsed)

		if (waitTime > 0) {
			await new Promise(resolve => setTimeout(resolve, waitTime))
		}

		this.lastRequestTime = Date.now()
	}
}

export const krakenRateLimiter = new RateLimiter(0.5)
