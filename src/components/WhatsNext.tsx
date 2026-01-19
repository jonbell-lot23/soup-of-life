'use client'

import type { Prediction } from '@/simulation/types'
import { URGENCY_COLORS, URGENCY_DOT, EVENT_ICONS } from '@/simulation/predictions'

interface WhatsNextProps {
  predictions: Prediction[]
  currentTick: number
}

export function WhatsNext({ predictions, currentTick }: WhatsNextProps) {
  if (predictions.length === 0) {
    return (
      <div className="text-gray-400 text-center py-8">
        <div className="text-2xl mb-2">🔮</div>
        <div className="text-sm">Analyzing trends...</div>
      </div>
    )
  }

  // Top 3 predictions
  const top = predictions.slice(0, 3)

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-lg">🔮</span>
        <h3 className="font-semibold">What's Next</h3>
      </div>

      {top.map((prediction) => {
        const ticksAway = prediction.estimatedTick - currentTick
        const eta = ticksAway <= 0 ? 'Now!' : `~${ticksAway} ticks`

        return (
          <div
            key={prediction.id}
            className={`rounded-lg border p-3 ${URGENCY_COLORS[prediction.urgency]}`}
          >
            <div className="flex items-start gap-3">
              <span className="text-xl">{EVENT_ICONS[prediction.type]}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${URGENCY_DOT[prediction.urgency]}`} />
                  <span className="font-medium">{prediction.description}</span>
                </div>
                <div className="text-sm opacity-75 mt-1">{prediction.detail}</div>
                <div className="flex items-center gap-3 mt-2 text-xs">
                  <span className="font-mono">{eta}</span>
                  <span className="opacity-60">
                    {Math.round(prediction.probability * 100)}% likely
                  </span>
                </div>
              </div>
            </div>
          </div>
        )
      })}

      {predictions.length > 3 && (
        <div className="text-center text-xs text-gray-400">
          +{predictions.length - 3} more predictions in Forecast tab
        </div>
      )}
    </div>
  )
}
