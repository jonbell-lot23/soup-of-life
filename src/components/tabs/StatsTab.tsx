'use client'

import type { SimulationStats, TickStats } from '@/simulation/types'

interface StatsTabProps {
  stats: SimulationStats
  currentTick: number
}

export function StatsTab({ stats, currentTick }: StatsTabProps) {
  // Calculate averages from recent history
  const recent = stats.history.slice(-20)
  const avgBirths = recent.length > 0
    ? recent.reduce((sum, h) => sum + h.births, 0) / recent.length
    : 0
  const avgDeaths = recent.length > 0
    ? recent.reduce((sum, h) => sum + h.deaths, 0) / recent.length
    : 0
  const avgMutations = recent.length > 0
    ? recent.reduce((sum, h) => sum + h.mutations, 0) / recent.length
    : 0

  const netGrowth = avgBirths - avgDeaths

  return (
    <div className="space-y-4">
      {/* Records */}
      <div>
        <h4 className="text-sm font-medium mb-2">Records</h4>
        <div className="grid grid-cols-2 gap-2">
          <div className="stat-card">
            <div className="stat-label">Max Population</div>
            <div className="stat-value text-lg">{stats.records.maxPopulation}</div>
            <div className="text-xs text-gray-400">
              at tick {stats.records.maxPopulationTick}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Oldest Organism</div>
            <div className="stat-value text-lg">{stats.records.oldestOrganism}</div>
            <div className="text-xs text-gray-400">ticks alive</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Largest Size</div>
            <div className="stat-value text-lg">
              {stats.records.largestOrganism.toFixed(1)}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Mutations</div>
            <div className="stat-value text-lg">{stats.records.totalMutations}</div>
          </div>
        </div>
      </div>

      {/* Averages */}
      <div>
        <h4 className="text-sm font-medium mb-2">Averages (last 20 ticks)</h4>
        <div className="grid grid-cols-4 gap-2">
          <div className="stat-card text-center">
            <div className="stat-label">Births/tick</div>
            <div className="text-lg font-semibold text-emerald-600">
              {avgBirths.toFixed(1)}
            </div>
          </div>
          <div className="stat-card text-center">
            <div className="stat-label">Deaths/tick</div>
            <div className="text-lg font-semibold text-red-500">
              {avgDeaths.toFixed(1)}
            </div>
          </div>
          <div className="stat-card text-center">
            <div className="stat-label">Net Growth</div>
            <div
              className={`text-lg font-semibold ${
                netGrowth > 0
                  ? 'text-emerald-600'
                  : netGrowth < 0
                  ? 'text-red-500'
                  : 'text-gray-400'
              }`}
            >
              {netGrowth > 0 ? '+' : ''}{netGrowth.toFixed(1)}
            </div>
          </div>
          <div className="stat-card text-center">
            <div className="stat-label">Mutations/tick</div>
            <div className="text-lg font-semibold text-purple-600">
              {avgMutations.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      {/* Simulation info */}
      <div className="stat-card">
        <h4 className="text-sm font-medium mb-2">Simulation</h4>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-500">Total Ticks</span>
            <span className="font-mono">{currentTick}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">History Length</span>
            <span className="font-mono">{stats.history.length}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Lineages Tracked</span>
            <span className="font-mono">{stats.lineagePopulations.size}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Extinctions</span>
            <span className="font-mono">{stats.records.totalExtinctions}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
