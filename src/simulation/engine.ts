import type {
  SimulationState,
  Organism,
  Lineage,
  Niche,
  Season,
  SimEvent,
  TickStats,
  SimulationStats,
  WorldState,
  NicheState,
} from './types'
import { SimulationConfig, DEFAULT_CONFIG, NICHE_DEFAULTS } from './config'
import { TRAIT_CATALOG, getStartingTraits } from './traits'
import {
  processSeason,
  processFood,
  processMetabolism,
  processFeeding,
  processReproduction,
  processPredation,
  processPathogens,
  processDeaths,
  checkMilestones,
} from './mechanics'

function generateId(): string {
  return Math.random().toString(16).slice(2, 10)
}

// Distinct colors - no repeating greens
const LINEAGE_COLORS = [
  '#3b82f6', // blue
  '#ef4444', // red
  '#f59e0b', // amber
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#f97316', // orange
  '#14b8a6', // teal
  '#6366f1', // indigo
  '#a855f7', // violet
]

const PREFIXES = ['Ur', 'Neo', 'Proto', 'Meta', 'Para', 'Hyper', 'Quasi', 'Pseudo']
const ROOTS = ['morph', 'vita', 'zoon', 'phyte', 'pod', 'derm', 'cyte', 'plasm']
const SUFFIXES = ['idae', 'ata', 'oidea', 'iformes', 'aria', 'ella', 'ina', 'us']

function generateLineageName(): string {
  const prefix = PREFIXES[Math.floor(Math.random() * PREFIXES.length)]
  const root = ROOTS[Math.floor(Math.random() * ROOTS.length)]
  const suffix = SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)]
  return prefix + root + suffix
}

export class SimulationEngine {
  private state: SimulationState
  private config: SimulationConfig
  private intervalId: ReturnType<typeof setInterval> | null = null
  private subscribers: Set<(state: SimulationState) => void> = new Set()

  constructor(config: Partial<SimulationConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
    this.state = this.createInitialState()
  }

  private createInitialState(): SimulationState {
    const niches: Niche[] = ['Cold', 'Plains', 'Marsh', 'Rocky']

    // Create world state
    const nicheStates: Record<Niche, NicheState> = {} as Record<Niche, NicheState>
    for (const niche of niches) {
      const defaults = NICHE_DEFAULTS[niche]
      nicheStates[niche] = {
        niche,
        capacity: defaults.baseCapacity,
        food: defaults.baseFood,
        pathogenLevel: 0,
        temperature: defaults.baseTemperature,
      }
    }

    const world: WorldState = {
      tick: 0,
      season: 'spring',
      seasonTick: 0,
      ticksPerSeason: this.config.ticksPerSeason,
      niches: nicheStates,
    }

    // Create trait map
    const traits = new Map(TRAIT_CATALOG.map(t => [t.id, t]))

    // Create initial lineages and organisms
    const lineages = new Map<string, Lineage>()
    const organisms = new Map<string, Organism>()

    // Create one starting lineage per niche
    for (let i = 0; i < niches.length; i++) {
      const niche = niches[i]
      const lineage: Lineage = {
        id: generateId(),
        foundedTick: 0,
        ancestorId: null,
        originNiche: niche,
        coreTraitIds: getStartingTraits(2).map(t => t.id),
        color: LINEAGE_COLORS[i],
        name: generateLineageName(),
      }
      lineages.set(lineage.id, lineage)

      // Create starting organisms
      const orgCount = Math.floor(this.config.startingPopulation / niches.length)
      for (let j = 0; j < orgCount; j++) {
        const org: Organism = {
          id: generateId(),
          lineageId: lineage.id,
          traitIds: [...lineage.coreTraitIds],
          energy: 60 + Math.random() * 30,
          age: Math.floor(Math.random() * 50),
          size: 1.5 + Math.random() * 1.5,
          niche,
        }
        organisms.set(org.id, org)
      }
    }

    const stats: SimulationStats = {
      history: [],
      lineagePopulations: new Map(),
      records: {
        maxPopulation: organisms.size,
        maxPopulationTick: 0,
        oldestOrganism: 0,
        largestOrganism: 0,
        totalExtinctions: 0,
        totalMutations: 0,
      },
    }

    return {
      world,
      organisms,
      lineages,
      traits,
      events: [],
      predictions: [],
      stats,
      running: false,
      speed: this.config.defaultSpeed,
    }
  }

  tick(): SimulationState {
    const state = this.state
    state.world.tick++

    const allEvents: SimEvent[] = []
    let tickBirths = 0
    let tickDeaths = 0
    let tickMutations = 0

    // Process all mechanics
    allEvents.push(...processSeason(state, this.config))
    allEvents.push(...processFood(state, this.config))
    allEvents.push(...processMetabolism(state, this.config))
    allEvents.push(...processFeeding(state, this.config))

    const reproResult = processReproduction(state, this.config)
    allEvents.push(...reproResult.events)
    tickBirths = reproResult.births
    tickMutations = reproResult.mutations

    allEvents.push(...processPredation(state, this.config))
    allEvents.push(...processPathogens(state, this.config))

    const deathResult = processDeaths(state)
    allEvents.push(...deathResult.events)
    tickDeaths = deathResult.deaths

    allEvents.push(...checkMilestones(state))

    // Add events to history
    state.events.push(...allEvents)
    if (state.events.length > this.config.maxEvents) {
      state.events = state.events.slice(-this.config.maxEvents)
    }

    // Update stats
    this.updateStats(tickBirths, tickDeaths, tickMutations)

    // Update predictions (imported from predictions module)
    // We'll add this after creating the predictions module

    // Notify subscribers
    this.notifySubscribers()

    return state
  }

  private updateStats(births: number, deaths: number, mutations: number): void {
    const state = this.state
    const population = state.organisms.size

    // Record tick stats
    const tickStats: TickStats = {
      population,
      lineageCount: state.lineages.size,
      births,
      deaths,
      mutations,
    }
    state.stats.history.push(tickStats)
    if (state.stats.history.length > this.config.historyLength) {
      state.stats.history.shift()
    }

    // Update lineage populations
    const lineagePops = new Map<string, number>()
    for (const org of state.organisms.values()) {
      lineagePops.set(org.lineageId, (lineagePops.get(org.lineageId) || 0) + 1)
    }
    for (const [lineageId, pop] of lineagePops) {
      const history = state.stats.lineagePopulations.get(lineageId) || []
      history.push(pop)
      if (history.length > this.config.historyLength) {
        history.shift()
      }
      state.stats.lineagePopulations.set(lineageId, history)
    }

    // Update records
    if (population > state.stats.records.maxPopulation) {
      state.stats.records.maxPopulation = population
      state.stats.records.maxPopulationTick = state.world.tick
    }

    state.stats.records.totalMutations += mutations

    for (const org of state.organisms.values()) {
      if (org.age > state.stats.records.oldestOrganism) {
        state.stats.records.oldestOrganism = org.age
      }
      if (org.size > state.stats.records.largestOrganism) {
        state.stats.records.largestOrganism = org.size
      }
    }
  }

  start(): void {
    if (this.state.running) return
    this.state.running = true

    this.intervalId = setInterval(() => {
      this.tick()
    }, this.state.speed)

    this.notifySubscribers()
  }

  pause(): void {
    if (!this.state.running) return
    this.state.running = false

    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }

    this.notifySubscribers()
  }

  setSpeed(speed: number): void {
    this.state.speed = speed
    if (this.state.running) {
      this.pause()
      this.start()
    }
  }

  getState(): SimulationState {
    return this.state
  }

  subscribe(callback: (state: SimulationState) => void): () => void {
    this.subscribers.add(callback)
    return () => this.subscribers.delete(callback)
  }

  private notifySubscribers(): void {
    for (const callback of this.subscribers) {
      callback(this.state)
    }
  }

  // Computed getters for common queries
  getLineageStats() {
    const stats: Array<{
      id: string
      name: string
      color: string
      niche: Niche
      population: number
      percentage: number
      growth: number
      avgSize: number
    }> = []

    const totalPop = this.state.organisms.size

    for (const [lineageId, lineage] of this.state.lineages) {
      const organisms = Array.from(this.state.organisms.values())
        .filter(o => o.lineageId === lineageId)

      if (organisms.length === 0) continue

      const population = organisms.length
      const avgSize = organisms.reduce((sum, o) => sum + o.size, 0) / population

      // Calculate growth from history
      const history = this.state.stats.lineagePopulations.get(lineageId) || []
      let growth = 0
      if (history.length >= 10) {
        const recent = history.slice(-5).reduce((a, b) => a + b, 0) / 5
        const older = history.slice(-10, -5).reduce((a, b) => a + b, 0) / 5
        growth = older > 0 ? ((recent - older) / older) * 100 : 0
      }

      stats.push({
        id: lineageId,
        name: lineage.name,
        color: lineage.color,
        niche: lineage.originNiche,
        population,
        percentage: (population / totalPop) * 100,
        growth,
        avgSize,
      })
    }

    return stats.sort((a, b) => b.population - a.population)
  }

  getNicheStats() {
    const stats: Array<{
      niche: Niche
      population: number
      capacity: number
      density: number
      food: number
      pathogenLevel: number
    }> = []

    for (const [niche, nicheState] of Object.entries(this.state.world.niches) as [Niche, NicheState][]) {
      const population = Array.from(this.state.organisms.values())
        .filter(o => o.niche === niche).length

      stats.push({
        niche,
        population,
        capacity: nicheState.capacity,
        density: population / nicheState.capacity,
        food: nicheState.food,
        pathogenLevel: nicheState.pathogenLevel,
      })
    }

    return stats
  }

  getTraitDistribution() {
    const counts = new Map<string, number>()

    for (const org of this.state.organisms.values()) {
      for (const traitId of org.traitIds) {
        counts.set(traitId, (counts.get(traitId) || 0) + 1)
      }
    }

    const total = this.state.organisms.size
    return Array.from(counts.entries())
      .map(([traitId, count]) => ({
        traitId,
        trait: this.state.traits.get(traitId)!,
        count,
        percentage: (count / total) * 100,
      }))
      .sort((a, b) => b.count - a.count)
  }

  getPopulationHistory(): number[] {
    return this.state.stats.history.map(h => h.population)
  }

  getRecentEvents(count: number = 10): SimEvent[] {
    return this.state.events.slice(-count).reverse()
  }
}

// Singleton instance
let engineInstance: SimulationEngine | null = null

export function getEngine(): SimulationEngine {
  if (!engineInstance) {
    engineInstance = new SimulationEngine()
  }
  return engineInstance
}

export function resetEngine(): SimulationEngine {
  if (engineInstance) {
    engineInstance.pause()
  }
  engineInstance = new SimulationEngine()
  return engineInstance
}
