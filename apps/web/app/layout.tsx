/**
 * ============================================================================
 * 📐 ROOT LAYOUT — The Application Shell
 * ============================================================================
 *
 * WHAT IS layout.tsx?
 * ───────────────────
 * In Next.js App Router, layout.tsx is a WRAPPER that surrounds every page.
 * It's like a picture frame — the frame stays, but the picture (page) changes.
 *
 *   ┌─────────────────────────────────────────────┐
 *   │ layout.tsx                                   │
 *   │  ┌─────────┐ ┌────────────────────────────┐ │
 *   │  │         │ │                            │ │
 *   │  │ Sidebar │ │  {children}               │ │
 *   │  │         │ │  (page content changes)    │ │
 *   │  │         │ │                            │ │
 *   │  │         │ │                            │ │
 *   │  └─────────┘ └────────────────────────────┘ │
 *   └─────────────────────────────────────────────┘
 *
 * KEY CONCEPTS:
 * 1. Layout renders ONCE, doesn't re-render when navigating
 * 2. Only the page content ({children}) changes
 * 3. This means the sidebar stays mounted (keeps scroll position, etc.)
 *
 *
 * SERVER COMPONENT vs CLIENT COMPONENT
 * ─────────────────────────────────────
 * This file is a SERVER component (default in App Router).
 * That means:
 * - It runs on the server (NOT in the browser)
 * - It can't use hooks (useState, useEffect)
 * - It can't have event handlers (onClick)
 * - But it CAN import client components (marked with 'use client')
 *
 * Our layout imports Sidebar and ChatPanel, which are 'use client'.
 * Next.js handles the boundary automatically:
 * - Layout renders on server
 * - Sidebar/ChatPanel render on client
 * - They merge seamlessly!
 *
 *
 * WHAT IS <Metadata>?
 * ────────────────────
 * Next.js uses the exported `metadata` object for SEO.
 * It generates <head> tags automatically:
 * - <title>Protocol Lab</title>
 * - <meta name="description" content="...">
 *
 * This is better than manually adding <head> tags because:
 * 1. Type-safe (TypeScript catches mistakes)
 * 2. Automatic deduplication
 * 3. Works with streaming/suspense
 *
 *
 * FONT LOADING WITH next/font
 * ───────────────────────────
 * next/font/local loads font files at BUILD TIME and creates
 * CSS variables. Benefits:
 * - No layout shift (fonts are immediate, not loaded async)
 * - Self-hosted (no external requests to Google Fonts)
 * - Automatic subsetting (only includes characters you use)
 */

import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import { Sidebar } from '@/components/sidebar'
import { PageTransition } from '@/components/page-transition'

/* ─────────────────────────────────────────────────────────────────
   FONT CONFIGURATION
   ───────────────────────────────────────────────────────────────── */

/**
 * GEIST SANS — Primary font for headings and body text
 *
 * localFont() loads the font file from the filesystem.
 * 'variable' creates a CSS custom property: --font-geist-sans
 *
 * This variable is then used in globals.css:
 *   --font-sans: var(--font-geist-sans), system-ui, sans-serif;
 *
 * The "VF" in the filename stands for "Variable Font" — a single
 * font file that contains all weights (100-900). This is more
 * efficient than loading separate files for each weight.
 */
const geistSans = localFont({
  src: './fonts/GeistVF.woff',
  variable: '--font-geist-sans',
})

/**
 * GEIST MONO — Monospace font for code, packet data, terminal
 *
 * Monospace means every character has the same width:
 * "WWWW" is the same width as "iiii"
 *
 * This is essential for:
 * - Code editors (alignment matters)
 * - Terminal output (columns need to line up)
 * - Protocol packet displays (byte alignment)
 */
const geistMono = localFont({
  src: './fonts/GeistMonoVF.woff',
  variable: '--font-geist-mono',
})

/* ─────────────────────────────────────────────────────────────────
   SEO METADATA
   ───────────────────────────────────────────────────────────────── */

export const metadata: Metadata = {
  title: {
    /**
     * TEMPLATE PATTERN
     * Each page can set its own title:
     *   export const metadata = { title: 'TCP' }
     *
     * The template wraps it: "TCP | Protocol Lab"
     *
     * 'default' is used when a page doesn't set a title.
     */
    template: '%s | Protocol Lab',
    default: 'Protocol Lab — Interactive Network Protocols',
  },
  description:
    'Learn network protocols through interactive visualizations. ' +
    'Explore TCP, HTTP, WebSocket, gRPC, and more with tweakable parameters.',
}

/* ─────────────────────────────────────────────────────────────────
   LAYOUT COMPONENT
   ───────────────────────────────────────────────────────────────── */

/**
 * ROOT LAYOUT
 *
 * This is the top-level wrapper for the entire application.
 * Every page is rendered inside this layout.
 *
 * STRUCTURE:
 * <html>
 *   <body>
 *     <div (flex container)>
 *       <Sidebar />           ← Always visible, collapsible
 *       <main>
 *         <PageTransition>
 *           {children}        ← Page content changes here
 *         </PageTransition>
 *       </main>
 *     </div>
 *   </body>
 * </html>
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      /**
       * WHY className="dark"?
       * Adding "dark" class to <html> enables dark mode styles.
       *
       * Many Tailwind plugins and UI libraries check for this class:
       * .dark .bg-card { background: #1a1a2e; }
       *
       * We default to dark mode because:
       * 1. Our design is built for dark themes
       * 2. Easier on the eyes for long coding/learning sessions
       * 3. Looks more premium for a developer tool
       *
       * suppressHydrationWarning prevents React from warning about
       * the "dark" class being added on the server but potentially
       * different on the client. It's safe here because we always
       * want dark mode.
       */
      className="dark"
      suppressHydrationWarning
    >
      <body
        /**
         * FONT CSS VARIABLES
         *
         * ${geistSans.variable} adds class like: __geist_sans_abc123
         * This class sets: --font-geist-sans: 'Geist Sans VF';
         *
         * These CSS variables are then used in globals.css:
         *   --font-sans: var(--font-geist-sans), ...fallbacks...
         *
         * So the chain is:
         * Font file → CSS variable → Theme token → Tailwind class
         */
        className={`${geistSans.variable} ${geistMono.variable}`}
      >
        {/*
         * FLEX LAYOUT — Sidebar + Main Content
         *
         * flex: Uses CSS Flexbox for horizontal layout
         * min-h-screen: Minimum height = full viewport
         * bg-background: Uses our theme background color
         *
         * The sidebar has a fixed/animated width.
         * The main content takes the remaining space (flex-1).
         */}
        <div className="flex min-h-screen bg-[var(--color-background)]">
          {/* Sidebar — imported as client component */}
          <Sidebar />

          {/* Main content area */}
          <main className="flex-1 flex flex-col overflow-x-hidden">
            <PageTransition>
              {children}
            </PageTransition>
          </main>
        </div>
      </body>
    </html>
  )
}
