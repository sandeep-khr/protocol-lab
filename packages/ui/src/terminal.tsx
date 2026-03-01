/**
 * ============================================================================
 * 💻 TERMINAL — Console Output Display Component
 * ============================================================================
 *
 * WHAT IS THIS?
 * A retro-styled terminal/console component that displays raw protocol logs.
 * It mimics the look of a real terminal with:
 * - Dark background with green/amber text (like old CRT monitors)
 * - Monospace font (all characters have equal width)
 * - Auto-scrolling (newest output at bottom)
 * - Blinking cursor
 * - Line numbering
 *
 *
 * WHY A TERMINAL COMPONENT?
 * ─────────────────────────
 * Network protocols communicate through text-based messages.
 * Seeing the RAW output helps learners understand what's actually
 * happening at the protocol level.
 *
 * Example terminal output for a TCP handshake:
 *
 *   [12:00:01] → SYN   seq=100 flags=0x02
 *   [12:00:02] ← SYN-ACK seq=300 ack=101 flags=0x12
 *   [12:00:02] → ACK   ack=301 flags=0x10
 *   [12:00:02] ✓ Connection established
 *
 * This is similar to what tools like Wireshark or tcpdump show.
 *
 *
 * useRef + useEffect — DOM OPERATIONS PATTERN
 * ────────────────────────────────────────────
 * React doesn't give you direct access to DOM elements by default.
 * To scroll the terminal to the bottom, we need the actual DOM element.
 *
 * useRef creates a "reference" to a DOM element:
 *   const scrollRef = useRef<HTMLDivElement>(null)
 *   <div ref={scrollRef}> ← React puts the DOM element here
 *   scrollRef.current.scrollTop = ... ← Now we can access it!
 *
 * useEffect runs code AFTER React renders:
 *   useEffect(() => {
 *     scrollRef.current?.scrollIntoView() // Scroll after new lines appear
 *   }, [lines])  // Re-run whenever lines change
 */
'use client'

import { type HTMLAttributes, forwardRef, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/* ─────────────────────────────────────────────────────────────────
   TYPES
   ───────────────────────────────────────────────────────────────── */

/**
 * A single line in the terminal output.
 */
export interface TerminalLine {
    /** Unique ID for this line (React key) */
    id: string

    /** The text content to display */
    content: string

    /**
     * Type determines the color:
     * - 'info': Green — normal output
     * - 'error': Red — errors, failures
     * - 'warning': Amber — warnings, retransmissions
     * - 'success': Bright green — connection established, data received
     * - 'system': Dim gray — system messages, separators
     */
    type?: 'info' | 'error' | 'warning' | 'success' | 'system'

    /** Optional timestamp displayed before the content */
    timestamp?: string
}

/**
 * TEXT COLOR MAP
 * Maps line types to Tailwind text color classes.
 */
const LINE_TYPE_COLORS = {
    info: 'text-emerald-400',        /* Classic terminal green */
    error: 'text-red-400',            /* Red for errors */
    warning: 'text-amber-400',        /* Amber for warnings */
    success: 'text-green-300',        /* Bright green for success */
    system: 'text-zinc-500',          /* Dim gray for system */
} as const

/* ─────────────────────────────────────────────────────────────────
   TERMINAL COMPONENT
   ───────────────────────────────────────────────────────────────── */

export interface TerminalProps extends HTMLAttributes<HTMLDivElement> {
    /** Lines to display in the terminal */
    lines: TerminalLine[]

    /** Title in the terminal title bar */
    title?: string

    /**
     * Whether to auto-scroll to the newest line.
     * Default: true
     */
    autoScroll?: boolean

    /**
     * Maximum height before scrolling starts.
     * Default: '300px'
     */
    maxHeight?: string
}

export const Terminal = forwardRef<HTMLDivElement, TerminalProps>(
    (
        {
            lines,
            title = 'Protocol Output',
            autoScroll = true,
            maxHeight = '300px',
            className,
            ...props
        },
        ref
    ) => {
        /**
         * AUTO-SCROLL REF
         *
         * This ref points to an invisible element at the bottom of the output.
         * When new lines are added, we scroll this element into view.
         *
         * WHY AN INVISIBLE ELEMENT?
         * Instead of calculating scroll positions manually, we put a tiny
         * element at the bottom and tell the browser "scroll to this!"
         * Much simpler and more reliable.
         */
        const bottomRef = useRef<HTMLDivElement>(null)

        /**
         * AUTO-SCROLL EFFECT
         *
         * useEffect runs AFTER React updates the DOM (after new lines render).
         *
         * DEPENDENCY ARRAY: [lines, autoScroll]
         * This effect re-runs whenever:
         * - lines changes (new output was added)
         * - autoScroll changes (user toggled auto-scroll)
         *
         * If we didn't have the dependency array, the effect would run
         * after EVERY render — wasteful and potentially buggy.
         *
         * scrollIntoView({ behavior: 'smooth' }) creates a smooth animation
         * instead of an instant jump.
         */
        useEffect(() => {
            if (autoScroll && bottomRef.current) {
                bottomRef.current.scrollIntoView({ behavior: 'smooth' })
            }
        }, [lines, autoScroll])

        return (
            <div
                ref={ref}
                className={[
                    'rounded-[var(--radius-md)]',
                    'overflow-hidden',
                    'border border-white/[0.06]',
                    className,
                ]
                    .filter(Boolean)
                    .join(' ')}
                {...props}
            >
                {/* ─── TITLE BAR ─── */}
                {/*
         * Mimics a real macOS terminal title bar with:
         * - Three colored dots (close/minimize/maximize buttons)
         * - Title text centered
         *
         * The dots are purely decorative (aria-hidden).
         * They don't do anything — they just look cool! 😄
         */}
                <div className="flex items-center gap-2 px-4 py-2.5 bg-[#1A1A2E] border-b border-white/[0.06]">
                    {/* macOS traffic light buttons */}
                    <div className="flex gap-1.5" aria-hidden="true">
                        <div className="w-3 h-3 rounded-full bg-red-500/70" />       {/* Close */}
                        <div className="w-3 h-3 rounded-full bg-yellow-500/70" />     {/* Minimize */}
                        <div className="w-3 h-3 rounded-full bg-green-500/70" />      {/* Maximize */}
                    </div>
                    <span className="flex-1 text-center text-xs font-mono text-[var(--color-muted)]">
                        {title}
                    </span>
                </div>

                {/* ─── OUTPUT AREA ─── */}
                {/*
         * The scrollable area where terminal lines appear.
         *
         * overflow-y-auto: Show scrollbar only when content exceeds maxHeight.
         * bg-[#0D0D14]: Even darker than the page background for contrast.
         */}
                <div
                    className="overflow-y-auto bg-[#0D0D14] p-4"
                    style={{ maxHeight }}
                >
                    <AnimatePresence mode="popLayout">
                        {lines.map((line, index) => (
                            <motion.div
                                key={line.id}
                                /**
                                 * ANIMATION: Each new line slides in from the left
                                 * and fades in. This creates a "typewriter" feel.
                                 */
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.2, ease: 'easeOut' }}
                                className="flex items-start gap-3 font-mono text-[13px] leading-relaxed"
                            >
                                {/* Line number — helps identify specific output lines */}
                                <span className="select-none text-zinc-700 min-w-[2ch] text-right">
                                    {index + 1}
                                </span>

                                {/* Timestamp (if provided) */}
                                {line.timestamp && (
                                    <span className="text-zinc-600 select-none">
                                        [{line.timestamp}]
                                    </span>
                                )}

                                {/* Content with type-based coloring */}
                                <span className={LINE_TYPE_COLORS[line.type ?? 'info']}>
                                    {line.content}
                                </span>
                            </motion.div>
                        ))}
                    </AnimatePresence>

                    {/* ─── BLINKING CURSOR ─── */}
                    {/*
           * The classic terminal blinking cursor.
           *
           * CSS animation "animate-pulse" creates the blink effect.
           * It scales opacity between 0 and 1 infinitely.
           *
           * Why is this important?
           * It signals that the terminal is "alive" and waiting for
           * more output. Without it, the terminal looks frozen.
           */}
                    <div className="flex items-center gap-3 mt-1">
                        <span className="min-w-[2ch]" />  {/* Align with line numbers */}
                        <span className="text-emerald-400 animate-pulse">▋</span>
                    </div>

                    {/* Invisible scroll anchor */}
                    <div ref={bottomRef} />
                </div>
            </div>
        )
    }
)

Terminal.displayName = 'Terminal'
