/**
 * ============================================================================
 * 📎 SIDEBAR — Navigation Component
 * ============================================================================
 *
 * WHAT IS THIS?
 * The sidebar is the main navigation for Protocol Lab.
 * It lists all 21 learning modules organized into two sections:
 *
 * 1. Communication Patterns (Modules 1-10)
 *    How different communication strategies work
 *
 * 2. Protocol Layers (Modules 11-21)
 *    Actual network protocols (TCP, HTTP, TLS, etc.)
 *
 *
 * DESIGN DECISIONS
 * ────────────────
 * 1. COLLAPSIBLE: On mobile, the sidebar collapses to save space.
 *    On desktop, it can be toggled by the user.
 *
 * 2. TWO SECTIONS: Grouping helps users understand the curriculum.
 *    "Patterns" are abstract concepts, "Protocols" are concrete specs.
 *
 * 3. ICONS: Each module has an icon from Lucide for visual recognition.
 *    Users scan by shape/color faster than reading text.
 *
 * 4. ACTIVE STATE: The current module is highlighted with a gradient
 *    background to the user always knows where they are.
 *
 *
 * ZUSTAND INTEGRATION
 * ───────────────────
 * The sidebar reads from our Zustand store:
 *
 *   const isOpen = useSidebarStore(state => state.isOpen)
 *   const activeModule = useSidebarStore(state => state.activeModule)
 *
 * SELECTOR PATTERN:
 * Instead of `useSidebarStore()` (returns entire store),
 * we use `useSidebarStore(state => state.isOpen)` (returns just isOpen).
 *
 * WHY?
 * If we use the entire store, this component re-renders whenever
 * ANY store value changes (even ones we don't use).
 *
 * With a selector, it ONLY re-renders when isOpen changes.
 * This is a huge performance optimization for complex apps.
 *
 *
 * NEXT.JS LINK vs <a> TAG
 * ───────────────────────
 * In Next.js, we use the `Link` component instead of `<a>`:
 *
 * <a href="/tcp">      → Full page reload (slow!)
 * <Link href="/tcp">   → Client-side navigation (instant!)
 *
 * Link pre-fetches the page in the background when it's visible,
 * so when you click, it's already loaded. This is why Next.js
 * apps feel as fast as native apps.
 */
'use client'

import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { useSidebarStore } from '@/lib/sidebar-store'
import {
    /**
     * LUCIDE ICONS — Why each icon was chosen:
     *
     * Utility icons (sidebar controls):
     */
    PanelLeftClose,    /* Sidebar collapse icon */
    PanelLeftOpen,     /* Sidebar expand icon */
    ChevronDown,       /* Section expand/collapse indicator */

    /**
     * Module icons (Communication Patterns):
     * Each icon visually represents the concept
     */
    ArrowLeftRight,    /* Request & Response: bidirectional arrows */
    Timer,             /* Sync vs Async: timing concept */
    Radio,             /* Push (WebSocket): broadcast signal */
    RefreshCw,         /* Polling: repeated requests (cycling arrows) */
    Clock,             /* Long Polling: waiting/holding */
    Zap,               /* SSE: real-time events (lightning) */
    GitBranch,         /* Pub/Sub: branching/routing */
    Cable,             /* Connection Pooling: cable/connections */
    Database,          /* Stateful vs Stateless: data storage */
    Box,               /* Sidecar Pattern: container/proxy */

    /**
     * Module icons (Protocol Layers):
     */
    Globe,             /* Internet Protocol: global network */
    Handshake,         /* TCP: the famous handshake */
    Send,              /* UDP: fire-and-forget */
    Lock,              /* TLS: security/encryption */
    FileText,          /* HTTP/1.1: request/response document */
    ShieldCheck,       /* HTTPS: secure + verified */
    Key,               /* TLS Keys & Certs: cryptographic keys */
    Layers,            /* HTTP/2: multiplexing layers */
    Rocket,            /* HTTP/3 (QUIC): fast/modern */
    Network,           /* gRPC: network services */
    Video,             /* WebRTC: video/real-time communication */
} from 'lucide-react'
import { useState } from 'react'

/* ─────────────────────────────────────────────────────────────────
   MODULE DATA
   ─────────────────────────────────────────────────────────────────

   All 21 learning modules organized into sections.

   WHY DEFINE DATA SEPARATELY FROM THE COMPONENT?
   1. Easy to add/remove modules without touching component logic
   2. Could be moved to a JSON file or API later
   3. Can be reused by search, breadcrumbs, etc.

   'as const' makes TypeScript treat this as a readonly literal type.
   Without it, TypeScript would infer `id: string` instead of `id: "request-response"`.
*/
const SECTIONS = [
    {
        title: 'Communication Patterns',
        description: 'How services talk to each other',
        modules: [
            { id: 'request-response', label: 'Request & Response', icon: ArrowLeftRight, number: 1 },
            { id: 'sync-vs-async', label: 'Sync vs Async', icon: Timer, number: 2 },
            { id: 'push-websocket', label: 'Push (WebSocket)', icon: Radio, number: 3 },
            { id: 'polling', label: 'Polling', icon: RefreshCw, number: 4 },
            { id: 'long-polling', label: 'Long Polling', icon: Clock, number: 5 },
            { id: 'sse', label: 'SSE', icon: Zap, number: 6 },
            { id: 'pub-sub', label: 'Pub/Sub', icon: GitBranch, number: 7 },
            { id: 'connection-pooling', label: 'Connection Pooling vs H2', icon: Cable, number: 8 },
            { id: 'stateful-vs-stateless', label: 'Stateful vs Stateless', icon: Database, number: 9 },
            { id: 'sidecar-pattern', label: 'Sidecar Pattern', icon: Box, number: 10 },
        ],
    },
    {
        title: 'Protocol Layers',
        description: 'The building blocks of the internet',
        modules: [
            { id: 'internet-protocol', label: 'Internet Protocol', icon: Globe, number: 11 },
            { id: 'tcp', label: 'TCP', icon: Handshake, number: 12 },
            { id: 'udp', label: 'UDP', icon: Send, number: 13 },
            { id: 'tls', label: 'TLS', icon: Lock, number: 14 },
            { id: 'http-1-1', label: 'HTTP/1.1', icon: FileText, number: 15 },
            { id: 'https', label: 'HTTPS', icon: ShieldCheck, number: 16 },
            { id: 'tls-keys-certs', label: 'TLS, Keys & Certs', icon: Key, number: 17 },
            { id: 'http-2', label: 'HTTP/2', icon: Layers, number: 18 },
            { id: 'http-3-quic', label: 'HTTP/3 (QUIC)', icon: Rocket, number: 19 },
            { id: 'grpc', label: 'gRPC', icon: Network, number: 20 },
            { id: 'webrtc', label: 'WebRTC', icon: Video, number: 21 },
        ],
    },
] as const

/* ─────────────────────────────────────────────────────────────────
   SIDEBAR COMPONENT
   ───────────────────────────────────────────────────────────────── */

export function Sidebar() {
    /**
     * ZUSTAND STORE ACCESS
     *
     * We use individual selectors to only subscribe to what we need.
     * This component uses: isOpen, toggle, activeModule, setActiveModule.
     *
     * Each selector returns JUST that value.
     * If only activeModule changes, the sidebar re-renders.
     * If some unrelated store value changes, it does NOT re-render.
     */
    const isOpen = useSidebarStore((s) => s.isOpen)
    const toggle = useSidebarStore((s) => s.toggle)
    const activeModule = useSidebarStore((s) => s.activeModule)
    const setActiveModule = useSidebarStore((s) => s.setActiveModule)

    /**
     * SECTION COLLAPSE STATE
     *
     * Track which sections are expanded/collapsed.
     * We use a Set<number> — a set of section indices.
     *
     * WHY SET?
     * Set provides O(1) has/add/delete operations.
     * Array would need .includes() which is O(n).
     *
     * { 0, 1 } means both sections 0 and 1 are expanded.
     * { 0 } means only section 0 is expanded.
     */
    const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set([0, 1]))

    /**
     * TOGGLE SECTION
     * Creates a new Set with the section added or removed.
     *
     * WHY NEW SET?
     * React compares state by reference (===).
     * Mutating the existing Set wouldn't trigger a re-render!
     * We must create a NEW Set so React sees it as "changed".
     *
     * This is the "immutability" principle in React.
     */
    const toggleSection = (index: number) => {
        setExpandedSections((prev) => {
            const next = new Set(prev)   // Create copy
            if (next.has(index)) {
                next.delete(index)          // Was open → close
            } else {
                next.add(index)             // Was closed → open
            }
            return next
        })
    }

    return (
        /**
         * SIDEBAR CONTAINER
         *
         * motion.aside animates the width change when collapsing.
         *
         * <aside> is a semantic HTML5 element that tells screen readers
         * "this is a sidebar, not the main content."
         * Using semantic HTML improves accessibility!
         */
        <motion.aside
            /**
             * ANIMATE WIDTH
             *
             * animate={{ width: ... }} smoothly transitions between:
             * - isOpen: 280px (full sidebar with labels)
             * - collapsed: 64px (just icons)
             *
             * duration: 0.3 — takes 300ms (matches our global transition speed)
             * ease: [0.25, 0.1, 0.25, 1] — custom cubic bezier for smooth feel
             */
            animate={{ width: isOpen ? 280 : 64 }}
            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            className={[
                'h-screen',              /* Full viewport height */
                'sticky top-0',          /* Stick to top when scrolling */
                'flex flex-col',         /* Vertical layout */
                'bg-[var(--color-surface)]',  /* Dark surface background */
                'border-r border-white/[0.06]', /* Right border */
                'overflow-hidden',       /* Hide content when collapsed */
                'shrink-0',              /* Don't shrink when main content is wide */
                'z-40',                  /* Above main content */
            ].join(' ')}
        >
            {/* ─── HEADER ─── */}
            <div className="flex items-center justify-between px-4 py-4 border-b border-white/[0.06]">
                {/* Logo / Title */}
                <AnimatePresence mode="wait">
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="flex items-center gap-2"
                        >
                            {/* Gradient dot — brand indicator */}
                            <div className="w-3 h-3 rounded-full bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)]" />
                            <h1 className="text-sm font-bold gradient-text">
                                Protocol Lab
                            </h1>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Toggle button */}
                <button
                    type="button"
                    onClick={toggle}
                    className="p-1.5 rounded-md text-[var(--color-muted)] hover:text-[var(--color-foreground)] hover:bg-white/[0.05] transition-colors"
                    aria-label={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
                >
                    {isOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
                </button>
            </div>

            {/* ─── MODULE SECTIONS ─── */}
            <nav className="flex-1 overflow-y-auto py-2" aria-label="Module navigation">
                {SECTIONS.map((section, sectionIndex) => (
                    <div key={section.title} className="mb-2">
                        {/* Section header (clickable to expand/collapse) */}
                        <button
                            type="button"
                            onClick={() => toggleSection(sectionIndex)}
                            className={[
                                'w-full',
                                'flex items-center gap-2',
                                'px-4 py-2',
                                'text-[10px] font-semibold uppercase tracking-[0.1em]',
                                'text-[var(--color-muted)]',
                                'hover:text-[var(--color-muted-foreground)]',
                                'transition-colors',
                                !isOpen && 'justify-center',  /* Center when collapsed */
                            ]
                                .filter(Boolean)
                                .join(' ')}
                        >
                            <AnimatePresence mode="wait">
                                {isOpen && (
                                    <motion.span
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="flex-1 text-left"
                                    >
                                        {section.title}
                                    </motion.span>
                                )}
                            </AnimatePresence>

                            {/* Chevron rotates when section is expanded */}
                            <motion.span
                                animate={{ rotate: expandedSections.has(sectionIndex) ? 0 : -90 }}
                                transition={{ duration: 0.2 }}
                            >
                                <ChevronDown size={14} />
                            </motion.span>
                        </button>

                        {/* Module list (animated expand/collapse) */}
                        <AnimatePresence>
                            {expandedSections.has(sectionIndex) && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className="overflow-hidden"
                                >
                                    {section.modules.map((mod) => {
                                        const Icon = mod.icon  /* Component reference for dynamic rendering */
                                        const isActive = activeModule === mod.id

                                        return (
                                            <Link
                                                key={mod.id}
                                                href={`/${mod.id}`}
                                                onClick={() => setActiveModule(mod.id)}
                                                className={[
                                                    'flex items-center gap-3',
                                                    'px-3 py-2.5 mx-2',
                                                    'rounded-lg',
                                                    'text-[13px]',
                                                    'transition-all duration-200',
                                                    'group',

                                                    isActive
                                                        ? [
                                                            'bg-white/[0.06]',
                                                            'text-[var(--color-foreground)]',
                                                            'border border-white/[0.08]',
                                                            'shadow-[0_0_12px_rgba(139,92,246,0.08)]',
                                                        ].join(' ')
                                                        : [
                                                            'text-[var(--color-muted-foreground)]',
                                                            'hover:text-[var(--color-foreground)]',
                                                            'hover:bg-white/[0.04]',
                                                        ].join(' '),

                                                    !isOpen && 'justify-center px-2',
                                                ]
                                                    .filter(Boolean)
                                                    .join(' ')}
                                                title={mod.label}  /* Tooltip when collapsed */
                                            >
                                                {/* Module icon */}
                                                <Icon
                                                    size={16}
                                                    className={[
                                                        'shrink-0',  /* Don't shrink icon when space is tight */
                                                        isActive
                                                            ? 'text-[var(--color-primary-light)]'
                                                            : 'text-[var(--color-muted)] group-hover:text-[var(--color-foreground)]',
                                                        'transition-colors',
                                                    ].join(' ')}
                                                />

                                                {/* Module label (hidden when collapsed) */}
                                                <AnimatePresence mode="wait">
                                                    {isOpen && (
                                                        <motion.span
                                                            initial={{ opacity: 0, width: 0 }}
                                                            animate={{ opacity: 1, width: 'auto' }}
                                                            exit={{ opacity: 0, width: 0 }}
                                                            transition={{ duration: 0.2 }}
                                                            className="truncate"
                                                        >
                                                            {/* Module number badge */}
                                                            <span className="text-[10px] text-[var(--color-muted)] mr-1.5">
                                                                {mod.number}.
                                                            </span>
                                                            {mod.label}
                                                        </motion.span>
                                                    )}
                                                </AnimatePresence>
                                            </Link>
                                        )
                                    })}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                ))}
            </nav>

            {/* ─── FOOTER ─── */}
            <div className="px-4 py-3 border-t border-white/[0.06]">
                <AnimatePresence mode="wait">
                    {isOpen && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center justify-between"
                        >
                            <span className="text-[10px] text-[var(--color-muted)]">
                                Protocol Lab
                            </span>
                            <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.06] text-[var(--color-muted)] font-medium">
                                v1.0
                            </span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.aside>
    )
}
