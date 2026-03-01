/**
 * ============================================================================
 * 📦 POSTCSS CONFIGURATION
 * ============================================================================
 *
 * WHAT IS POSTCSS?
 * ────────────────
 * PostCSS is a tool that transforms CSS with JavaScript plugins.
 * Think of it as a "compiler" for CSS — it reads your CSS, runs plugins
 * on it, and outputs transformed CSS.
 *
 * WHY DO WE NEED IT?
 * ──────────────────
 * Tailwind CSS v4 works as a PostCSS plugin. When you write:
 *
 *   @import "tailwindcss";
 *
 * PostCSS sees this, runs the Tailwind plugin, and replaces it with
 * thousands of utility classes like .flex, .p-4, .text-white, etc.
 *
 * THE PIPELINE:
 *
 *   Your CSS file (.css)
 *       │
 *       ▼
 *   PostCSS reads it
 *       │
 *       ▼
 *   @tailwindcss/postcss plugin runs
 *       │  - Scans your .tsx files for class names used
 *       │  - Generates only the CSS you actually need (tree-shaking!)
 *       │  - Processes @theme, @apply, etc.
 *       ▼
 *   Final CSS sent to browser
 *
 *
 * WHY @tailwindcss/postcss INSTEAD OF OLD tailwindcss?
 * ────────────────────────────────────────────────────
 * Tailwind v4 is a complete rewrite. The old setup needed:
 * - tailwind.config.js (JavaScript config)
 * - postcss.config.js with 'tailwindcss' plugin
 * - autoprefixer plugin
 *
 * Tailwind v4 simplifies this:
 * - Config is done IN CSS using @theme {} blocks
 * - Uses @tailwindcss/postcss as the single plugin
 * - Autoprefixer is built-in (no separate plugin needed!)
 */
export default {
    plugins: {
        /**
         * The Tailwind CSS v4 PostCSS plugin.
         *
         * This single plugin handles:
         * 1. Scanning your source files for Tailwind classes
         * 2. Generating the utility CSS
         * 3. Processing @theme, @apply, @variant directives
         * 4. Adding vendor prefixes (autoprefixer built-in)
         * 5. Minifying in production
         */
        '@tailwindcss/postcss': {},
    },
}
