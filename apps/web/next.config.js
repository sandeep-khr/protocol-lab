/**
 * NEXT.JS CONFIGURATION
 *
 * WHY transpilePackages?
 * ──────────────────────
 * Our workspace packages (@repo/ui, @repo/protocols, @repo/types)
 * contain raw TypeScript/TSX files — they're NOT pre-compiled.
 *
 * By default, Next.js only transpiles code in the `apps/web` folder.
 * transpilePackages tells Next.js: "Also compile these packages!"
 *
 * Without this, you'd get errors like:
 * "Unexpected token '<'" (because JSX/TSX wasn't compiled)
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
    transpilePackages: ['@repo/ui', '@repo/protocols', '@repo/types'],
}

export default nextConfig
