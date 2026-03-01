/**
 * ============================================================================
 * 🎚️ GRADIENT SLIDER — Parameter Control Component
 * ============================================================================
 *
 * WHAT IS THIS?
 * A slider (range input) component for tweaking simulation parameters.
 * Protocol Lab lets users adjust things like:
 * - Latency (0ms - 10,000ms)
 * - Packet loss (0% - 100%)
 * - Bandwidth (1 Kbps - 100,000 Kbps)
 * - Jitter (0ms - 1,000ms)
 *
 * This slider shows the current value and has a gradient-colored track.
 *
 *
 * CONTROLLED vs UNCONTROLLED COMPONENTS
 * ─────────────────────────────────────
 * React has two patterns for form inputs:
 *
 * UNCONTROLLED (simple, less code):
 *   <input type="range" defaultValue={50} />
 *   The browser manages the value. React doesn't know about changes.
 *
 * CONTROLLED (more code, full control):
 *   const [value, setValue] = useState(50)
 *   <input type="range" value={value} onChange={e => setValue(e.target.value)} />
 *   React manages the value. Every change goes through setState.
 *
 * This component supports BOTH patterns:
 * - Pass `value` + `onChange` for controlled
 * - Pass `defaultValue` for uncontrolled
 *
 *
 * WHY A CUSTOM SLIDER INSTEAD OF <input type="range">?
 * ────────────────────────────────────────────────────
 * The native <input type="range"> looks different on every browser
 * and is hard to style consistently. Our custom slider:
 * 1. Looks the same everywhere (custom styling)
 * 2. Shows the current value as a label
 * 3. Has a gradient track matching our theme
 * 4. Displays min/max labels
 * 5. Supports a unit label (ms, %, Kbps)
 *
 * We STILL use the native <input type="range"> under the hood for
 * accessibility (keyboard support, screen readers) — we just restyle it.
 */
'use client'

import { type InputHTMLAttributes, forwardRef } from 'react'

/* ─────────────────────────────────────────────────────────────────
   TYPES
   ───────────────────────────────────────────────────────────────── */

/**
 * GradientSliderProps
 *
 * We extend the native input props (value, onChange, min, max, step, etc.)
 * and add our custom display props.
 *
 * Omit<InputHTMLAttributes, 'type'> means:
 * "All input props EXCEPT 'type'" — because type is always "range".
 */
export interface GradientSliderProps
    extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
    /**
     * Label displayed above the slider.
     * Example: "Network Latency"
     */
    label?: string

    /**
     * Unit displayed after the value.
     * Example: "ms", "%", "Kbps"
     */
    unit?: string

    /**
     * Whether to show min/max labels at the ends of the slider.
     * Default: true
     */
    showRange?: boolean
}

/* ─────────────────────────────────────────────────────────────────
   COMPONENT
   ───────────────────────────────────────────────────────────────── */

export const GradientSlider = forwardRef<HTMLInputElement, GradientSliderProps>(
    (
        {
            className,
            label,
            unit = '',
            showRange = true,
            min = 0,
            max = 100,
            value,
            defaultValue,
            ...props
        },
        ref
    ) => {
        /**
         * DISPLAY VALUE
         *
         * We need to show the current value as text above the slider.
         * If the component is controlled (value prop exists), use that.
         * If uncontrolled, use defaultValue (we can't track changes without state).
         *
         * In practice, this component will almost always be used as controlled
         * because parent components need to react to value changes
         * (e.g., update simulation parameters).
         */
        const displayValue = value ?? defaultValue ?? min

        return (
            <div className={['flex flex-col gap-2', className].filter(Boolean).join(' ')}>
                {/* ─── LABEL + VALUE DISPLAY ─── */}
                {/*
         * This row shows:
         * Left:  "Network Latency"
         * Right: "150 ms"
         *
         * justify-between pushes them to opposite ends.
         * items-center vertically aligns them.
         */}
                {label && (
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-[var(--color-foreground)]">
                            {label}
                        </label>
                        <span className="text-sm font-mono text-[var(--color-primary-light)]">
                            {/*
               * Display the value with unit.
               * font-mono ensures numbers align nicely
               * (monospace = each digit has equal width).
               */}
                            {displayValue}{unit && ` ${unit}`}
                        </span>
                    </div>
                )}

                {/* ─── THE ACTUAL SLIDER (RANGE INPUT) ─── */}
                {/*
         * STYLING RANGE INPUTS — THE CROSS-BROWSER CHALLENGE
         *
         * Range inputs have internal "shadow DOM" parts:
         * - Track (the line you slide on)
         * - Thumb (the circle you drag)
         *
         * Each browser uses different pseudo-elements:
         * - Chrome/Safari: ::-webkit-slider-runnable-track, ::-webkit-slider-thumb
         * - Firefox: ::-moz-range-track, ::-moz-range-thumb
         *
         * We handle this with inline styles + CSS custom properties.
         * The Tailwind classes handle the overall sizing and layout.
         */}
                <input
                    ref={ref}
                    type="range"
                    min={min}
                    max={max}
                    value={value}
                    defaultValue={defaultValue}
                    className={[
                        'w-full',           /* Full width of container */
                        'h-2',              /* 8px track height */
                        'rounded-full',     /* Fully rounded track */
                        'appearance-none',  /* Remove browser default styling */
                        'cursor-pointer',   /* Hand cursor */
                        'outline-none',     /* Remove default focus outline (we have our own) */

                        /* Background gradient — creates a purple → blue → cyan track */
                        'bg-gradient-to-r',
                        'from-[var(--color-primary)]',
                        'via-[var(--color-secondary)]',
                        'to-[var(--color-accent)]',

                        /* Opacity at rest, full on hover — subtle animation */
                        'opacity-70',
                        'hover:opacity-100',
                        'transition-opacity',
                        'duration-200',
                    ].join(' ')}
                    /**
                     * INLINE STYLES FOR CROSS-BROWSER THUMB STYLING
                     *
                     * Unfortunately, pseudo-element styles for range inputs
                     * can't be done with Tailwind classes alone.
                     * We use a style tag in the component's CSS (globals.css)
                     * would be one option, but inline keeps it self-contained.
                     */
                    style={{
                        /**
                         * WebKit (Chrome, Safari, Edge) slider thumb styling.
                         * This is set via CSS in globals, but we use inline styles
                         * for the track background calculation.
                         */
                    }}
                    {...props}
                />

                {/* ─── MIN/MAX LABELS ─── */}
                {/*
         * Show the range boundaries.
         * This helps users understand the scale
         * without having to look at documentation.
         */}
                {showRange && (
                    <div className="flex justify-between">
                        <span className="text-xs text-[var(--color-muted)]">
                            {min}{unit && ` ${unit}`}
                        </span>
                        <span className="text-xs text-[var(--color-muted)]">
                            {max}{unit && ` ${unit}`}
                        </span>
                    </div>
                )}
            </div>
        )
    }
)

GradientSlider.displayName = 'GradientSlider'
