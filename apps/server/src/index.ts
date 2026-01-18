/**
 * ============================================================================
 * 🖥️ HONO SERVER - Entry Point
 * ============================================================================
 *
 * This file is the "main" file for our backend server. When you run
 * `pnpm dev`, this is what starts running.
 *
 * WHAT IS A SERVER?
 * -----------------
 * A server is a program that waits for "requests" and sends back "responses".
 *
 * When you type "google.com" in your browser:
 * 1. Your browser sends a REQUEST to Google's servers
 * 2. Google's server processes the request
 * 3. The server sends back a RESPONSE (the webpage HTML)
 *
 * This file creates a simple server that:
 * - Listens on port 3001
 * - Responds to different URLs (called "routes")
 *
 * WHAT IS HONO?
 * -------------
 * Hono is a "web framework" - it makes building servers easier.
 * Instead of dealing with raw HTTP, Hono gives us simple functions like:
 * - app.get('/path', handler)  → Handle GET requests
 * - app.post('/path', handler) → Handle POST requests
 *
 * WHY HONO INSTEAD OF EXPRESS?
 * ----------------------------
 * | Hono        | Express      |
 * |-------------|--------------|
 * | 14 KB       | 1.4 MB       | → Hono is 100x smaller
 * | TypeScript  | JavaScript   | → Hono has built-in types
 * | Modern APIs | Callback-based | → Hono uses async/await
 */

// ─────────────────────────────────────────────────────────────────────────────
// IMPORTS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Import the Hono class from the 'hono' package.
 * This is the main class we use to create our server.
 */
import { Hono } from 'hono'

/**
 * Import middleware functions.
 *
 * WHAT IS MIDDLEWARE?
 * Middleware is code that runs BEFORE your route handlers.
 * Think of it like a security checkpoint at an airport:
 * - Every request goes through middleware first
 * - Middleware can modify requests, log things, or block bad requests
 */
import { cors } from 'hono/cors' // Handles Cross-Origin requests
import { logger } from 'hono/logger' // Logs every request to console

// ─────────────────────────────────────────────────────────────────────────────
// CREATE THE APP
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Create a new Hono application.
 * This is our server instance - we'll add routes to it below.
 */
const app = new Hono()

// ─────────────────────────────────────────────────────────────────────────────
// MIDDLEWARE SETUP
// ─────────────────────────────────────────────────────────────────────────────

/**
 * LOGGER MIDDLEWARE
 *
 * This logs every request to the console, like:
 * --> GET /api/health
 * <-- GET /api/health 200 12ms
 *
 * Super helpful for debugging! You can see what requests are coming in.
 *
 * The '*' means "apply to all routes".
 */
app.use('*', logger())

/**
 * CORS MIDDLEWARE
 *
 * WHAT IS CORS?
 * CORS = Cross-Origin Resource Sharing
 *
 * By default, browsers block requests from one website to another.
 * For example:
 * - Your frontend runs on localhost:3000
 * - Your backend runs on localhost:3001
 *
 * The browser sees these as DIFFERENT websites (different ports).
 * CORS middleware tells the browser "it's okay, these are friends!"
 *
 * origin: Which websites are allowed to make requests
 * allowMethods: Which HTTP methods are allowed (GET, POST, etc.)
 * allowHeaders: Which headers are allowed in requests
 */
app.use(
  '*',
  cors({
    origin: ['http://localhost:3000'], // Only allow requests from our frontend
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  })
)

// ─────────────────────────────────────────────────────────────────────────────
// ROUTES
// ─────────────────────────────────────────────────────────────────────────────

/**
 * ROOT ROUTE - "/"
 *
 * When someone visits http://localhost:3001/, this handler runs.
 *
 * WHAT IS A ROUTE?
 * A route connects a URL path to a handler function.
 * Think of it like a menu at a restaurant:
 * - Customer asks for "appetizers" → Kitchen makes appetizers
 * - Browser asks for "/api/health" → Server runs the health handler
 *
 * WHAT IS `c`?
 * `c` is the "context" object. It contains:
 * - The incoming request (c.req)
 * - Methods to send responses (c.json, c.text, c.html)
 *
 * c.json() sends a JSON response - the most common API format.
 */
app.get('/', (c) => {
  return c.json({
    name: 'Protocol Lab API', // Name of our API
    version: '0.1.0', // Current version
    status: 'healthy', // Server is running fine
    timestamp: new Date().toISOString(), // Current time (for debugging)
  })
})

/**
 * HEALTH CHECK ROUTE - "/api/health"
 *
 * WHY HAVE A HEALTH CHECK?
 * When you deploy your server, monitoring tools need to check if it's alive.
 * They periodically call /api/health - if it responds "ok", the server is healthy.
 *
 * This is a common pattern in production systems.
 */
app.get('/api/health', (c) => {
  return c.json({ status: 'ok' })
})

/**
 * WEBSOCKET INFO ROUTE - "/ws"
 *
 * WHAT IS WEBSOCKET?
 * Normal HTTP: Client asks, server responds, connection closes.
 * WebSocket: Client and server keep a constant connection open.
 *
 * This is useful for:
 * - Real-time chat (messages appear instantly)
 * - Live updates (stock prices, notifications)
 * - Our protocol simulations (showing packets in real-time)
 *
 * This route just shows info - actual WebSocket will be added in Phase 4-5.
 */
app.get('/ws', (c) => {
  return c.json({
    message: 'WebSocket endpoint - upgrade to ws:// for real-time connection',
    note: 'This will be implemented in Phase 4-5 for protocol simulations',
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// START THE SERVER
// ─────────────────────────────────────────────────────────────────────────────

/**
 * WHAT IS A PORT?
 * Think of your computer as an apartment building.
 * The IP address (like 192.168.1.1) is the building address.
 * The port (like 3001) is the apartment number.
 *
 * Different apps use different ports:
 * - Port 80: HTTP websites
 * - Port 443: HTTPS websites
 * - Port 3000: Our frontend (Next.js)
 * - Port 3001: Our backend (this server)
 *
 * We check for process.env.PORT first because when deployed,
 * the hosting service tells us which port to use.
 */
const port = Number(process.env.PORT) || 3001

/**
 * Log a message so we know the server started.
 * The 🚀 emoji makes it easy to spot in the terminal!
 */
console.log(`🚀 Server starting on http://localhost:${port}`)

/**
 * EXPORT THE SERVER
 *
 * This tells Bun:
 * - Which port to listen on
 * - Which function handles requests (app.fetch)
 *
 * WHAT IS export default?
 * It makes this the "main export" of the file.
 * When Bun runs this file, it looks for a default export.
 */
export default {
  port,
  fetch: app.fetch, // This is the function Bun calls for each request
}
