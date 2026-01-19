'use client'

import type { Trait } from '@/simulation/types'

interface TraitStat {
  traitId: string
  trait: Trait
  count: number
  percentage: number
}

interface OrganismsTabProps {
  traitDistribution: TraitStat[]
  population: number
}

const categoryColors: Record<string, string> = {
  offense: 'bg-red-100 text-red-700',
  defense: 'bg-blue-100 text-blue-700',
  niche: 'bg-emerald-100 text-emerald-700',
  signaling: 'bg-purple-100 text-purple-700',
  metabolism: 'bg-amber-100 text-amber-700',
}

export function OrganismsTab({ traitDistribution, population }: OrganismsTabProps) {
  if (traitDistribution.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        No organisms yet
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Population summary */}
      <div className="stat-card">
        <div className="flex justify-between items-center">
          <div>
            <div className="stat-label">Total Population</div>
            <div className="stat-value">{population}</div>
          </div>
          <div className="text-right">
            <div className="stat-label">Unique Traits</div>
            <div className="stat-value text-lg">{traitDistribution.length}</div>
          </div>
        </div>
      </div>

      {/* Trait distribution */}
      <div>
        <h4 className="text-sm font-medium mb-3">Trait Distribution</h4>
        <div className="space-y-2">
          {traitDistribution.slice(0, 10).map((stat) => (
            <div key={stat.traitId} className="flex items-center gap-3">
              <div className="w-24 font-medium text-sm">{stat.trait.name}</div>
              <div className={`px-2 py-0.5 rounded text-xs ${categoryColors[stat.trait.category]}`}>
                {stat.trait.category}
              </div>
              <div className="flex-1">
                <div className="h-2 bg-gray-100 rounded-full">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all"
                    style={{ width: `${Math.min(stat.percentage * 2, 100)}%` }}
                  />
                </div>
              </div>
              <div className="text-sm text-gray-500 w-16 text-right">
                {stat.percentage.toFixed(1)}%
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Category breakdown */}
      <div>
        <h4 className="text-sm font-medium mb-3">By Category</h4>
        <div className="grid grid-cols-5 gap-2">
          {['offense', 'defense', 'niche', 'signaling', 'metabolism'].map((cat) => {
            const categoryTraits = traitDistribution.filter(
              (t) => t.trait.category === cat
            )
            const total = categoryTraits.reduce((sum, t) => sum + t.percentage, 0)

            return (
              <div
                key={cat}
                className={`rounded p-2 text-center ${categoryColors[cat]}`}
              >
                <div className="text-xs capitalize">{cat}</div>
                <div className="font-semibold">{total.toFixed(0)}%</div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
