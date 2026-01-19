'use client'

import type { Niche } from '@/simulation/types'

const nicheColors: Record<Niche, string> = {
  Cold: 'bg-blue-100 text-blue-700',
  Plains: 'bg-amber-100 text-amber-700',
  Marsh: 'bg-emerald-100 text-emerald-700',
  Rocky: 'bg-stone-200 text-stone-700',
}

interface LineageStat {
  id: string
  name: string
  color: string
  niche: Niche
  population: number
  percentage: number
  growth: number
  avgSize: number
}

interface LineagesTabProps {
  lineageStats: LineageStat[]
}

export function LineagesTab({ lineageStats }: LineagesTabProps) {
  if (lineageStats.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        No lineages yet
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Dominance bar */}
      <div>
        <h4 className="text-sm font-medium mb-2">Dominance</h4>
        <div className="h-6 rounded-lg overflow-hidden flex">
          {lineageStats.map((l) => (
            <div
              key={l.id}
              style={{ width: `${l.percentage}%`, backgroundColor: l.color }}
              title={`${l.name} - ${l.percentage.toFixed(1)}%`}
              className="transition-all duration-300"
            />
          ))}
        </div>
        <div className="flex flex-wrap gap-3 mt-2 text-xs">
          {lineageStats.slice(0, 6).map((l) => (
            <span key={l.id} className="flex items-center gap-1">
              <span
                className="w-2 h-2 rounded"
                style={{ backgroundColor: l.color }}
              />
              {l.name}
            </span>
          ))}
        </div>
      </div>

      {/* Lineage table */}
      <div className="space-y-2">
        {lineageStats.map((lineage, i) => (
          <div
            key={lineage.id}
            className="stat-card flex items-center gap-3"
          >
            <div className="text-gray-400 font-mono text-sm w-6">
              #{i + 1}
            </div>
            <div
              className="w-3 h-3 rounded"
              style={{ backgroundColor: lineage.color }}
            />
            <div className="font-medium flex-1">{lineage.name}</div>
            <div className={`px-2 py-0.5 rounded text-xs ${nicheColors[lineage.niche]}`}>
              {lineage.niche}
            </div>
            <div className="text-right w-20">
              <div className="font-semibold">
                {lineage.population}
                <span className="text-gray-400 font-normal text-sm ml-1">
                  ({lineage.percentage.toFixed(1)}%)
                </span>
              </div>
              <div
                className={`text-xs ${
                  lineage.growth > 0
                    ? 'text-emerald-600'
                    : lineage.growth < 0
                    ? 'text-red-500'
                    : 'text-gray-400'
                }`}
              >
                {lineage.growth > 0 ? '+' : ''}
                {lineage.growth.toFixed(1)}%
              </div>
            </div>
            <div className="text-sm text-gray-500 w-16 text-right">
              Sz: {lineage.avgSize.toFixed(1)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
