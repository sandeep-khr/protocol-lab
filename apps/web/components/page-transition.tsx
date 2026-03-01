/**
 * ============================================================================
 * 🎬 PAGE TRANSITION — Framer Motion Wrapper
 * ============================================================================
 *
 * WHAT IS THIS?
 * A wrapper component that animates page transitions.
 * When users navigate between modules (e.g., TCP → WebSocket),
 * the content fades out and the new page fades in.
 *
 *
 * WHY PAGE TRANSITIONS?
 * ────────────────────
 * Without transitions, page changes feel INSTANT and JARRING.
 * The user can't tell if they navigated or if the content just changed.
 *
 * With transitions, the change is SMOOTH and CLEAR:
 * 1. Current page fades out + slides left
 * 2. Brief pause (50ms)
 * 3. New page fades in + slides from right
 *
 * This gives the user time to register that a change happened
 * and creates a sense of spatial navigation (moving through pages).
 *
 *
 * HOW IT WORKS WITH NEXT.JS APP ROUTER
 * ─────────────────────────────────────
 * Next.js App Router renders pages as server components by default.
 * The layout wraps pages, and when you navigate, only the page content
 * inside the layout changes — the layout stays.
 *
 * We wrap the page content (children) in a motion.div:
 *
 * layout.tsx:
 *   <Sidebar />
 *   <PageTransition>
 *     {children}  ← This changes on each navigation
 *   </PageTransition>
 *
 * The `key` prop on motion.div is tied to the current path.
 * When the path changes, React unmounts the old component and
 * mounts a new one — triggering exit + enter animations.
 *
 *
 * ANIMATION FLOW
 * ──────────────
 * Navigate to /tcp:
 *   1. Old page: exit animation (fade out, slide left)
 *   2. AnimatePresence waits for exit to complete
 *   3. New page: initial → animate (fade in, slide from right)
 *
 * This is called "shared layout animation" and it's one of the
 * most impactful UX improvements you can add to any SPA.
 */
'use client'

import { type ReactNode } from 'react'
import { motion } from 'framer-motion'

/* ─────────────────────────────────────────────────────────────────
   COMPONENT
   ───────────────────────────────────────────────────────────────── */

interface PageTransitionProps {
    children: ReactNode
}

/**
 * THE PAGE TRANSITION COMPONENT
 *
 * Wraps page content with fade + slide animation.
 *
 * motion.div is a <div> with superpowers:
 * - initial: Starting state (before animation)
 * - animate: Target state (where to animate TO)
 * - exit: Leaving state (when component unmounts)
 * - transition: How the animation plays (duration, easing)
 *
 * These three states create a complete lifecycle:
 * MOUNT → initial → animate (play!)
 * UNMOUNT → animate → exit (play!)
 */
export function PageTransition({ children }: PageTransitionProps) {
    return (
        <motion.div
            /**
             * INITIAL STATE
             * Element starts invisible and slightly below its final position.
             *
             * opacity: 0  → Fully transparent
             * y: 8        → 8px below normal position
             *
             * WHY ONLY 8px?
             * Subtle is better! Large movements (20-50px) feel sluggish.
             * Small movements (5-10px) feel snappy and professional.
             * Think Linear, Vercel — their transitions are barely noticeable
             * but subconsciously smooth.
             */
            initial={{ opacity: 0, y: 8 }}

            /**
             * ANIMATE STATE
             * Where the element ends up (fully visible, at natural position).
             */
            animate={{ opacity: 1, y: 0 }}

            /**
             * EXIT STATE (not used here since we don't use AnimatePresence at this level)
             * If we add AnimatePresence in layout.tsx, this would play on unmount.
             */

            /**
             * TRANSITION
             * ──────────
             * duration: 0.3 → 300ms total animation time
             * ease: 'easeOut' → Fast start, gentle end
             *
             * EASING FUNCTIONS EXPLAINED:
             * - linear:    ─────── Constant speed (robotic, unnatural)
             * - easeIn:    ─╱───── Slow start, fast end (feels heavy)
             * - easeOut:   ──╲─── Fast start, slow end (feels snappy ✨)
             * - easeInOut: ─╱╲── Slow start + slow end (dramatic)
             *
             * easeOut is the gold standard for UI animations.
             * It makes elements feel like they "arrive" at their destination.
             */
            transition={{
                duration: 0.3,
                ease: 'easeOut',
            }}

            /**
             * Styling: Full width, flex-1 to fill available space in the layout.
             */
            className="flex-1"
        >
            {children}
        </motion.div>
    )
}
