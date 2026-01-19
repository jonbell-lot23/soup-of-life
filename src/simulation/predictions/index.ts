import type { SimulationState, Prediction, Niche, EventType, PredictionUrgency } from '../types'

function generateId(): string {
  return Math.random().toString(16).slice(2, 10)
}

function getLineagePopulation(state: SimulationState, lineageId: string): number {
  return Array.from(state.organisms.values())
    .filter(o => o.lineageId === lineageId).length
}

function getLineageTrend(state: SimulationState, lineageId: string, ticks: number = 10): number {
  const history = state.stats.lineagePopulations.get(lineageId) || []
  if (history.length < ticks) return 0

  const recent = history.slice(-Math.floor(ticks / 2))
  const older = history.slice(-ticks, -Math.floor(ticks / 2))

  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length
  const olderAvg = older.reduce((a, b) => a + b, 0) / older.length

  return recentAvg - olderAvg
}

function getPopulationTrend(state: SimulationState, ticks: number = 10): number {
  const history = state.stats.history
  if (history.length < ticks) return 0

  const recent = history.slice(-Math.floor(ticks / 2)).map(h => h.population)
  const older = history.slice(-ticks, -Math.floor(ticks / 2)).map(h => h.population)

  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length
  const olderAvg = older.reduce((a, b) => a + b, 0) / older.length

  return recentAvg - olderAvg
}

interface PredictionRule {
  id: string
  check: (state: SimulationState) => Prediction | null
}

const PREDICTION_RULES: PredictionRule[] = [
  // EXTINCTION RISK
  {
    id: 'extinction_risk',
    check: (state) => {
      for (const [id, lineage] of state.lineages) {
        const pop = getLineagePopulation(state, id)
        const trend = getLineageTrend(state, id, 10)

        if (pop > 0 && pop < 8 && trend < 0) {
          const ticksToZero = Math.abs(pop / Math.min(trend, -0.1))
          const urgency: PredictionUrgency = pop <= 3 ? 'critical' : 'imminent'

          return {
            id: `extinction-${id}`,
            type: 'extinction',
            urgency,
            probability: pop <= 3 ? 0.85 : 0.6,
            estimatedTick: state.world.tick + Math.floor(ticksToZero),
            description: `${lineage.name} may go extinct`,
            detail: `Population: ${pop}, declining at ${trend.toFixed(1)}/tick`,
            watchEntityId: id,
          }
        }
      }
      return null
    },
  },

  // DOMINANCE SHIFT
  {
    id: 'dominance_shift',
    check: (state) => {
      const lineagePops = new Map<string, number>()
      for (const org of state.organisms.values()) {
        lineagePops.set(org.lineageId, (lineagePops.get(org.lineageId) || 0) + 1)
      }

      const sorted = Array.from(lineagePops.entries()).sort((a, b) => b[1] - a[1])
      if (sorted.length < 2) return null

      const [leaderId, leaderPop] = sorted[0]
      const [secondId, secondPop] = sorted[1]

      const leaderLineage = state.lineages.get(leaderId)
      const secondLineage = state.lineages.get(secondId)
      if (!leaderLineage || !secondLineage) return null

      const leaderTrend = getLineageTrend(state, leaderId, 20)
      const secondTrend = getLineageTrend(state, secondId, 20)

      if (secondTrend > 0 && leaderTrend < secondTrend) {
        const gap = leaderPop - secondPop
        const closingRate = secondTrend - leaderTrend

        if (closingRate > 0 && gap / closingRate < 100) {
          const ticksToOvertake = Math.floor(gap / closingRate)

          return {
            id: `dominance-${secondId}`,
            type: 'dominance_shift',
            urgency: ticksToOvertake < 30 ? 'imminent' : 'watch',
            probability: 0.65,
            estimatedTick: state.world.tick + ticksToOvertake,
            description: `${secondLineage.name} challenging ${leaderLineage.name}`,
            detail: `Gap: ${gap}, closing at ${closingRate.toFixed(1)}/tick`,
            watchEntityId: secondId,
          }
        }
      }
      return null
    },
  },

  // SEASON CHANGE
  {
    id: 'season_change',
    check: (state) => {
      const ticksLeft = state.world.ticksPerSeason - state.world.seasonTick
      if (ticksLeft > 100) return null

      const nextSeasons: Record<string, string> = {
        spring: 'summer',
        summer: 'autumn',
        autumn: 'winter',
        winter: 'spring',
      }
      const nextSeason = nextSeasons[state.world.season]

      const urgency: PredictionUrgency = ticksLeft < 30 ? 'imminent' : 'watch'

      return {
        id: 'season-change',
        type: 'season_change',
        urgency,
        probability: 1.0,
        estimatedTick: state.world.tick + ticksLeft,
        description: `${nextSeason} approaching`,
        detail: `${ticksLeft} ticks until season change`,
      }
    },
  },

  // PATHOGEN OUTBREAK
  {
    id: 'pathogen_risk',
    check: (state) => {
      for (const [niche, nicheState] of Object.entries(state.world.niches)) {
        const population = Array.from(state.organisms.values())
          .filter(o => o.niche === niche).length
        const density = population / nicheState.capacity

        if (density > 0.6 && nicheState.pathogenLevel < 40) {
          const risk = density * 0.5

          return {
            id: `pathogen-${niche}`,
            type: 'pathogen_outbreak',
            urgency: density > 0.8 ? 'watch' : 'background',
            probability: risk,
            estimatedTick: state.world.tick + Math.floor(50 * (1 - density)),
            description: `Pathogen risk in ${niche}`,
            detail: `Density: ${(density * 100).toFixed(0)}% - crowding increases disease`,
            watchEntityId: niche,
          }
        }
      }
      return null
    },
  },

  // FOOD CRISIS
  {
    id: 'food_crisis',
    check: (state) => {
      for (const [niche, nicheState] of Object.entries(state.world.niches)) {
        if (nicheState.food < 30) {
          const population = Array.from(state.organisms.values())
            .filter(o => o.niche === niche).length

          if (population > 10) {
            return {
              id: `food-crisis-${niche}`,
              type: 'niche_pressure',
              urgency: nicheState.food < 15 ? 'critical' : 'imminent',
              probability: 0.8,
              estimatedTick: state.world.tick + 20,
              description: `Food shortage in ${niche}`,
              detail: `Food: ${nicheState.food.toFixed(0)}%, ${population} organisms competing`,
              watchEntityId: niche,
            }
          }
        }
      }
      return null
    },
  },

  // POPULATION BOOM
  {
    id: 'population_boom',
    check: (state) => {
      const trend = getPopulationTrend(state, 20)
      const population = state.organisms.size
      const totalCapacity = Object.values(state.world.niches)
        .reduce((sum, n) => sum + n.capacity, 0)

      if (trend > 2 && population < totalCapacity * 0.7) {
        const ticksToCapacity = (totalCapacity * 0.9 - population) / trend

        return {
          id: 'population-boom',
          type: 'milestone',
          urgency: 'watch',
          probability: 0.7,
          estimatedTick: state.world.tick + Math.floor(ticksToCapacity),
          description: `Population boom underway`,
          detail: `Growing at ${trend.toFixed(1)}/tick, may hit capacity`,
        }
      }
      return null
    },
  },

  // POPULATION CRASH
  {
    id: 'population_crash',
    check: (state) => {
      const trend = getPopulationTrend(state, 20)
      const population = state.organisms.size

      if (trend < -3 && population > 20) {
        return {
          id: 'population-crash',
          type: 'niche_pressure',
          urgency: trend < -5 ? 'critical' : 'imminent',
          probability: 0.75,
          estimatedTick: state.world.tick + Math.floor(Math.abs(population / trend)),
          description: `Population declining rapidly`,
          detail: `Losing ${Math.abs(trend).toFixed(1)} organisms/tick`,
        }
      }
      return null
    },
  },

  // MUTATION BREWING
  {
    id: 'mutation_likely',
    check: (state) => {
      const recentMutations = state.stats.history
        .slice(-20)
        .reduce((sum, h) => sum + h.mutations, 0)

      if (recentMutations === 0 && state.organisms.size > 30) {
        // No mutations recently but lots of reproduction = due for one
        const recentBirths = state.stats.history
          .slice(-10)
          .reduce((sum, h) => sum + h.births, 0)

        if (recentBirths > 20) {
          return {
            id: 'mutation-due',
            type: 'mutation',
            urgency: 'background',
            probability: 0.5,
            estimatedTick: state.world.tick + 30,
            description: `Mutation likely soon`,
            detail: `${recentBirths} births recently, evolution overdue`,
          }
        }
      }
      return null
    },
  },
]

export function generatePredictions(state: SimulationState): Prediction[] {
  const predictions: Prediction[] = []

  for (const rule of PREDICTION_RULES) {
    const prediction = rule.check(state)
    if (prediction) {
      predictions.push(prediction)
    }
  }

  // Sort by urgency then by estimated tick
  const urgencyOrder: Record<PredictionUrgency, number> = {
    critical: 0,
    imminent: 1,
    watch: 2,
    background: 3,
  }

  return predictions.sort((a, b) => {
    const urgencyDiff = urgencyOrder[a.urgency] - urgencyOrder[b.urgency]
    if (urgencyDiff !== 0) return urgencyDiff
    return a.estimatedTick - b.estimatedTick
  })
}

// Urgency colors for UI
export const URGENCY_COLORS: Record<PredictionUrgency, string> = {
  critical: 'bg-red-100 text-red-700 border-red-300',
  imminent: 'bg-amber-100 text-amber-700 border-amber-300',
  watch: 'bg-blue-100 text-blue-700 border-blue-300',
  background: 'bg-gray-100 text-gray-600 border-gray-200',
}

export const URGENCY_DOT: Record<PredictionUrgency, string> = {
  critical: 'bg-red-500',
  imminent: 'bg-amber-500',
  watch: 'bg-blue-500',
  background: 'bg-gray-400',
}

export const EVENT_ICONS: Record<EventType, string> = {
  birth: '🐣',
  death: '💀',
  mutation: '🧬',
  extinction: '☠️',
  lineage_founded: '🌱',
  milestone: '🏆',
  season_change: '🌡️',
  pathogen_outbreak: '🦠',
  food_bloom: '🌿',
  dominance_shift: '👑',
  niche_pressure: '⚠️',
}
