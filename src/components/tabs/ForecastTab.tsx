'use client'

import type { Prediction } from '@/simulation/types'
import { URGENCY_COLORS, URGENCY_DOT, EVENT_ICONS } from '@/simulation/predictions'

interface ForecastTabProps {
  predictions: Prediction[]
  currentTick: number
}

export function ForecastTab({ predictions, currentTick }: ForecastTabProps) {
  if (predictions.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        <div className="text-4xl mb-3">🔮</div>
        <div>No predictions yet - simulation needs more data</div>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {predictions.map((prediction) => {
        const ticksAway = prediction.estimatedTick - currentTick
        const eta = ticksAway <= 0 ? 'Now!' : `~${ticksAway} ticks`

        return (
          <div
            key={prediction.id}
            className={`rounded-lg border p-3 ${URGENCY_COLORS[prediction.urgency]}`}
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">{EVENT_ICONS[prediction.type]}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${URGENCY_DOT[prediction.urgency]}`} />
                  <span className="font-medium">{prediction.description}</span>
                </div>
                <div className="text-sm opacity-75">{prediction.detail}</div>
              </div>
              <div className="text-right text-sm">
                <div className="font-mono">{eta}</div>
                <div className="text-xs opacity-60">
                  {Math.round(prediction.probability * 100)}%
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
