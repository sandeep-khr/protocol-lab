/**
 * ============================================================================
 * 🔄 PROTOCOLS PACKAGE - XState State Machines
 * ============================================================================
 *
 * This file contains "state machines" that simulate network protocols.
 *
 * WHAT IS A STATE MACHINE?
 * ─────────────────────────
 * A state machine is a model that describes:
 * 1. All possible STATES something can be in
 * 2. All EVENTS that can happen
 * 3. How events cause TRANSITIONS between states
 *
 * Think of a traffic light:
 *
 * STATES: 🔴 Red, 🟡 Yellow, 🟢 Green
 *
 * TRANSITIONS:
 * - 🔴 Red → (timer) → 🟢 Green
 * - 🟢 Green → (timer) → 🟡 Yellow
 * - 🟡 Yellow → (timer) → 🔴 Red
 *
 * The light can ONLY be in one state at a time.
 * The light can ONLY change state through defined transitions.
 * This makes the behavior PREDICTABLE and DEBUGGABLE.
 *
 *
 * WHY USE STATE MACHINES FOR NETWORK PROTOCOLS?
 * ─────────────────────────────────────────────
 * Network protocols ARE state machines! They have defined states:
 *
 * TCP Connection States:
 * CLOSED → SYN_SENT → ESTABLISHED → FIN_WAIT → CLOSED
 *
 * Each state transition is triggered by specific events:
 * - Send SYN packet → Move from CLOSED to SYN_SENT
 * - Receive SYN-ACK → Move from SYN_SENT to ESTABLISHED
 *
 * By modeling protocols as state machines, we can:
 * 1. Visualize the protocol flow
 * 2. Ensure we handle all edge cases
 * 3. Test every possible state
 *
 *
 * WHY XSTATE?
 * ───────────
 * XState is a library that implements state machines in JavaScript/TypeScript.
 *
 * Alternatives:
 * - Redux: Good for simple state, complex for state machines
 * - Custom code: Error-prone, hard to visualize
 * - Robot: Simpler but less powerful
 *
 * XState advantages:
 * - Type-safe (TypeScript support)
 * - Visual editor (xstate.js.org/viz)
 * - Handles complex logic (nested states, parallel states)
 */

// ─────────────────────────────────────────────────────────────────────────────
// IMPORTS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Import XState functions.
 *
 * createMachine - Creates a state machine definition
 * assign - Updates the machine's "context" (extra data)
 */
import { assign, createMachine } from 'xstate'

/**
 * Import our Packet type from the types package.
 *
 * WHAT IS 'workspace:*' IMPORTS?
 * In a monorepo, packages can import from each other.
 * '@repo/types' refers to the packages/types folder.
 * This is enabled by pnpm workspaces.
 */
import type { Packet } from '@repo/types'

// ─────────────────────────────────────────────────────────────────────────────
// TCP CONNECTION STATE MACHINE
// ─────────────────────────────────────────────────────────────────────────────

/**
 * TCP (Transmission Control Protocol) is the backbone of the internet.
 * It ensures data is delivered reliably and in order.
 *
 * HOW TCP WORKS - THE 3-WAY HANDSHAKE
 * ───────────────────────────────────
 * Before sending data, TCP establishes a connection:
 *
 *   CLIENT                              SERVER
 *      │                                   │
 *      │ ─────── SYN (seq=100) ─────────▶ │  "Hey, I want to connect!"
 *      │                                   │
 *      │ ◀─── SYN-ACK (seq=300,ack=101) ── │  "OK! I acknowledge your request."
 *      │                                   │
 *      │ ─────── ACK (ack=301) ──────────▶ │  "Got it! We're connected!"
 *      │                                   │
 *      │         CONNECTION ESTABLISHED     │
 *      │                                   │
 *
 * WHY 3-WAY HANDSHAKE?
 * - Both sides confirm they can send AND receive
 * - Establishes initial sequence numbers
 * - Prevents old connection attempts from causing confusion
 *
 *
 * TCP STATE DIAGRAM
 * ─────────────────
 *
 * ┌─────────┐
 * │ CLOSED  │ ◀─────────────────────────────────────────┐
 * └────┬────┘                                           │
 *      │ CONNECT event                                  │
 *      │ (send SYN)                                     │
 *      ▼                                                │
 * ┌──────────┐                                          │
 * │ SYN_SENT │                                          │
 * └────┬─────┘                                          │
 *      │ Receive SYN-ACK                                │
 *      │ (send ACK)                                     │
 *      ▼                                                │
 * ┌─────────────┐                                       │
 * │ ESTABLISHED │ ◀── Data transfer happens here ───   │
 * └─────┬───────┘                                       │
 *       │ DISCONNECT event                              │
 *       │ (send FIN)                                    │
 *       ▼                                               │
 * ┌──────────┐                                          │
 * │ FIN_WAIT │  ───────────────────────────────────────┘
 * └──────────┘        (after receiving ACK)
 */

/**
 * TCP CONTEXT
 * ───────────
 * "Context" is extra data that the state machine carries around.
 * It's like the traffic light also having a timer value.
 *
 * State = WHICH state we're in (e.g., "established")
 * Context = Additional data (e.g., sequence numbers, packets sent)
 */
export interface TcpContext {
  /**
   * SEQUENCE NUMBER
   *
   * Each byte of data we send gets a number.
   * Starts with a random value (for security) and increments.
   *
   * Example:
   * - seq=100: Sending bytes 100-199
   * - seq=200: Sending bytes 200-299
   *
   * This allows the receiver to:
   * 1. Put packets in order (even if they arrive jumbled)
   * 2. Detect missing packets
   * 3. Request retransmission
   */
  sequenceNumber: number

  /**
   * ACKNOWLEDGMENT NUMBER
   *
   * "I've received everything up to this number."
   *
   * If I send ack=201, I'm saying "I got bytes 0-200, send me 201 next."
   */
  acknowledgmentNumber: number

  /**
   * List of packets sent/received during this connection.
   * We store these to visualize the packet flow.
   */
  packets: Packet[]

  /**
   * Error message if something went wrong.
   * null = no error
   */
  error: string | null
}

/**
 * TCP EVENTS
 * ──────────
 * Events are things that can happen to the state machine.
 * They trigger transitions between states.
 *
 * TypeScript "union type" (|) means "one of these".
 */
export type TcpEvent =
  | { type: 'CONNECT' } // User wants to connect
  | { type: 'RECEIVE_SYN_ACK'; packet: Packet } // Received SYN-ACK from server
  | { type: 'SEND_DATA'; payload: string } // User wants to send data
  | { type: 'RECEIVE_DATA'; packet: Packet } // Received data from server
  | { type: 'DISCONNECT' } // User wants to disconnect
  | { type: 'TIMEOUT' } // Connection timed out
  | { type: 'ERROR'; message: string } // Something went wrong

/**
 * THE TCP STATE MACHINE
 * ─────────────────────
 * This is where we define all states, events, and transitions.
 *
 * createMachine() takes a configuration object that describes:
 * - id: Name of this machine
 * - initial: Which state to start in
 * - context: Initial data values
 * - states: All possible states and their transitions
 */
export const tcpMachine = createMachine({
  /**
   * Machine ID - used for debugging and visualization.
   */
  id: 'tcp',

  /**
   * INITIAL STATE
   *
   * Every TCP connection starts in the CLOSED state.
   * No connection exists yet.
   */
  initial: 'closed',

  /**
   * INITIAL CONTEXT
   *
   * Default values when the machine starts.
   */
  context: {
    sequenceNumber: 0, // Will be randomized on CONNECT
    acknowledgmentNumber: 0,
    packets: [], // No packets yet
    error: null, // No errors yet
  } as TcpContext,

  /**
   * STATES
   *
   * Each key is a state name.
   * Each value defines what happens in that state.
   */
  states: {
    /**
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     * STATE: CLOSED
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     *
     * No connection exists. Waiting for a CONNECT command.
     */
    closed: {
      on: {
        /**
         * When CONNECT event happens:
         * 1. Move to 'syn_sent' state
         * 2. Initialize sequence number to a random value
         * 3. Clear any previous packets and errors
         *
         * WHY RANDOM SEQUENCE NUMBER?
         * Security! If sequence numbers were predictable, attackers could
         * guess them and inject fake packets.
         */
        CONNECT: {
          target: 'syn_sent', // Go to this state
          actions: assign({
            // Generate random initial sequence number (0-999)
            sequenceNumber: () => Math.floor(Math.random() * 1000),
            packets: [], // Start fresh
            error: null, // Clear any previous error
          }),
        },
      },
    },

    /**
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     * STATE: SYN_SENT
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     *
     * We've sent a SYN packet. Waiting for SYN-ACK response.
     *
     * In this state, we've said "Hey, I want to connect!"
     * Now we're waiting for the server to say "OK, go ahead!"
     */
    syn_sent: {
      on: {
        /**
         * Received SYN-ACK from server!
         *
         * This means the server acknowledged our SYN and sent their
         * own SYN. We need to:
         * 1. Store the server's sequence number (for our ack)
         * 2. Move to ESTABLISHED state
         * 3. (In real TCP, we'd send an ACK packet here)
         */
        RECEIVE_SYN_ACK: {
          target: 'established',
          actions: assign({
            // Acknowledge server's sequence number + 1
            acknowledgmentNumber: ({ event }) => (event.packet.sequenceNumber ?? 0) + 1,
            // Store the packet for visualization
            packets: ({ context, event }) => [...context.packets, event.packet],
          }),
        },

        /**
         * Connection timed out.
         *
         * We waited too long and never got SYN-ACK.
         * Maybe the server is down, or there's network issues.
         */
        TIMEOUT: {
          target: 'closed',
          actions: assign({
            error: 'Connection timeout',
          }),
        },
      },
    },

    /**
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     * STATE: ESTABLISHED
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     *
     * Connection is active! Data can flow in both directions.
     *
     * This is the "normal" state where the communication happens.
     * We can send data, receive data, or close the connection.
     */
    established: {
      on: {
        /**
         * Sending data to the server.
         *
         * We increment our sequence number for each packet sent.
         * (In real TCP, it's incremented by the number of bytes sent)
         */
        SEND_DATA: {
          actions: assign({
            sequenceNumber: ({ context }) => context.sequenceNumber + 1,
          }),
        },

        /**
         * Receiving data from the server.
         *
         * Store the packet for visualization.
         */
        RECEIVE_DATA: {
          actions: assign({
            packets: ({ context, event }) => [...context.packets, event.packet],
          }),
        },

        /**
         * User wants to close the connection.
         *
         * In real TCP, we'd send a FIN packet here.
         */
        DISCONNECT: {
          target: 'fin_wait',
        },

        /**
         * Something went wrong!
         *
         * Could be network error, protocol violation, etc.
         * In real TCP, we might send RST (reset) packet.
         */
        ERROR: {
          target: 'closed',
          actions: assign({
            error: ({ event }) => event.message,
          }),
        },
      },
    },

    /**
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     * STATE: FIN_WAIT
     * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
     *
     * We've sent FIN. Waiting for server to acknowledge.
     *
     * This is the "closing handshake" - both sides need to agree
     * to close the connection gracefully.
     *
     * (Real TCP has more states here: FIN_WAIT_1, FIN_WAIT_2, TIME_WAIT, etc.)
     */
    fin_wait: {
      on: {
        // When we receive acknowledgment, go back to CLOSED
        RECEIVE_SYN_ACK: {
          target: 'closed',
          actions: assign({
            sequenceNumber: 0,
            acknowledgmentNumber: 0,
          }),
        },
      },
    },
  },
})

// ─────────────────────────────────────────────────────────────────────────────
// EXPORTS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Re-export XState functions for convenience.
 *
 * Other packages can do:
 * import { tcpMachine, createMachine, assign } from '@repo/protocols'
 *
 * Instead of importing from multiple places.
 */
export { createMachine, assign } from 'xstate'
