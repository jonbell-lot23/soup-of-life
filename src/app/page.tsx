'use client'

import { TabPanel } from '@/components/TabPanel'
import { TopBar } from '@/components/TopBar'
import { ForecastTab } from '@/components/tabs/ForecastTab'
import { LineagesTab } from '@/components/tabs/LineagesTab'
import { OrganismsTab } from '@/components/tabs/OrganismsTab'
import { WorldTab } from '@/components/tabs/WorldTab'
import { HistoryTab } from '@/components/tabs/HistoryTab'
import { StatsTab } from '@/components/tabs/StatsTab'
import { useSimulation } from '@/hooks/useSimulation'

// Left panel tabs
const mainTabs = [
  { id: 'forecast', label: 'Forecast' },
  { id: 'lineages', label: 'Lineages' },
  { id: 'organisms', label: 'Organisms' },
  { id: 'world', label: 'World' },
  { id: 'history', label: 'History' },
  { id: 'stats', label: 'Stats' },
]

export default function Home() {
  const {
    state,
    predictions,
    tick,
    population,
    lineageCount,
    season,
    running,
    speed,
    toggle,
    setSpeed,
    reset,
    lineageStats,
    nicheStats,
    traitDistribution,
    populationHistory,
    recentEvents,
  } = useSimulation()

  return (
    <div className="h-screen flex flex-col p-3 gap-3 bg-gray-50">
      {/* Top Bar */}
      <TopBar
        tick={tick}
        population={population}
        lineageCount={lineageCount}
        season={season}
        running={running}
        speed={speed}
        onToggle={toggle}
        onSpeedChange={setSpeed}
        onReset={reset}
      />

      {/* Main Content - 50/50 split */}
      <div className="flex-1 flex gap-3 min-h-0">
        {/* Left: Tabs */}
        <div className="flex-1 panel overflow-hidden">
          <TabPanel tabs={mainTabs} defaultTab="forecast">
            {{
              forecast: <ForecastTab predictions={predictions} currentTick={tick} />,
              lineages: <LineagesTab lineageStats={lineageStats} />,
              organisms: <OrganismsTab traitDistribution={traitDistribution} population={population} />,
              world: (
                <WorldTab
                  nicheStats={nicheStats}
                  season={season}
                  seasonTick={state.world.seasonTick}
                  ticksPerSeason={state.world.ticksPerSeason}
                />
              ),
              history: (
                <HistoryTab
                  events={recentEvents}
                  populationHistory={populationHistory}
                  currentTick={tick}
                />
              ),
              stats: <StatsTab stats={state.stats} currentTick={tick} />,
            }}
          </TabPanel>
        </div>

        {/* Right: Dashboard */}
        <div className="flex-1 panel p-4 flex flex-col gap-4 overflow-auto">


          {/* Lineage Dominance - compact */}
          {lineageStats.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-1">Dominance</h4>
              <div className="h-4 rounded overflow-hidden flex">
                {lineageStats.map((l) => (
                  <div
                    key={l.id}
                    style={{ width: `${l.percentage}%`, backgroundColor: l.color }}
                    title={`${l.name} - ${l.percentage.toFixed(1)}%`}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-2 mt-1 text-xs text-gray-500">
                {lineageStats.slice(0, 5).map((l) => (
                  <span key={l.id} className="flex items-center gap-1">
                    <span
                      className="w-2 h-2 rounded"
                      style={{ backgroundColor: l.color }}
                    />
                    {l.name.slice(0, 10)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-2">
            <div className="stat-card text-center py-2">
              <div className="text-2xl font-bold">{population}</div>
              <div className="stat-label">Population</div>
            </div>
            {(() => {
              const recent = state.stats.history.slice(-5)
              const births = recent.reduce((sum, h) => sum + h.births, 0)
              const deaths = recent.reduce((sum, h) => sum + h.deaths, 0)

              return (
                <>
                  <div className="stat-card text-center py-2">
                    <div className="text-lg font-semibold text-emerald-600">+{births}</div>
                    <div className="stat-label">Births</div>
                  </div>
                  <div className="stat-card text-center py-2">
                    <div className="text-lg font-semibold text-red-500">-{deaths}</div>
                    <div className="stat-label">Deaths</div>
                  </div>
                </>
              )
            })()}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="stat-card text-center py-2">
              <div className="text-lg font-semibold text-purple-600">{state.stats.records.totalMutations}</div>
              <div className="stat-label">Mutations</div>
            </div>
            <div className="stat-card text-center py-2">
              <div className="text-lg font-semibold text-gray-500">{state.stats.records.totalExtinctions}</div>
              <div className="stat-label">Extinctions</div>
            </div>
          </div>

          {/* Recent Events - compact */}
          <div className="flex-1 min-h-0">
            <h4 className="text-sm font-medium mb-2">Recent Events</h4>
            {recentEvents.length === 0 ? (
              <div className="text-gray-400 text-sm">
                {running ? 'Waiting...' : 'Press Play'}
              </div>
            ) : (
              <div className="space-y-1 overflow-y-auto text-sm">
                {recentEvents.slice(0, 6).map((e) => (
                  <div key={e.id} className="flex gap-2 items-start">
                    <span className="font-mono text-gray-400 text-xs w-8">{e.tick}</span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${
                        e.severity === 'critical'
                          ? 'bg-red-500'
                          : e.severity === 'major'
                          ? 'bg-amber-500'
                          : e.severity === 'notable'
                          ? 'bg-blue-500'
                          : 'bg-gray-300'
                      }`}
                    />
                    <span className="text-gray-600 leading-tight">{e.description}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
