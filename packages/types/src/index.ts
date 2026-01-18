/**
 * ============================================================================
 * 📋 TYPES PACKAGE - Shared Data Definitions
 * ============================================================================
 *
 * This file defines the "shape" of our data using Zod schemas.
 *
 * WHAT IS A "TYPE" OR "SCHEMA"?
 * ─────────────────────────────
 * Imagine you're ordering a pizza. The order form has specific fields:
 * - Size (small/medium/large)
 * - Toppings (list of strings)
 * - Delivery address (text)
 *
 * A schema is like that order form - it defines what data looks like.
 * If someone tries to submit an order without a size, it's rejected.
 *
 *
 * WHY DO WE NEED ZOD?
 * ───────────────────
 * TypeScript types only exist at COMPILE TIME (when you're writing code).
 * They disappear when the code runs in the browser.
 *
 * But what if a user sends bad data? TypeScript can't help at runtime!
 *
 * Zod validates data at RUNTIME:
 *
 * // TypeScript - compiles fine, but crashes at runtime!
 * interface User { name: string }
 * const user: User = JSON.parse('{"name": 123}') // name is a number, not string!
 *
 * // Zod - catches the error at runtime!
 * const UserSchema = z.object({ name: z.string() })
 * const user = UserSchema.parse(JSON.parse('{"name": 123}')) // ❌ Throws error!
 *
 *
 * PHILOSOPHY: "Parse, don't validate"
 * ───────────────────────────────────
 * Bad approach (validate):
 *   1. Receive data
 *   2. Check if it's valid (yes/no)
 *   3. If yes, use it (but it's still "unknown" type)
 *
 * Good approach (parse):
 *   1. Receive data
 *   2. Parse it through a schema
 *   3. If valid, get back TYPED data (not unknown anymore!)
 *
 * Zod turns unknown data into typed data in one step.
 */

// ─────────────────────────────────────────────────────────────────────────────
// IMPORTS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Import 'z' from Zod.
 * This is the main object we use to create schemas.
 *
 * z.string()  → Must be a string
 * z.number()  → Must be a number
 * z.object()  → Must be an object with specific fields
 */
import { z } from 'zod'

// ─────────────────────────────────────────────────────────────────────────────
// PROTOCOL TYPES
// ─────────────────────────────────────────────────────────────────────────────
// These define the data structures for network protocol simulations

/**
 * PROTOCOL STATE SCHEMA
 * ─────────────────────
 * Represents the current state of any protocol simulation.
 *
 * WHAT IS z.enum()?
 * It means the value must be ONE of the listed options.
 * Like a dropdown menu - you can only pick from the list.
 *
 * These states represent the lifecycle of a network connection:
 *
 * 1. idle       → Not doing anything
 * 2. connecting → Trying to establish a connection
 * 3. connected  → Connection is active
 * 4. sending    → Sending data
 * 5. receiving  → Receiving data
 * 6. error      → Something went wrong
 * 7. closed     → Connection ended
 */
export const ProtocolStateSchema = z.enum([
  'idle',
  'connecting',
  'connected',
  'sending',
  'receiving',
  'error',
  'closed',
])

/**
 * DERIVING TYPESCRIPT TYPES FROM ZOD SCHEMAS
 * ─────────────────────────────────────────────
 *
 * z.infer<typeof Schema> extracts the TypeScript type from a Zod schema.
 *
 * This is MAGIC! ✨ We define the schema once, and get:
 * 1. Runtime validation (Zod)
 * 2. Compile-time types (TypeScript)
 *
 * ProtocolState will be: 'idle' | 'connecting' | 'connected' | 'sending' | 'receiving' | 'error' | 'closed'
 */
export type ProtocolState = z.infer<typeof ProtocolStateSchema>

/**
 * PACKET SCHEMA
 * ─────────────
 * A packet is the basic unit of network communication.
 *
 * WHAT IS A PACKET?
 * Think of sending a letter. The internet works similarly:
 * - Your message is broken into smaller pieces (packets)
 * - Each packet has:
 *   - An ID (to reassemble them in order)
 *   - A type (SYN, ACK, DATA, etc.)
 *   - The actual content (payload)
 *   - Timing information
 *
 * TCP PACKET TYPES:
 * - SYN     → "I want to start a connection"
 * - SYN-ACK → "OK, I acknowledge your request"
 * - ACK     → "I acknowledge your message"
 * - DATA    → "Here's the actual data"
 * - FIN     → "I want to close the connection"
 * - RST     → "Something went wrong, abort!"
 */
export const PacketSchema = z.object({
  /**
   * Unique identifier for this packet.
   * z.string().uuid() means it must be a valid UUID format like:
   * "550e8400-e29b-41d4-a716-446655440000"
   */
  id: z.string().uuid(),

  /**
   * Type of packet - determines how it's processed.
   * This mimics real TCP/IP packet types.
   */
  type: z.enum(['SYN', 'SYN-ACK', 'ACK', 'DATA', 'FIN', 'RST']),

  /**
   * The actual data being sent.
   * .optional() means this field might not exist.
   * Control packets (SYN, ACK) usually don't have payload.
   */
  payload: z.string().optional(),

  /**
   * When the packet was created.
   * We use a timestamp (number) for easy calculations like:
   * latency = receivedTime - packet.timestamp
   */
  timestamp: z.number(),

  /**
   * SEQUENCE NUMBER
   *
   * This is how TCP keeps packets in order.
   * Each packet has a number, so even if they arrive out of order,
   * the receiver can reassemble them correctly.
   *
   * Example:
   * Sent: Packet 1, Packet 2, Packet 3
   * Arrived: Packet 2, Packet 1, Packet 3
   * Reassembled: Packet 1, Packet 2, Packet 3 ✓
   */
  sequenceNumber: z.number().optional(),

  /**
   * ACKNOWLEDGMENT NUMBER
   *
   * "I received everything up to this number."
   *
   * This is how TCP confirms delivery.
   * If sender sends packet 5, receiver acks with 6 meaning
   * "I got 5, send me 6 next."
   */
  acknowledgmentNumber: z.number().optional(),
})

/** TypeScript type derived from the schema */
export type Packet = z.infer<typeof PacketSchema>

/**
 * SIMULATION SETTINGS SCHEMA
 * ────────────────────────────
 * These are the "knobs" users can tweak in our visualizations.
 *
 * Want to see what happens with packet loss? Set packetLossPercent to 30.
 * Want to simulate slow internet? Increase latencyMs.
 *
 * VALIDATION WITH .min() AND .max()
 * These ensure values are within reasonable ranges:
 * - Latency can't be negative
 * - Packet loss can't exceed 100%
 *
 * .default() provides a value if none is specified.
 */
export const SimulationSettingsSchema = z.object({
  /**
   * Network latency in milliseconds.
   *
   * WHAT IS LATENCY?
   * The time it takes for a packet to travel from A to B.
   *
   * Examples:
   * - Same city: ~10-30ms
   * - Cross-country: ~50-100ms
   * - Intercontinental: ~100-300ms
   * - Moon: ~1300ms (seriously!)
   */
  latencyMs: z.number().min(0).max(10000).default(100),

  /**
   * Chance of a packet being lost (0-100%).
   *
   * WHAT IS PACKET LOSS?
   * Sometimes packets disappear! They might be:
   * - Dropped by a congested router
   * - Corrupted by interference
   * - Lost in a network switch
   *
   * TCP handles this by retransmitting lost packets.
   * UDP just... loses them. (That's why video calls sometimes glitch)
   */
  packetLossPercent: z.number().min(0).max(100).default(0),

  /**
   * Connection bandwidth in kilobits per second.
   *
   * WHAT IS BANDWIDTH?
   * How much data can flow through per second.
   * Think of it like a pipe - wider pipe = more water flow.
   *
   * Examples:
   * - 2G mobile: ~50 Kbps
   * - 3G mobile: ~2,000 Kbps (2 Mbps)
   * - Home broadband: ~100,000 Kbps (100 Mbps)
   * - Fiber: ~1,000,000 Kbps (1 Gbps)
   */
  bandwidthKbps: z.number().min(1).max(100000).default(1000),

  /**
   * Random variation in latency (jitter).
   *
   * WHAT IS JITTER?
   * Real networks don't have constant latency.
   * One packet takes 50ms, the next takes 80ms, the next takes 45ms.
   * This variation is called "jitter".
   *
   * High jitter = choppy video calls
   * Low jitter = smooth streaming
   */
  jitterMs: z.number().min(0).max(1000).default(0),
})

/** TypeScript type for simulation settings */
export type SimulationSettings = z.infer<typeof SimulationSettingsSchema>

// ─────────────────────────────────────────────────────────────────────────────
// API TYPES
// ─────────────────────────────────────────────────────────────────────────────

/**
 * API RESPONSE WRAPPER
 * ────────────────────
 * A consistent structure for ALL API responses.
 *
 * WHY CONSISTENT RESPONSES?
 * When every endpoint returns the same shape, the frontend knows what to expect:
 *
 * {
 *   success: true,      // Did it work?
 *   data: {...},        // The actual data (if success)
 *   error: "...",       // Error message (if failure)
 *   timestamp: "..."    // When this happened
 * }
 *
 * GENERIC TYPES <T>
 * This is a "generic" - it takes another type as a parameter.
 * Think of it like a box: ApiResponse<User> is a box containing a User.
 */
export const ApiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    /** Whether the request succeeded */
    success: z.boolean(),

    /** The actual data (only present if success is true) */
    data: dataSchema.optional(),

    /** Error message (only present if success is false) */
    error: z.string().optional(),

    /** ISO timestamp for debugging and caching */
    timestamp: z.string().datetime(),
  })

/**
 * CHAT MESSAGE SCHEMA
 * ────────────────────
 * For the AI chatbot feature.
 *
 * Chat messages follow a common pattern:
 * - User messages (from the human)
 * - Assistant messages (from the AI)
 * - System messages (hidden instructions for the AI)
 */
export const ChatMessageSchema = z.object({
  /** Unique ID for this message */
  id: z.string().uuid(),

  /** Who sent this message */
  role: z.enum(['user', 'assistant', 'system']),

  /** The actual message text */
  content: z.string(),

  /** When the message was sent */
  timestamp: z.number(),
})

/** TypeScript type for chat messages */
export type ChatMessage = z.infer<typeof ChatMessageSchema>

// ─────────────────────────────────────────────────────────────────────────────
// RE-EXPORTS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * RE-EXPORT ZOD
 *
 * This lets other packages import Zod from @repo/types instead of
 * installing it separately. Keeps versions in sync across the monorepo.
 *
 * Usage in other packages:
 * import { z, PacketSchema } from '@repo/types'
 */
export { z } from 'zod'
