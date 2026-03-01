/**
 * ============================================================================
 * 💬 CHAT PANEL — Floating AI Assistant Shell
 * ============================================================================
 *
 * WHAT IS THIS?
 * A floating chat panel for the AI assistant (Gemini integration).
 * This is the UI SHELL only — the actual AI integration comes in Phase 6.
 *
 * Right now, it provides:
 * - A floating button to open/close the chat
 * - An expandable chat window
 * - Message history display (user + assistant messages)
 * - Input field for typing messages
 * - Minimize/maximize controls
 *
 *
 * ZUSTAND — LIGHTWEIGHT STATE MANAGEMENT
 * ──────────────────────────────────────
 * We use the component's local state (useState) here because the chat
 * panel state is only needed by this component.
 *
 * WHEN TO USE LOCAL STATE (useState) vs GLOBAL STATE (Zustand):
 *
 * useState: Component-specific state that no other component needs.
 *   Example: isOpen, inputValue, isMinimized
 *
 * Zustand: State shared across multiple components.
 *   Example: sidebar open/closed, current module, theme preference
 *
 *
 * COMPONENT STRUCTURE
 * ───────────────────
 * The chat panel has two visual states:
 *
 * 1. CLOSED: Only a floating button visible (bottom-right corner)
 *    [💬]  ← Click to open
 *
 * 2. OPEN: Full chat window with header, messages, input
 *    ┌──────────────────────────┐
 *    │ Protocol Lab AI   ─  ✕  │  ← Header with minimize/close
 *    ├──────────────────────────┤
 *    │ 🤖 How can I help you   │
 *    │    learn about TCP?      │
 *    │                          │
 *    │ 👤 What is a SYN packet? │
 *    │                          │
 *    │ 🤖 A SYN packet is...   │
 *    ├──────────────────────────┤
 *    │ [Type a message...] [↑]  │  ← Input field
 *    └──────────────────────────┘
 *
 * 3. MINIMIZED: Just the header bar (collapsed)
 *    ┌──────────────────────────┐
 *    │ Protocol Lab AI   □  ✕  │  ← Click □ to expand
 *    └──────────────────────────┘
 *
 *
 * FRAMER MOTION AnimatePresence
 * ─────────────────────────────
 * AnimatePresence enables exit animations.
 *
 * Without AnimatePresence:
 *   Panel open → Panel instantly disappears ← jarring!
 *
 * With AnimatePresence:
 *   Panel open → Panel slides down + fades out ← smooth!
 *
 * It works by:
 * 1. Detecting when a child component is removed from the DOM
 * 2. Keeping it mounted temporarily
 * 3. Playing the "exit" animation
 * 4. THEN unmounting the component
 */
'use client'

import { forwardRef, useState, type HTMLAttributes, type FormEvent } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageSquare, Minus, X, Send } from 'lucide-react'

/* ─────────────────────────────────────────────────────────────────
   TYPES
   ───────────────────────────────────────────────────────────────── */

/**
 * A chat message structure.
 *
 * This is simplified for the UI shell.
 * Phase 6 will integrate with the Vercel AI SDK which has its own
 * message format, and we'll adapt then.
 */
export interface ChatMessage {
    id: string
    role: 'user' | 'assistant'
    content: string
}

export interface ChatPanelProps extends HTMLAttributes<HTMLDivElement> {
    /**
     * Messages to display in the chat.
     * Passed from outside so parent components can control the state.
     */
    messages?: ChatMessage[]

    /**
     * Callback when user sends a message.
     * The parent handles the actual AI request.
     */
    onSendMessage?: (message: string) => void

    /**
     * Whether the AI is currently generating a response.
     * Shows a typing indicator when true.
     */
    isLoading?: boolean
}

/* ─────────────────────────────────────────────────────────────────
   LUCIDE ICONS — WHAT AND WHY
   ─────────────────────────────────────────────────────────────────

   Lucide is an icon library with 1000+ consistent, clean icons.

   WHY LUCIDE?
   - It's the icon library used by shadcn/ui (consistent ecosystem)
   - Tree-shakable (only icons you import are in the bundle)
   - Customizable with size, color, strokeWidth props
   - TypeScript support

   We import specific icons:
   - MessageSquare: Chat bubble icon (for the floating button)
   - Minus: Minimize icon (-)
   - X: Close icon (×)
   - Send: Send message icon (paper plane)
*/

/* ─────────────────────────────────────────────────────────────────
   COMPONENT
   ───────────────────────────────────────────────────────────────── */

export const ChatPanel = forwardRef<HTMLDivElement, ChatPanelProps>(
    ({ messages = [], onSendMessage, isLoading = false, className, ...props }, ref) => {
        /**
         * LOCAL STATE
         *
         * These states are private to this component.
         * No other component needs to know if the chat is open or minimized.
         *
         * useState<type>(initialValue):
         * - Returns [currentValue, setterFunction]
         * - Re-renders the component when value changes
         */
        const [isOpen, setIsOpen] = useState(false)           // Chat window visible?
        const [isMinimized, setIsMinimized] = useState(false)  // Chat window collapsed?
        const [inputValue, setInputValue] = useState('')       // Current input text

        /**
         * HANDLE SEND MESSAGE
         *
         * Called when user presses Enter or clicks the Send button.
         *
         * FormEvent: The event type for form submissions.
         * preventDefault(): Stops the form from reloading the page.
         * (Default browser behavior for forms is to navigate — we don't want that!)
         */
        const handleSubmit = (e: FormEvent) => {
            e.preventDefault()                          // Don't reload the page!
            const trimmed = inputValue.trim()           // Remove whitespace
            if (!trimmed) return                        // Don't send empty messages
            onSendMessage?.(trimmed)                    // Call parent's callback
            setInputValue('')                           // Clear the input
        }

        return (
            <div
                ref={ref}
                className={[
                    'fixed',           /* Fixed positioning — stays in place during scroll */
                    'bottom-6',        /* 24px from bottom edge */
                    'right-6',         /* 24px from right edge */
                    'z-50',            /* High z-index — above most content */
                    className,
                ]
                    .filter(Boolean)
                    .join(' ')}
                {...props}
            >
                <AnimatePresence>
                    {isOpen ? (
                        /* ─── CHAT WINDOW ─── */
                        <motion.div
                            /**
                             * CHAT WINDOW ANIMATION
                             *
                             * initial: Where the window starts (below + invisible)
                             * animate: Where it ends (at position + fully visible)
                             * exit: Where it goes when closing (below + invisible)
                             *
                             * The y values create a slide-up on open, slide-down on close.
                             * scale starts at 95% and grows to 100% for a subtle "grow" effect.
                             */
                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 20, scale: 0.95 }}
                            transition={{ duration: 0.2, ease: 'easeOut' }}
                            className={[
                                'w-[380px]',                             /* Fixed width */
                                'rounded-[var(--radius-lg)]',            /* Rounded corners */
                                'overflow-hidden',                       /* Clip child content */
                                'bg-[var(--color-surface)]',             /* Dark surface */
                                'border border-white/[0.06]',            /* Subtle border */
                                'shadow-2xl shadow-black/50',            /* Strong shadow for depth */
                                'flex flex-col',                         /* Vertical layout */
                            ].join(' ')}
                        >
                            {/* ─── HEADER BAR ─── */}
                            <div className="flex items-center justify-between px-4 py-3 bg-white/[0.03] border-b border-white/[0.06]">
                                <div className="flex items-center gap-2">
                                    {/* Gradient circle — brand indicator */}
                                    <div className="w-2 h-2 rounded-full bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)]" />
                                    <span className="text-sm font-medium text-[var(--color-foreground)]">
                                        Protocol Lab AI
                                    </span>
                                </div>

                                <div className="flex items-center gap-1">
                                    {/* Minimize button */}
                                    <button
                                        type="button"
                                        onClick={() => setIsMinimized(!isMinimized)}
                                        className="p-1.5 rounded-md text-[var(--color-muted)] hover:text-[var(--color-foreground)] hover:bg-white/[0.05] transition-colors"
                                        aria-label={isMinimized ? 'Expand chat' : 'Minimize chat'}
                                    >
                                        <Minus size={14} />
                                    </button>

                                    {/* Close button */}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsOpen(false)
                                            setIsMinimized(false)  // Reset minimize state on close
                                        }}
                                        className="p-1.5 rounded-md text-[var(--color-muted)] hover:text-[var(--color-error)] hover:bg-[var(--color-error)]/10 transition-colors"
                                        aria-label="Close chat"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            </div>

                            {/* ─── MESSAGE AREA (collapsible) ─── */}
                            {/*
               * AnimatePresence wraps the message area so it can
               * animate in/out when minimized/expanded.
               */}
                            <AnimatePresence>
                                {!isMinimized && (
                                    <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: 'auto' }}
                                        exit={{ height: 0 }}
                                        transition={{ duration: 0.2 }}
                                        className="overflow-hidden"
                                    >
                                        {/* Messages container */}
                                        <div className="h-[300px] overflow-y-auto p-4 flex flex-col gap-3">
                                            {messages.length === 0 ? (
                                                /* ─── EMPTY STATE ─── */
                                                /*
                                                 * Shown when there are no messages yet.
                                                 * Provides context about what the AI can do.
                                                 */
                                                <div className="flex-1 flex items-center justify-center text-center">
                                                    <div>
                                                        <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gradient-to-r from-[var(--color-primary)]/20 to-[var(--color-accent)]/20 flex items-center justify-center">
                                                            <MessageSquare size={20} className="text-[var(--color-primary-light)]" />
                                                        </div>
                                                        <p className="text-sm font-medium text-[var(--color-foreground)] mb-1">
                                                            Protocol Lab AI
                                                        </p>
                                                        <p className="text-xs text-[var(--color-muted)]">
                                                            Ask me anything about network protocols!
                                                        </p>
                                                    </div>
                                                </div>
                                            ) : (
                                                /* ─── MESSAGE LIST ─── */
                                                messages.map((msg) => (
                                                    <div
                                                        key={msg.id}
                                                        className={[
                                                            'max-w-[85%]',        /* Don't stretch full width */
                                                            'px-3 py-2',
                                                            'rounded-[var(--radius-md)]',
                                                            'text-sm',
                                                            msg.role === 'user'
                                                                ? [
                                                                    'ml-auto',                               /* Push to right */
                                                                    'bg-gradient-to-r',
                                                                    'from-[var(--color-primary)]',
                                                                    'to-[var(--color-secondary)]',
                                                                    'text-white',
                                                                ].join(' ')
                                                                : [
                                                                    'mr-auto',                               /* Push to left */
                                                                    'bg-white/[0.05]',
                                                                    'text-[var(--color-foreground)]',
                                                                ].join(' '),
                                                        ].join(' ')}
                                                    >
                                                        {msg.content}
                                                    </div>
                                                ))
                                            )}

                                            {/* ─── TYPING INDICATOR ─── */}
                                            {/*
                       * Three bouncing dots that appear when the AI is generating.
                       *
                       * Each dot has a different animation delay:
                       * - Dot 1: 0s
                       * - Dot 2: 0.2s
                       * - Dot 3: 0.4s
                       *
                       * This creates a "wave" effect, like the dots are bouncing
                       * in sequence. The animation uses CSS @keyframes (animate-bounce).
                       */}
                                            {isLoading && (
                                                <div className="mr-auto px-3 py-2 rounded-[var(--radius-md)] bg-white/[0.05]">
                                                    <div className="flex gap-1">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-muted)] animate-bounce" style={{ animationDelay: '0s' }} />
                                                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-muted)] animate-bounce" style={{ animationDelay: '0.2s' }} />
                                                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-muted)] animate-bounce" style={{ animationDelay: '0.4s' }} />
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* ─── INPUT AREA ─── */}
                                        <form
                                            onSubmit={handleSubmit}
                                            className="flex items-center gap-2 px-4 py-3 border-t border-white/[0.06]"
                                        >
                                            <input
                                                type="text"
                                                value={inputValue}
                                                onChange={(e) => setInputValue(e.target.value)}
                                                placeholder="Ask about protocols..."
                                                className={[
                                                    'flex-1',                                     /* Take remaining space */
                                                    'bg-white/[0.05]',                            /* Subtle background */
                                                    'border border-white/[0.06]',
                                                    'rounded-[var(--radius-md)]',
                                                    'px-3 py-2',
                                                    'text-sm',
                                                    'text-[var(--color-foreground)]',
                                                    'placeholder:text-[var(--color-muted)]',
                                                    'outline-none',
                                                    'focus:border-[var(--color-primary)]/50',    /* Purple border on focus */
                                                    'transition-colors',
                                                ].join(' ')}
                                            />

                                            <button
                                                type="submit"
                                                disabled={!inputValue.trim() || isLoading}
                                                className={[
                                                    'p-2',
                                                    'rounded-[var(--radius-md)]',
                                                    'bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)]',
                                                    'text-white',
                                                    'disabled:opacity-30',
                                                    'disabled:cursor-not-allowed',
                                                    'hover:brightness-110',
                                                    'transition-all',
                                                    'active:scale-95',
                                                ].join(' ')}
                                                aria-label="Send message"
                                            >
                                                <Send size={14} />
                                            </button>
                                        </form>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    ) : (
                        /* ─── FLOATING OPEN BUTTON ─── */
                        /*
                         * When the chat is closed, show a single gradient button.
                         *
                         * The button uses motion for a scale-up animation on mount
                         * and scale-down on unmount (when chat opens).
                         *
                         * The gradient background + glow makes it visually prominent
                         * but not intrusive.
                         */
                        <motion.button
                            type="button"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setIsOpen(true)}
                            className={[
                                'p-4',
                                'rounded-full',                          /* Circular button */
                                'bg-gradient-to-r',
                                'from-[var(--color-primary)]',
                                'to-[var(--color-secondary)]',
                                'text-white',
                                'shadow-lg',
                                'shadow-[var(--color-primary)]/20',
                                'hover:shadow-[var(--color-primary)]/40', /* Stronger glow on hover */
                                'hover:scale-110',                       /* Grow on hover */
                                'active:scale-95',                       /* Shrink on click */
                                'transition-all',
                                'duration-200',
                            ].join(' ')}
                            aria-label="Open AI chat"
                        >
                            <MessageSquare size={22} />
                        </motion.button>
                    )}
                </AnimatePresence>
            </div>
        )
    }
)

ChatPanel.displayName = 'ChatPanel'
