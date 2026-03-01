/**
 * ============================================================================
 * 🔧 cn() — CLASS NAME MERGE UTILITY
 * ============================================================================
 *
 * This tiny function is the BACKBONE of component styling in shadcn/ui.
 * Almost every component uses it. Let's understand why it exists.
 *
 *
 * THE PROBLEM: TAILWIND CLASS CONFLICTS
 * ──────────────────────────────────────
 * Imagine you have a Button component with default padding:
 *
 *   <Button className="p-4">Click</Button>
 *
 * But the Button internally already has "p-2". Now the element has BOTH:
 *
 *   <button class="p-2 p-4">Click</button>
 *
 * Which one wins? It depends on which comes LAST in the CSS file,
 * NOT which comes last in the class string. This is unpredictable!
 *
 *
 * THE SOLUTION: TWO LIBRARIES WORKING TOGETHER
 * ─────────────────────────────────────────────
 *
 * 1. clsx — Conditionally joins class names
 *    clsx("foo", false && "bar", "baz")  →  "foo baz"
 *    clsx("a", undefined, "b")           →  "a b"
 *    clsx({ active: true, hidden: false }) → "active"
 *
 * 2. tailwind-merge — Resolves Tailwind conflicts
 *    twMerge("p-2 p-4")           →  "p-4"     (last wins!)
 *    twMerge("text-red text-blue") →  "text-blue"
 *    twMerge("px-2 p-4")          →  "p-4"     (p includes px, so p wins)
 *
 * Combined: cn("p-2", someCondition && "p-4", "text-white")
 * → clsx joins them: "p-2 p-4 text-white"
 * → twMerge resolves conflicts: "p-4 text-white"
 *
 *
 * WHY NOT JUST USE ONE?
 * ─────────────────────
 * - clsx alone: Can't resolve "p-2 p-4" conflict
 * - twMerge alone: Can't handle conditional classes like { active: isActive }
 * - Together: Perfect! ✨
 *
 *
 * USAGE IN COMPONENTS:
 * ────────────────────
 * function Card({ className, ...props }) {
 *   return (
 *     <div
 *       className={cn(
 *         "rounded-lg bg-white p-4",  // Default styles
 *         className                    // User can override any of these
 *       )}
 *       {...props}
 *     />
 *   )
 * }
 *
 * <Card className="p-8" />  →  "rounded-lg bg-white p-8" (p-4 removed!)
 */

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merge class names with Tailwind conflict resolution.
 *
 * @param inputs - Any number of class values (strings, objects, arrays, falsy)
 * @returns A single string of merged, conflict-free class names
 *
 * Examples:
 *   cn("p-2", "p-4")                    → "p-4"
 *   cn("text-red", isActive && "text-blue") → "text-blue" (if isActive)
 *   cn("hover:bg-gray", className)       → user's className overrides
 */
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}
