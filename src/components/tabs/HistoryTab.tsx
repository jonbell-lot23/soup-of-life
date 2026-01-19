'use client'

import type { SimEvent } from '@/simulation/types'
import { EVENT_ICONS } from '@/simulation/predictions'

interface HistoryTabProps {
  events: SimEvent[]
  populationHistory: number[]
  currentTick: number
}

const severityColors: Record<string, string> = {
  info: 'text-gray-500',
  notable: 'text-blue-600',
  major: 'text-amber-600',
  critical: 'text-red-600',
}

export function HistoryTab({ events, populationHistory, currentTick }: HistoryTabProps) {
  return (
    <div className="space-y-4">
      {/* Population chart */}
      <div>
        <h4 className="text-sm font-medium mb-2">Population History</h4>
        <div className="h-20 bg-gray-50 rounded-lg flex items-end gap-px p-2">
          {populationHistory.length > 0 ? (
            populationHistory.slice(-50).map((val, i) => {
              const maxPop = Math.max(...populationHistory, 1)
              return (
                <div
                  key={i}
                  className="flex-1 bg-emerald-400 rounded-t transition-all hover:bg-emerald-500"
                  style={{ height: `${(val / maxPop) * 100}%` }}
                  title={`Pop: ${val}`}
                />
              )
            })
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
              No history yet
            </div>
          )}
        </div>
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>-{Math.min(populationHistory.length, 50)} ticks</span>
          <span>Now</span>
        </div>
      </div>

      {/* Events */}
      <div>
        <h4 className="text-sm font-medium mb-2">Recent Events</h4>
        {events.length === 0 ? (
          <div className="text-center py-4 text-gray-400 text-sm">
            No events yet
          </div>
        ) : (
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {events.map((event) => (
              <div
                key={event.id}
                className="flex gap-3 py-1.5 border-b border-gray-100 last:border-0"
              >
                <span className="font-mono text-gray-400 text-xs w-10">
                  {event.tick}
                </span>
                <span>{EVENT_ICONS[event.type] || '•'}</span>
                <span className={`text-sm ${severityColors[event.severity]}`}>
                  {event.description}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
