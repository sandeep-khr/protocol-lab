/**
 * ============================================================================
 * 🃏 GLASS CARD — Glassmorphism Card Component
 * ============================================================================
 *
 * WHAT IS THIS?
 * A reusable card component with a "frosted glass" effect.
 * It's the primary container used throughout Protocol Lab to display:
 * - Protocol module previews on the homepage
 * - Simulation parameter panels
 * - Visualization containers
 *
 *
 * WHAT IS GLASSMORPHISM?
 * ─────────────────────
 * A design trend popularized by Apple (iOS, macOS) where UI elements
 * look like translucent frosted glass. The key visual properties:
 *
 * 1. Semi-transparent background
 * 2. Blur effect on content behind the element
 * 3. Subtle border to define the edge
 * 4. Often includes a slight shadow for depth
 *
 * Think of the macOS Dock or iOS Control Center — that blurry,
 * see-through look is glassmorphism.
 *
 *
 * COMPONENT ARCHITECTURE
 * ──────────────────────
 * This component follows the shadcn/ui pattern:
 *
 * 1. Compound component — GlassCard + GlassCard.Header + GlassCard.Content
 *    This lets you compose the card however you want:
 *
 *    <GlassCard>
 *      <GlassCard.Header>Title</GlassCard.Header>
 *      <GlassCard.Content>Stuff here</GlassCard.Content>
 *    </GlassCard>
 *
 * 2. className prop — Users can override/extend styles using cn()
 * 3. Ref forwarding — React can track the DOM element (useful for animations)
 *
 *
 * WHY 'use client'?
 * ─────────────────
 * Next.js App Router defaults to Server Components (rendered on the server).
 * But this component uses:
 * - DOM event handlers (onClick, onHover)
 * - CSS hover effects (which need client-side JS for some states)
 *
 * 'use client' tells Next.js this component runs in the browser.
 * Components that are purely visual (no interactivity) don't need this.
 */
'use client'

import { type HTMLAttributes, forwardRef } from 'react'

/**
 * WHAT IS forwardRef?
 * ───────────────────
 * When you create a component, React normally doesn't let parent
 * components access the underlying DOM element.
 *
 * forwardRef creates a "hole" that passes the ref through:
 *
 * // Without forwardRef:
 * <GlassCard ref={myRef} />  // ❌ myRef is null!
 *
 * // With forwardRef:
 * <GlassCard ref={myRef} />  // ✅ myRef points to the <div>!
 *
 * WHY DO WE NEED THIS?
 * Framer Motion needs refs to animate elements.
 * Libraries like React Flow need refs to measure dimensions.
 */

/* ─────────────────────────────────────────────────────────────────
   GLASS CARD — THE MAIN CONTAINER
   ───────────────────────────────────────────────────────────────── */

/**
 * GlassCardProps extends HTMLAttributes<HTMLDivElement>
 *
 * WHAT DOES THIS MEAN?
 * HTMLAttributes<HTMLDivElement> includes ALL native div props:
 * onClick, onMouseEnter, style, id, role, aria-label, etc.
 *
 * By extending it, our GlassCard accepts every prop a normal <div> does,
 * PLUS our custom props (variant, glow).
 *
 * This pattern is called "prop spreading" — it makes our component
 * a drop-in replacement for <div> with extra features.
 */
export interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Visual variant of the card.
   *
   * - "default": Standard glassmorphism (most common)
   * - "elevated": Slightly brighter, more prominent glass effect
   * - "outlined": Stronger border, less blur (for secondary content)
   */
  variant?: 'default' | 'elevated' | 'outlined'

  /**
   * Whether to show a subtle glow effect.
   * Adds a colored box-shadow that looks like light emission.
   */
  glow?: boolean
}

/**
 * THE GLASS CARD COMPONENT
 *
 * forwardRef<HTMLDivElement, GlassCardProps> means:
 * - The ref points to an HTMLDivElement
 * - The component accepts GlassCardProps
 *
 * The function receives (props, ref) — ref is the forwarded ref.
 */
export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, variant = 'default', glow = false, children, ...props }, ref) => {
    /**
     * BUILD THE CLASS STRING
     *
     * We combine multiple class sources:
     * 1. Base styles (always applied)
     * 2. Variant styles (depends on which variant)
     * 3. Glow styles (optional)
     * 4. User's className (can override anything above)
     */

    /* Base styles — shared across all variants */
    const baseStyles = [
      'relative',                    /* For positioning child elements */
      'rounded-[var(--radius-md)]',  /* Use our theme radius token */
      'transition-all',              /* Animate all property changes */
      'duration-300',                /* 300ms transition speed */
      'ease-in-out',                 /* Smooth acceleration curve */
    ].join(' ')

    /**
     * VARIANT STYLES
     * ──────────────
     * Each variant has different visual properties.
     * We use a plain object as a "lookup map" — cleaner than if/else chain.
     */
    const variantStyles = {
      default: [
        'bg-white/[0.03]',          /* White at 3% opacity */
        'backdrop-blur-xl',          /* Strong blur (24px) */
        'border',                    /* 1px border */
        'border-white/[0.06]',       /* White border at 6% opacity */
        'hover:bg-white/[0.06]',     /* Brighter on hover */
        'hover:border-white/[0.12]', /* Stronger border on hover */
      ].join(' '),

      elevated: [
        'bg-white/[0.05]',          /* Slightly more visible than default */
        'backdrop-blur-2xl',         /* Extra strong blur (40px) */
        'border',
        'border-white/[0.08]',
        'hover:bg-white/[0.08]',
        'hover:border-white/[0.15]',
        'shadow-lg',                 /* Standard shadow for depth */
        'shadow-black/20',           /* Black shadow at 20% */
      ].join(' '),

      outlined: [
        'bg-transparent',           /* No background fill */
        'border-2',                  /* Thicker border */
        'border-[var(--color-border)]', /* Use theme border color */
        'hover:border-[var(--color-border-hover)]',
        'hover:bg-white/[0.02]',     /* Tiny hint of fill on hover */
      ].join(' '),
    }

    /* Glow effect — adds colored shadow */
    const glowStyles = glow
      ? 'shadow-[0_0_15px_rgba(139,92,246,0.15),0_0_30px_rgba(139,92,246,0.05)]'
      : ''

    return (
      <div
        ref={ref}
        className={[baseStyles, variantStyles[variant], glowStyles, className]
          .filter(Boolean)  /* Remove empty strings */
          .join(' ')}
        {...props}
      >
        {children}
      </div>
    )
  }
)

/**
 * displayName helps with debugging.
 * Without it, React DevTools would show "ForwardRef" instead of "GlassCard".
 */
GlassCard.displayName = 'GlassCard'

/* ─────────────────────────────────────────────────────────────────
   GLASS CARD HEADER
   ─────────────────────────────────────────────────────────────────
   The sub-component for card titles/headers.

   COMPOUND COMPONENT PATTERN:
   Instead of passing title as a prop (<GlassCard title="Hello">),
   we use composition (<GlassCard><GlassCardHeader>Hello</GlassCardHeader>).

   Why? More flexible! You can put anything in the header:
   - Icons + text
   - Badges
   - Action buttons
   - Whatever you need!
*/
export interface GlassCardHeaderProps extends HTMLAttributes<HTMLDivElement> { }

export const GlassCardHeader = forwardRef<HTMLDivElement, GlassCardHeaderProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={[
        'px-6 py-4',                  /* Padding: 24px horizontal, 16px vertical */
        'border-b',                    /* Bottom border separating header from content */
        'border-white/[0.06]',         /* Subtle border */
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  )
)

GlassCardHeader.displayName = 'GlassCardHeader'

/* ─────────────────────────────────────────────────────────────────
   GLASS CARD CONTENT
   ─────────────────────────────────────────────────────────────────
   The main content area of the card.
   Just adds consistent padding.
*/
export interface GlassCardContentProps extends HTMLAttributes<HTMLDivElement> { }

export const GlassCardContent = forwardRef<HTMLDivElement, GlassCardContentProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={['px-6 py-4', className].filter(Boolean).join(' ')}
      {...props}
    >
      {children}
    </div>
  )
)

GlassCardContent.displayName = 'GlassCardContent'
