'use client'

import { useEffect } from 'react'
import { RotateCcw, RefreshCcw } from 'lucide-react'

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-gray-950 via-gray-900 to-black text-gray-100">
      {/* Meteor trail accent */}
      <div className="absolute top-0 left-1/2 h-px w-3/4 -translate-x-1/2 bg-gradient-to-r from-transparent via-indigo-400/30 to-transparent blur-sm" />

      {/* Title */}
      <h1 className="text-4xl font-bold tracking-tight mb-4">
        ☄️ A Meteor Just Hit Your Notes
      </h1>

      {/* Description */}
      <p className="text-gray-400 max-w-md text-center leading-relaxed">
        Looks like an unexpected cosmic glitch disrupted your orbit.
        <br /> Don’t worry — your ideas are safe in our atmosphere.
      </p>

      {/* Solution */}
      <div className="mt-8 flex items-center gap-3">
        <button
          onClick={() => window.location.reload()}
          className="flex items-center gap-2 rounded-xl bg-indigo-600/90 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-900/30 hover:bg-indigo-500 transition-all duration-200"
        >
          <RefreshCcw className="w-4 h-4" />
          Reload Page
        </button>

        <span className="text-sm text-gray-500">or press</span>

        <kbd className="rounded-md border border-gray-700 bg-gray-800/70 px-2 py-1 text-xs text-gray-300">
          Ctrl / ⌘ + R
        </kbd>
      </div>

      {/* Decorative meteor */}
      <div className="absolute -bottom-8 right-12 w-24 h-24 bg-indigo-400/20 rounded-full blur-3xl animate-pulse" />
    </div>
  )
}
