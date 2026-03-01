/**
 * ============================================================================
 * ⏱️ TIMELINE — Packet Flow Visualization Component
 * ============================================================================
 *
 * WHAT IS THIS?
 * The Timeline component visualizes the flow of network packets between
 * a client and server. It's the CORE visualization in Protocol Lab.
 *
 * It looks like this:
 *
 *   CLIENT                                        SERVER
 *     │                                              │
 *     │ ─────── SYN (seq=100) ──────────────────►    │  Step 1
 *     │                                              │
 *     │    ◄────── SYN-ACK (seq=300, ack=101) ────── │  Step 2
 *     │                                              │
 *     │ ─────── ACK (ack=301) ──────────────────►    │  Step 3
 *     │                                              │
 *     │            CONNECTION ESTABLISHED             │
 *     │                                              │
 *
 * Each arrow is a "timeline entry" — a packet moving between endpoints.
 *
 *
 * FRAMER MOTION — ANIMATION LIBRARY
 * ──────────────────────────────────
 * Framer Motion is the animation library we use.
 *
 * WHY FRAMER MOTION INSTEAD OF CSS ANIMATIONS?
 * CSS animations are great for simple effects (hover, fade in).
 * But for complex, staggered, physics-based animations, they fall short.
 *
 * Framer Motion provides:
 * - Declarative animations (describe WHERE, not HOW)
 * - Staggered children (each packet animates after the previous)
 * - Layout animations (smooth transitions when items are added/removed)
 * - Gesture support (drag, tap, hover)
 * - AnimatePresence (animate items as they enter/leave the DOM)
 *
 * Example:
 *   CSS: @keyframes slideIn { from { ... } to { ... } }
 *        .element { animation: slideIn 0.5s ease-out; }
 *
 *   Framer: <motion.div initial={{ x: -100 }} animate={{ x: 0 }} />
 *
 * The Framer version is more readable and supports dynamic values!
 *
 *
 * ANIMATION CONCEPTS USED HERE
 * ────────────────────────────
 * 1. initial — Starting state (before animation plays)
 * 2. animate — End state (where the element animates TO)
 * 3. transition — How the animation happens (duration, easing, delay)
 * 4. stagger — Each child starts slightly after the previous
 *
 * Think of it like a choreographed dance:
 * - initial: Dancers are in the wings (off-stage)
 * - animate: Dancers are at their marks (on-stage)
 * - transition: How they move to their marks (speed, style)
 * - stagger: Each dancer enters 0.1s after the previous
 */
'use client'

import { type HTMLAttributes, forwardRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/* ─────────────────────────────────────────────────────────────────
   TYPES
   ───────────────────────────────────────────────────────────────── */

/**
 * A single entry in the timeline.
 * Represents one packet moving between client and server.
 */
export interface TimelineEntry {
    /** Unique ID for this entry (used as React key) */
    id: string

    /** Timestamp when this event occurred */
    timestamp: number

    /**
     * Type of packet — determines the color and icon.
     *
     * SYN     → Purple (connection initiation)
     * SYN-ACK → Blue (server acknowledgment)
     * ACK     → Cyan (client acknowledgment)
     * DATA    → Green (actual data transfer)
     * FIN     → Amber (connection closing)
     * RST     → Red (connection reset/error)
     */
    type: 'SYN' | 'SYN-ACK' | 'ACK' | 'DATA' | 'FIN' | 'RST'

    /**
     * Direction of the packet.
     * 'sent'     → Client → Server (arrow points RIGHT →)
     * 'received' → Server → Client (arrow points LEFT ←)
     */
    direction: 'sent' | 'received'

    /** Short label describing what this packet does */
    label: string

    /** Optional additional info shown below the label */
    description?: string
}

/**
 * COLOR MAP
 * ─────────
 * Maps packet types to their theme colors.
 *
 * WHY A SEPARATE MAP?
 * Instead of if/else chains in the JSX, we define the mapping once.
 * This is easier to maintain and the colors are consistent.
 *
 * The "as const" assertion makes TypeScript treat this as a readonly
 * literal type, preventing accidental modifications.
 */
const TYPE_COLORS = {
    SYN: 'var(--color-primary)',       /* Purple */
    'SYN-ACK': 'var(--color-secondary)', /* Blue */
    ACK: 'var(--color-accent)',        /* Cyan */
    DATA: 'var(--color-success)',      /* Green */
    FIN: 'var(--color-warning)',       /* Amber */
    RST: 'var(--color-error)',         /* Red */
} as const

/**
 * Tailwind-friendly background color classes for packet type badges.
 * We need classes (not CSS vars) because Tailwind generates styles at build time.
 */
const TYPE_BG_CLASSES = {
    SYN: 'bg-[var(--color-primary)]/20 text-[var(--color-primary-light)]',
    'SYN-ACK': 'bg-[var(--color-secondary)]/20 text-[var(--color-secondary-light)]',
    ACK: 'bg-[var(--color-accent)]/20 text-[var(--color-accent-light)]',
    DATA: 'bg-[var(--color-success)]/20 text-[var(--color-success)]',
    FIN: 'bg-[var(--color-warning)]/20 text-[var(--color-warning)]',
    RST: 'bg-[var(--color-error)]/20 text-[var(--color-error)]',
} as const

/* ─────────────────────────────────────────────────────────────────
   TIMELINE COMPONENT
   ───────────────────────────────────────────────────────────────── */

export interface TimelineProps extends HTMLAttributes<HTMLDivElement> {
    /** List of timeline entries to display */
    entries: TimelineEntry[]

    /**
     * Whether to animate new entries.
     * Set to false during replay to show all at once.
     */
    animated?: boolean
}

export const Timeline = forwardRef<HTMLDivElement, TimelineProps>(
    ({ entries, animated = true, className, ...props }, ref) => {
        return (
            <div
                ref={ref}
                className={[
                    'relative',
                    'flex flex-col gap-1',
                    'py-4',
                    className,
                ]
                    .filter(Boolean)
                    .join(' ')}
                {...props}
            >
                {/* ─── ENDPOINT HEADERS ─── */}
                {/*
         * The "CLIENT" and "SERVER" labels at the top.
         * These establish the visual context for the arrows.
         */}
                <div className="flex justify-between px-4 mb-4">
                    <span className="text-xs font-mono font-bold text-[var(--color-primary-light)] uppercase tracking-wider">
                        Client
                    </span>
                    <span className="text-xs font-mono font-bold text-[var(--color-accent-light)] uppercase tracking-wider">
                        Server
                    </span>
                </div>

                {/* ─── VERTICAL LINES ─── */}
                {/*
         * Two vertical dotted lines representing the client and server.
         * These are the "lifelines" in sequence diagram terminology.
         *
         * We use CSS pseudo-positioning:
         * left-[48px] → Client lifeline position
         * right-[48px] → Server lifeline position
         */}
                <div className="relative">
                    {/* Client lifeline */}
                    <div
                        className="absolute top-0 bottom-0 left-[48px] w-px border-l border-dashed border-white/10"
                        aria-hidden="true"
                    />
                    {/* Server lifeline */}
                    <div
                        className="absolute top-0 bottom-0 right-[48px] w-px border-l border-dashed border-white/10"
                        aria-hidden="true"
                    />

                    {/* ─── TIMELINE ENTRIES ─── */}
                    {/*
           * AnimatePresence tracks elements entering/leaving the DOM.
           * When a new entry is added, it automatically plays the enter animation.
           * When removed, it plays the exit animation before unmounting.
           *
           * Without AnimatePresence:
           *   Element appears instantly → looks janky
           *
           * With AnimatePresence:
           *   Element slides in + fades → smooth and professional
           */}
                    <AnimatePresence mode="popLayout">
                        {entries.map((entry, index) => (
                            <motion.div
                                key={entry.id}
                                /**
                                 * ANIMATION PROPERTIES
                                 *
                                 * initial: Starting state (invisible, shifted up)
                                 * animate: End state (visible, at natural position)
                                 * transition: How to animate between states
                                 *
                                 * delay: index * 0.1 creates STAGGER effect.
                                 * Entry 0: 0s delay
                                 * Entry 1: 0.1s delay
                                 * Entry 2: 0.2s delay
                                 * This creates a "cascade" or "waterfall" effect.
                                 */
                                initial={animated ? { opacity: 0, y: -10 } : false}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.3,
                                    delay: animated ? index * 0.1 : 0,
                                    ease: 'easeOut',
                                }}
                                className={[
                                    'flex items-center gap-3',
                                    'px-4 py-2',
                                    'group',  /* Enable group-hover on children */
                                ].join(' ')}
                            >
                                {/* ─── DIRECTION ARROW + LABEL ─── */}
                                {/*
                 * 'sent' entries flow left → right (client to server)
                 * 'received' entries flow right → left (server to client)
                 *
                 * We use flex-row-reverse to flip the layout for received packets.
                 */}
                                <div
                                    className={[
                                        'flex-1',
                                        'flex items-center gap-2',
                                        entry.direction === 'received' ? 'flex-row-reverse' : '',
                                    ].join(' ')}
                                >
                                    {/* Packet type badge */}
                                    <span
                                        className={[
                                            TYPE_BG_CLASSES[entry.type],
                                            'text-[10px] font-mono font-bold',
                                            'px-2 py-0.5 rounded-full',
                                            'whitespace-nowrap',
                                        ].join(' ')}
                                    >
                                        {entry.type}
                                    </span>

                                    {/* Arrow line */}
                                    <div
                                        className="flex-1 h-px relative"
                                        style={{ backgroundColor: TYPE_COLORS[entry.type] }}
                                    >
                                        {/* Arrow head (triangle) */}
                                        <div
                                            className={[
                                                'absolute top-1/2 -translate-y-1/2',
                                                'w-0 h-0',
                                                /* CSS triangle trick — zero width/height box with colored borders */
                                                entry.direction === 'sent'
                                                    ? 'right-0 border-l-[6px] border-y-[4px] border-y-transparent'
                                                    : 'left-0 border-r-[6px] border-y-[4px] border-y-transparent',
                                            ].join(' ')}
                                            style={{
                                                borderLeftColor: entry.direction === 'sent' ? TYPE_COLORS[entry.type] : 'transparent',
                                                borderRightColor: entry.direction === 'received' ? TYPE_COLORS[entry.type] : 'transparent',
                                            }}
                                        />
                                    </div>

                                    {/* Label text */}
                                    <span className="text-xs text-[var(--color-muted-foreground)] whitespace-nowrap">
                                        {entry.label}
                                    </span>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </div>
        )
    }
)

Timeline.displayName = 'Timeline'
