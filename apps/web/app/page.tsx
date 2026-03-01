/**
 * ============================================================================
 * 🏠 HOME PAGE — Protocol Lab Dashboard (Premium Redesign)
 * ============================================================================
 *
 * Design inspirations: Linear.app, Neon.tech
 *
 * Key design decisions:
 * - Ambient radial glow behind hero (creates depth)
 * - Tight letter-spacing on large headings (-0.03em)
 * - Lucide icons instead of emoji (professional)
 * - Module cards with accent strip + hover lift
 * - Generous vertical spacing between sections (80-120px)
 * - Mesh gradient background for atmosphere
 */

import Link from 'next/link'
import { ChatPanel } from '@repo/ui/chat-panel'
import {
  BookOpen,
  SlidersHorizontal,
  Workflow,
  Sparkles,
  ArrowLeftRight,
  Radio,
  Handshake,
  Lock,
  Layers,
  Network,
  ArrowRight,
  Zap,
  Globe,
} from 'lucide-react'

/* ─────────────────────────────────────────────────────────────────
   MODULE DATA
   ───────────────────────────────────────────────────────────────── */

const FEATURED_MODULES = [
  {
    id: 'request-response',
    number: 1,
    title: 'Request & Response',
    description: 'The foundation of web communication. Build HTTP requests and visualize the full lifecycle with timing breakdown.',
    category: 'Pattern',
    icon: ArrowLeftRight,
    accent: 'from-violet-500 to-blue-500',
  },
  {
    id: 'push-websocket',
    number: 3,
    title: 'Push (WebSocket)',
    description: 'Real-time bidirectional communication. Watch messages flow live between client and server.',
    category: 'Pattern',
    icon: Radio,
    accent: 'from-blue-500 to-cyan-500',
  },
  {
    id: 'tcp',
    number: 12,
    title: 'TCP',
    description: 'The 3-way handshake that powers the internet. Interactive state machine with animated packet flow.',
    category: 'Protocol',
    icon: Handshake,
    accent: 'from-emerald-500 to-teal-500',
  },
  {
    id: 'tls',
    number: 14,
    title: 'TLS',
    description: 'How encryption protects data in transit. Compare TLS 1.2 vs 1.3 handshakes side-by-side.',
    category: 'Protocol',
    icon: Lock,
    accent: 'from-amber-500 to-orange-500',
  },
  {
    id: 'http-2',
    number: 18,
    title: 'HTTP/2',
    description: 'Multiplexing, header compression, and server push. Watch multiple streams run in parallel.',
    category: 'Protocol',
    icon: Layers,
    accent: 'from-pink-500 to-rose-500',
  },
  {
    id: 'grpc',
    number: 20,
    title: 'gRPC',
    description: "Google's high-performance RPC framework. Explore all 4 streaming modes interactively.",
    category: 'Protocol',
    icon: Network,
    accent: 'from-cyan-500 to-blue-500',
  },
]

const STATS = [
  { label: 'Learning Modules', value: '21', icon: BookOpen, color: 'text-violet-400' },
  { label: 'Tweakable Parameters', value: '50+', icon: SlidersHorizontal, color: 'text-blue-400' },
  { label: 'Protocol Simulations', value: '11', icon: Workflow, color: 'text-cyan-400' },
  { label: 'AI-Powered Help', value: '24/7', icon: Sparkles, color: 'text-amber-400' },
]

/* ─────────────────────────────────────────────────────────────────
   PAGE COMPONENT
   ───────────────────────────────────────────────────────────────── */

export default function HomePage() {
  return (
    <>
      {/* Mesh gradient background overlay — creates ambient atmosphere */}
      <div className="mesh-gradient" />

      <div className="relative z-10 px-6 sm:px-8 lg:px-12 max-w-[1200px] mx-auto">

        {/* ═══════════════════════════════════════════════════════════
            HERO SECTION
            ═══════════════════════════════════════════════════════════
            Centered, dramatic, with ambient glow behind.
            Typography: 72px, tight tracking (-0.03em), weight 700.
        */}
        <section className="hero-glow pt-20 pb-16 sm:pt-28 sm:pb-24 relative">
          <div className="relative z-10 max-w-3xl">
            {/* Status badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-xs font-medium text-[var(--color-muted-foreground)] tracking-wide">
                Interactive Learning Platform
              </span>
            </div>

            {/* Main heading — tight tracking, gradient text */}
            <h1
              className="text-5xl sm:text-6xl lg:text-[72px] font-bold leading-[1.05] mb-6"
              style={{ letterSpacing: '-0.03em' }}
            >
              <span className="gradient-text">
                Learn Network
              </span>
              <br />
              <span className="gradient-text">
                Protocols
              </span>
              {' '}
              <span className="text-[var(--color-foreground)]">
                by
              </span>
              <br />
              <span className="text-[var(--color-foreground)]">
                Building Them.
              </span>
            </h1>

            {/* Subtitle — muted, relaxed */}
            <p className="text-base sm:text-lg text-[var(--color-muted-foreground)] leading-relaxed max-w-xl mb-10">
              Interactive visualizations with tweakable parameters.
              See TCP handshakes, HTTP multiplexing, TLS encryption,
              and 18 more protocols come to life.
            </p>

            {/* CTA buttons — Linear style */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/request-response"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white text-[#08090a] text-sm font-semibold hover:bg-white/90 transition-all duration-200 shadow-lg shadow-white/10"
              >
                Start Exploring
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/tcp"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white/[0.06] border border-white/[0.1] text-sm font-medium text-[var(--color-foreground)] hover:bg-white/[0.1] hover:border-white/[0.15] transition-all duration-200"
              >
                View TCP Demo
              </Link>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            STATS ROW
            ═══════════════════════════════════════════════════════════
            Lucide icons, larger numbers, subtle glass background.
        */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-20 sm:mb-28">
          {STATS.map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.label} className="stats-card flex items-center gap-4">
                <div className={`flex-shrink-0 ${stat.color}`}>
                  <Icon size={22} strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-[var(--color-foreground)] tracking-tight">
                    {stat.value}
                  </p>
                  <p className="text-xs text-[var(--color-muted)] mt-0.5">
                    {stat.label}
                  </p>
                </div>
              </div>
            )
          })}
        </section>

        {/* ═══════════════════════════════════════════════════════════
            FEATURED MODULES
            ═══════════════════════════════════════════════════════════
            Cards with icon, accent gradient strip, hover lift + glow.
        */}
        <section className="mb-20 sm:mb-28">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2
                className="text-2xl sm:text-3xl font-bold text-[var(--color-foreground)] mb-2"
                style={{ letterSpacing: '-0.02em' }}
              >
                Featured Modules
              </h2>
              <p className="text-sm text-[var(--color-muted)]">
                Start with these popular modules to understand core concepts.
              </p>
            </div>
            <Link
              href="/request-response"
              className="hidden sm:flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] transition-colors"
            >
              View all
              <ArrowRight size={12} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURED_MODULES.map((mod) => {
              const Icon = mod.icon
              return (
                <Link key={mod.id} href={`/${mod.id}`} className="block group">
                  <div className="module-card h-full">
                    {/* Card header — icon, number, category */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br ${mod.accent} bg-opacity-10 ring-1 ring-white/[0.06]`}
                          style={{ background: `linear-gradient(135deg, rgba(139,92,246,0.12), rgba(59,130,246,0.08))` }}
                        >
                          <Icon size={18} className="text-[var(--color-foreground)]" strokeWidth={1.5} />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-[var(--color-foreground)] group-hover:text-white transition-colors">
                            {mod.title}
                          </h3>
                          <p className="text-[10px] text-[var(--color-muted)] mt-0.5">
                            Module {mod.number}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.06] text-[var(--color-muted)] font-medium">
                        {mod.category}
                      </span>
                    </div>

                    {/* Card body */}
                    <p className="text-sm text-[var(--color-muted-foreground)] leading-relaxed mb-4">
                      {mod.description}
                    </p>

                    {/* Card footer — explore arrow */}
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted)] group-hover:text-[var(--color-primary-light)] transition-colors">
                      Explore module
                      <ArrowRight
                        size={12}
                        className="transform group-hover:translate-x-1 transition-transform"
                      />
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            BOTTOM CTA
            ═══════════════════════════════════════════════════════════
            Clean divider + all modules prompt.
        */}
        <section className="pb-16 sm:pb-24">
          <div className="border-t border-white/[0.06] pt-12">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="text-center sm:text-left">
                <p className="text-sm font-medium text-[var(--color-foreground)] mb-1">
                  Ready to dive deeper?
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  Browse all 21 modules across Communication Patterns and Protocol Layers.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Zap size={14} className="text-amber-400" />
                <span className="text-xs text-[var(--color-muted-foreground)]">
                  21 modules
                </span>
                <span className="text-[var(--color-muted)]">·</span>
                <Globe size={14} className="text-cyan-400" />
                <span className="text-xs text-[var(--color-muted-foreground)]">
                  11 protocols
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Floating AI Chat Panel */}
      <ChatPanel />
    </>
  )
}
