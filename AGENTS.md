# AGENTS.md

Guidelines for AI agents working in the Kraken Pro MCP repository.

## Commands

### Build & Run
- `pnpm run build` - Compile TypeScript to dist/
- `pnpm run dev` - Run with tsx (development)
- `pnpm start` - Run compiled output

### Lint & Format
- `pnpm run lint` - Check linting
- `pnpm run format` - Format with Biome
- `pnpm run check` - Lint + format + organize imports

### Testing
- `pnpm test` - Run all tests in watch mode
- `pnpm run test:unit` - Run unit tests only
- `pnpm run test:acceptance` - Run acceptance tests (slower, hits real API)
- `pnpm vitest run test/unit/kraken-client.test.ts` - Run single test file

## Code Style

### TypeScript
- Target: ES2022, Module: Node16
- Strict mode enabled
- Use `.js` extensions in imports (Node16 requirement)
- Explicit return types on exported functions

### Formatting (Biome)
- Single quotes
- Semicolons: asNeeded (omit when not needed)
- Line width: 100
- Indent: tabs
- Run `pnpm run check` before committing

### Naming Conventions
- PascalCase: classes, interfaces, types (e.g., `KrakenClient`, `TickerData`)
- camelCase: functions, variables, methods (e.g., `getSystemStatus`)
- SCREAMING_SNAKE_CASE: constants (e.g., `KRAKEN_API_BASE`)

### Imports
```typescript
// External dependencies first
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'

// Internal imports with .js extension
import { KrakenClient } from './kraken-client.js'
import type { TickerData } from './types.js'
```

### Error Handling
- Check Kraken API error arrays: `if (response.error.length > 0)`
- Throw for HTTP errors: `throw new Error('HTTP error! status: ${response.status}')`
- Handle in tool handlers by returning error text content
- Fatal errors: log to stderr and exit(1)

### Testing Patterns
```typescript
// Unit tests - mock fetch
import { describe, expect, it, vi } from 'vitest'
globalThis.fetch = vi.fn().mockResolvedValueOnce({...})

// Acceptance tests - use rate limiter
import { krakenRateLimiter } from './utils/rate-limiter.js'
beforeAll(async () => { await krakenRateLimiter.throttle() })
```

## Project Structure
```
src/
  index.ts           # MCP server entry
  kraken-client.ts   # API client class
  types.ts           # Shared interfaces
  tools/
    public-tools.ts  # Tool handlers
test/
  unit/              # Fast tests with mocks
  acceptance/        # Slower tests hitting real API
```

## Environment
- Package manager: pnpm
- Node.js: ES modules ("type": "module")
- API: Kraken public API (rate limited)
