/**
 * ============================================================================
 * 🔘 GRADIENT BUTTON — Multi-Variant Button Component
 * ============================================================================
 *
 * WHAT IS THIS?
 * A button component with gradient fills, glow effects, and multiple
 * variants (primary, secondary, ghost, danger). Used throughout Protocol Lab
 * for actions like "Start Simulation", "Connect", "Send Packet", etc.
 *
 *
 * CLASS VARIANCE AUTHORITY (CVA)
 * ──────────────────────────────
 * CVA is a tiny library that makes component variants manageable.
 *
 * THE PROBLEM:
 * Without CVA, variant logic becomes a mess of ternaries:
 *
 *   className={`
 *     ${variant === 'primary' ? 'bg-purple-500' : ''}
 *     ${variant === 'secondary' ? 'bg-blue-500' : ''}
 *     ${variant === 'ghost' ? 'bg-transparent' : ''}
 *     ${size === 'sm' ? 'px-2 py-1' : ''}
 *     ${size === 'lg' ? 'px-6 py-3' : ''}
 *   `}
 *
 * THE SOLUTION with CVA:
 *   const buttonStyles = cva("base-classes", {
 *     variants: {
 *       variant: { primary: "...", secondary: "..." },
 *       size: { sm: "...", lg: "..." }
 *     }
 *   })
 *
 *   className={buttonStyles({ variant: "primary", size: "lg" })}
 *
 * Clean, type-safe, and easy to extend!
 *
 *
 * VARIANT PATTERN
 * ───────────────
 * Variants let a single component look different based on context:
 *
 * <GradientButton variant="primary">Connect</GradientButton>    → Purple gradient
 * <GradientButton variant="secondary">Settings</GradientButton>  → Blue outline
 * <GradientButton variant="ghost">Cancel</GradientButton>        → Transparent
 * <GradientButton variant="danger">Disconnect</GradientButton>   → Red
 *
 * This is better than creating separate PrimaryButton, SecondaryButton, etc.
 * because shared logic (ripple effect, disabled state) lives in one place.
 */
'use client'

import { type ButtonHTMLAttributes, forwardRef } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

/* ─────────────────────────────────────────────────────────────────
   BUTTON VARIANTS DEFINITION (using CVA)
   ─────────────────────────────────────────────────────────────────

   cva() takes two arguments:
   1. Base classes (always applied to every variant)
   2. Config object with variants, compoundVariants, and defaultVariants
*/
const buttonVariants = cva(
  /**
   * BASE CLASSES — Applied to ALL button variants
   *
   * These define the shared behavior:
   * - Inline flex for icon + text alignment
   * - Centered content
   * - Rounded corners
   * - Smooth transitions
   * - Focus ring for keyboard accessibility
   * - Disabled styling
   */
  [
    'inline-flex',                /* Display inline, use flexbox */
    'items-center',              /* Vertically center children */
    'justify-center',            /* Horizontally center children */
    'gap-2',                     /* 8px gap between icon and text */
    'whitespace-nowrap',         /* Prevent text wrapping */
    'font-medium',               /* Medium font weight (500) */
    'rounded-[var(--radius-md)]', /* Our theme radius */
    'transition-all',            /* Animate all changes */
    'duration-200',              /* 200ms — snappy, not sluggish */
    'ease-out',                  /* Ease out — feels responsive */
    'cursor-pointer',            /* Hand cursor on hover */

    /* Focus ring — keyboard accessibility */
    'focus-visible:outline-none',
    'focus-visible:ring-2',
    'focus-visible:ring-[var(--color-primary)]',
    'focus-visible:ring-offset-2',
    'focus-visible:ring-offset-[var(--color-background)]',

    /* Disabled state — visual feedback that button is not interactive */
    'disabled:pointer-events-none',  /* Can't click */
    'disabled:opacity-50',           /* Faded out */

    /* Active state — slight scale down for "press" feedback */
    'active:scale-[0.98]',
  ].join(' '),

  {
    /**
     * VARIANTS
     * ────────
     * Each variant key (variant, size) creates a prop on the component.
     * Each variant value defines the classes for that option.
     */
    variants: {
      variant: {
        /**
         * PRIMARY — The main action button
         * Uses our purple → blue gradient.
         * Glow effect on hover for that premium feel.
         */
        primary: [
          'bg-gradient-to-r',                    /* Gradient direction: left → right */
          'from-[var(--color-primary)]',          /* Start: Purple */
          'to-[var(--color-secondary)]',          /* End: Blue */
          'text-white',                           /* White text for contrast */
          'shadow-lg',                            /* Elevation shadow */
          'shadow-[var(--color-primary)]/20',     /* Purple-tinted shadow */
          'hover:shadow-[var(--color-primary)]/40', /* Stronger glow on hover */
          'hover:brightness-110',                 /* Slightly brighter on hover */
        ].join(' '),

        /**
         * SECONDARY — Less prominent action
         * Outlined style with subtle fill.
         */
        secondary: [
          'bg-white/[0.05]',                     /* Very subtle fill */
          'border',
          'border-white/[0.1]',
          'text-[var(--color-foreground)]',
          'hover:bg-white/[0.1]',
          'hover:border-white/[0.2]',
        ].join(' '),

        /**
         * GHOST — Minimal visual weight
         * No background or border. Just text with hover effect.
         * Perfect for secondary actions or navigation.
         */
        ghost: [
          'bg-transparent',
          'text-[var(--color-muted-foreground)]',
          'hover:bg-white/[0.05]',
          'hover:text-[var(--color-foreground)]',
        ].join(' '),

        /**
         * DANGER — Destructive actions
         * Red color signals "be careful!"
         * Used for disconnect, reset, delete, etc.
         */
        danger: [
          'bg-[var(--color-error)]/10',          /* Light red background */
          'border',
          'border-[var(--color-error)]/20',
          'text-[var(--color-error)]',
          'hover:bg-[var(--color-error)]/20',
          'hover:border-[var(--color-error)]/40',
        ].join(' '),
      },

      /**
       * SIZE VARIANTS
       * ─────────────
       * Different sizes for different contexts:
       * - sm: Compact buttons (toolbars, inline actions)
       * - md: Default size (most buttons)
       * - lg: Important CTAs (hero sections, start buttons)
       */
      size: {
        sm: 'text-xs px-3 py-1.5',    /* Small: 12px text, 12px/6px padding */
        md: 'text-sm px-4 py-2',       /* Medium: 14px text, 16px/8px padding */
        lg: 'text-base px-6 py-3',     /* Large: 16px text, 24px/12px padding */
      },
    },

    /**
     * DEFAULT VARIANTS
     * ────────────────
     * If no variant or size is specified, use these defaults.
     *
     * <GradientButton>Click</GradientButton>
     * → Same as: <GradientButton variant="primary" size="md">
     */
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
)

/* ─────────────────────────────────────────────────────────────────
   BUTTON COMPONENT
   ───────────────────────────────────────────────────────────────── */

/**
 * GradientButtonProps combines:
 * 1. Native <button> props (onClick, disabled, type, etc.)
 * 2. CVA variant props (variant, size — extracted from buttonVariants)
 *
 * VariantProps<typeof buttonVariants> automatically creates:
 * { variant?: 'primary' | 'secondary' | 'ghost' | 'danger', size?: 'sm' | 'md' | 'lg' }
 *
 * We don't have to manually define these — CVA infers them! Type safety for free.
 */
export interface GradientButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
  VariantProps<typeof buttonVariants> { }

export const GradientButton = forwardRef<HTMLButtonElement, GradientButtonProps>(
  ({ className, variant, size, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        /**
         * buttonVariants({ variant, size }) generates the class string.
         * We append the user's className at the end so they can override.
         *
         * Example result:
         * "inline-flex items-center ... bg-gradient-to-r from-purple ... text-sm px-4 py-2 user-class"
         */
        className={[buttonVariants({ variant, size }), className]
          .filter(Boolean)
          .join(' ')}
        {...props}
      >
        {children}
      </button>
    )
  }
)

GradientButton.displayName = 'GradientButton'

/**
 * EXPORT THE VARIANTS FUNCTION
 *
 * Sometimes you need the button styles without the component
 * (e.g., styling a link to look like a button):
 *
 * <a className={buttonVariants({ variant: "primary" })}>Link</a>
 */
export { buttonVariants }
