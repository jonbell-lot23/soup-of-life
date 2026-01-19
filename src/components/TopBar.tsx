'use client'

import type { Season } from '@/simulation/types'

const seasonEmoji: Record<Season, string> = {
  spring: '🌱',
  summer: '☀️',
  autumn: '🍂',
  winter: '❄️',
}

interface TopBarProps {
  tick: number
  population: number
  lineageCount: number
  season: Season
  running: boolean
  speed: number
  onToggle: () => void
  onSpeedChange: (speed: number) => void
  onReset: () => void
}

export function TopBar({
  tick,
  population,
  lineageCount,
  season,
  running,
  speed,
  onToggle,
  onSpeedChange,
  onReset,
}: TopBarProps) {
  return (
    <div className="panel px-4 py-2 flex items-center gap-4 text-sm">
      <div className="font-semibold">Soup of Life</div>
      <div className="h-4 w-px bg-gray-200" />

      <div className="font-mono">Tick {tick}</div>
      <div className="h-4 w-px bg-gray-200" />

      <div>
        Pop: <span className="font-semibold">{population}</span>
      </div>
      <div>
        Lineages: <span className="font-semibold">{lineageCount}</span>
      </div>
      <div>
        {seasonEmoji[season]} {season}
      </div>

      <div className="flex-1" />

      {/* Speed control */}
      <div className="flex items-center gap-2">
        <span className="text-gray-500 text-xs">Speed:</span>
        <select
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          className="text-xs px-2 py-1 rounded border border-gray-200 bg-white"
        >
          <option value={1000}>0.5x</option>
          <option value={500}>1x</option>
          <option value={250}>2x</option>
          <option value={100}>5x</option>
          <option value={50}>10x</option>
        </select>
      </div>

      {/* Play/Pause */}
      <button
        onClick={onToggle}
        className={`px-3 py-1 rounded transition font-medium ${
          running
            ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
            : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
        }`}
      >
        {running ? '⏸ Pause' : '▶ Play'}
      </button>

      {/* Reset */}
      <button
        onClick={onReset}
        className="px-3 py-1 bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition"
      >
        ↺ Reset
      </button>
    </div>
  )
}
