'use client'

import type { Niche, Season, NicheState } from '@/simulation/types'

interface NicheStat {
  niche: Niche
  population: number
  capacity: number
  density: number
  food: number
  pathogenLevel: number
}

interface WorldTabProps {
  nicheStats: NicheStat[]
  season: Season
  seasonTick: number
  ticksPerSeason: number
}

const nicheColors: Record<Niche, { bg: string; border: string }> = {
  Cold: { bg: 'bg-blue-50', border: 'border-blue-200' },
  Plains: { bg: 'bg-amber-50', border: 'border-amber-200' },
  Marsh: { bg: 'bg-emerald-50', border: 'border-emerald-200' },
  Rocky: { bg: 'bg-stone-100', border: 'border-stone-300' },
}

const seasonInfo: Record<Season, { emoji: string; description: string }> = {
  spring: { emoji: '🌱', description: 'Food regenerates faster, pathogens weaker' },
  summer: { emoji: '☀️', description: 'Abundant food, but higher metabolism' },
  autumn: { emoji: '🍂', description: 'Food declining, preparing for winter' },
  winter: { emoji: '❄️', description: 'Scarce food, high metabolism, cold stress' },
}

export function WorldTab({ nicheStats, season, seasonTick, ticksPerSeason }: WorldTabProps) {
  const seasonProgress = (seasonTick / ticksPerSeason) * 100

  return (
    <div className="space-y-4">
      {/* Season */}
      <div className="stat-card">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl">{seasonInfo[season].emoji}</span>
          <div>
            <div className="font-semibold capitalize">{season}</div>
            <div className="text-sm text-gray-500">{seasonInfo[season].description}</div>
          </div>
        </div>
        <div className="text-xs text-gray-400 mb-1">Season progress</div>
        <div className="h-2 bg-gray-100 rounded-full">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all"
            style={{ width: `${seasonProgress}%` }}
          />
        </div>
        <div className="text-xs text-gray-400 mt-1 text-right">
          {ticksPerSeason - seasonTick} ticks until next season
        </div>
      </div>

      {/* Niches */}
      <div className="grid grid-cols-2 gap-3">
        {nicheStats.map((niche) => (
          <div
            key={niche.niche}
            className={`rounded-lg border p-3 ${nicheColors[niche.niche].bg} ${nicheColors[niche.niche].border}`}
          >
            <div className="font-semibold mb-2">{niche.niche}</div>

            {/* Population */}
            <div className="flex justify-between text-sm mb-1">
              <span>Population</span>
              <span className="font-mono">
                {niche.population}/{niche.capacity}
              </span>
            </div>
            <div className="h-2 bg-white/50 rounded-full mb-3">
              <div
                className={`h-full rounded-full transition-all ${
                  niche.density > 0.8
                    ? 'bg-red-400'
                    : niche.density > 0.5
                    ? 'bg-amber-400'
                    : 'bg-emerald-400'
                }`}
                style={{ width: `${niche.density * 100}%` }}
              />
            </div>

            {/* Food */}
            <div className="flex justify-between text-sm mb-1">
              <span>Food</span>
              <span className="font-mono">{niche.food.toFixed(0)}%</span>
            </div>
            <div className="h-2 bg-white/50 rounded-full mb-3">
              <div
                className="h-full bg-green-500 rounded-full transition-all"
                style={{ width: `${niche.food}%` }}
              />
            </div>

            {/* Pathogens */}
            <div className="flex justify-between text-sm mb-1">
              <span>Pathogens</span>
              <span className="font-mono">{niche.pathogenLevel.toFixed(0)}%</span>
            </div>
            <div className="h-2 bg-white/50 rounded-full">
              <div
                className={`h-full rounded-full transition-all ${
                  niche.pathogenLevel > 50
                    ? 'bg-red-500'
                    : niche.pathogenLevel > 20
                    ? 'bg-amber-400'
                    : 'bg-gray-300'
                }`}
                style={{ width: `${niche.pathogenLevel}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
