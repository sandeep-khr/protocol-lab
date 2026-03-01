/**
 * ============================================================================
 * 📦 SIDEBAR STORE — Global State with Zustand
 * ============================================================================
 *
 * WHAT IS ZUSTAND?
 * ────────────────
 * Zustand (German for "state") is a tiny state management library.
 * It's the SIMPLEST way to share state between React components.
 *
 *
 * THE PROBLEM: PROP DRILLING
 * ──────────────────────────
 * Without global state, you have to pass data through every component:
 *
 *   <App>                      ← has isSidebarOpen
 *     <Layout isSidebarOpen>    ← passes it down
 *       <Sidebar isSidebarOpen> ← finally uses it
 *       <Content isSidebarOpen> ← also needs it!
 *
 * This is called "prop drilling" — it's tedious and messy.
 *
 *
 * THE SOLUTION: GLOBAL STATE
 * ──────────────────────────
 * With Zustand, any component can access the state directly:
 *
 *   // In Sidebar: (no props needed!)
 *   const isOpen = useSidebarStore(state => state.isOpen)
 *
 *   // In Content: (no props needed!)
 *   const isOpen = useSidebarStore(state => state.isOpen)
 *
 *
 * ZUSTAND vs REDUX vs CONTEXT
 * ───────────────────────────
 * Redux:
 *   - Very powerful, good for complex apps
 *   - A LOT of boilerplate (actions, reducers, dispatchers)
 *   - 40+ files for setup
 *
 * React Context:
 *   - Built into React, no extra library
 *   - Re-renders ALL consumers when ANY value changes (performance issue!)
 *   - Good for static values (theme, locale), bad for frequent updates
 *
 * Zustand:
 *   - 1 file, ~10 lines of code
 *   - Only re-renders components that use the changed value (smart!)
 *   - No providers needed (no wrapper hell)
 *   - TypeScript support out of the box
 *
 * For Protocol Lab, Zustand is perfect — we have a few pieces of
 * global state (sidebar, theme, active module) but nothing
 * complex enough to warrant Redux.
 *
 *
 * HOW ZUSTAND WORKS
 * ─────────────────
 * 1. CREATE a store with initial state + actions
 * 2. USE the store in components with a hook
 * 3. DONE! No providers, no context, no wrappers.
 *
 *   // Step 1: Create
 *   const useStore = create((set) => ({
 *     count: 0,
 *     increment: () => set((state) => ({ count: state.count + 1 })),
 *   }))
 *
 *   // Step 2: Use (in any component!)
 *   function Counter() {
 *     const count = useStore(state => state.count)
 *     const increment = useStore(state => state.increment)
 *     return <button onClick={increment}>{count}</button>
 *   }
 */

import { create } from 'zustand'

/* ─────────────────────────────────────────────────────────────────
   TYPES
   ───────────────────────────────────────────────────────────────── */

/**
 * SidebarStore defines:
 * 1. STATE — the current values
 * 2. ACTIONS — functions to change the values
 *
 * In TypeScript, we define everything in one interface.
 * State values are regular properties.
 * Actions are function properties.
 */
interface SidebarStore {
    /* ─── STATE ─── */

    /** Whether the sidebar is expanded (true) or collapsed (false) */
    isOpen: boolean

    /** The ID of the currently active module (e.g., "tcp", "websocket") */
    activeModule: string | null

    /* ─── ACTIONS ─── */

    /** Toggle sidebar open/closed */
    toggle: () => void

    /** Explicitly open the sidebar */
    open: () => void

    /** Explicitly close the sidebar */
    close: () => void

    /** Set the active module by ID */
    setActiveModule: (moduleId: string | null) => void
}

/* ─────────────────────────────────────────────────────────────────
   STORE
   ───────────────────────────────────────────────────────────────── */

/**
 * CREATE THE STORE
 *
 * create<SidebarStore>() takes a function that receives `set`.
 *
 * `set` is how you update the state:
 *
 * Simple update:
 *   set({ isOpen: true })  ← Merges with existing state
 *
 * Based on previous state:
 *   set((state) => ({ isOpen: !state.isOpen }))  ← Toggle pattern
 *
 * UNDER THE HOOD:
 * Zustand uses JavaScript Proxy or subscription pattern.
 * When you call set(), it:
 * 1. Updates the internal state
 * 2. Notifies ONLY components that use the changed values
 * 3. Those components re-render
 *
 * Components using other values (not changed) do NOT re-render.
 * This is much more efficient than React Context!
 */
export const useSidebarStore = create<SidebarStore>((set) => ({
    /* Initial state */
    isOpen: true,                /* Sidebar starts expanded on desktop */
    activeModule: null,           /* No module selected initially */

    /* Actions */
    toggle: () => set((state) => ({ isOpen: !state.isOpen })),
    open: () => set({ isOpen: true }),
    close: () => set({ isOpen: false }),
    setActiveModule: (moduleId) => set({ activeModule: moduleId }),
}))
