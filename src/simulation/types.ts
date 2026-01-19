// === CORE TYPES ===

export type Niche = 'Cold' | 'Plains' | 'Marsh' | 'Rocky'
export type Season = 'spring' | 'summer' | 'autumn' | 'winter'
export type TraitCategory = 'offense' | 'defense' | 'niche' | 'signaling' | 'metabolism'

export interface Trait {
  id: string
  name: string
  category: TraitCategory
  offenseBonus: number      // 0-1
  defenseBonus: number      // 0-1
  nicheAffinity: Partial<Record<Niche, number>>  // -1 to 1
  metabolismMod: number     // multiplier (1 = normal)
  reproductionMod: number   // multiplier
  mutationChance: number    // 0-1
  description: string
}

export interface Organism {
  id: string
  lineageId: string
  traitIds: string[]
  energy: number            // 0-100
  age: number
  size: number              // 0.5-5.0
  niche: Niche
}

export interface Lineage {
  id: string
  foundedTick: number
  ancestorId: string | null
  originNiche: Niche
  coreTraitIds: string[]
  color: string
  name: string              // Generated name
}

// === WORLD STATE ===

export interface NicheState {
  niche: Niche
  capacity: number
  food: number              // 0-100
  pathogenLevel: number     // 0-100
  temperature: number       // -1 to 1 (cold to hot)
}

export interface WorldState {
  tick: number
  season: Season
  seasonTick: number
  ticksPerSeason: number
  niches: Record<Niche, NicheState>
}

// === EVENTS ===

export type EventType =
  | 'birth' | 'death' | 'mutation' | 'extinction'
  | 'lineage_founded' | 'milestone'
  | 'season_change' | 'pathogen_outbreak' | 'food_bloom'
  | 'dominance_shift' | 'niche_pressure'

export type EventSeverity = 'info' | 'notable' | 'major' | 'critical'

export interface SimEvent {
  id: string
  tick: number
  type: EventType
  severity: EventSeverity
  description: string
  entityId?: string
}

// === PREDICTIONS ===

export type PredictionUrgency = 'background' | 'watch' | 'imminent' | 'critical'

export interface Prediction {
  id: string
  type: EventType
  urgency: PredictionUrgency
  probability: number       // 0-1
  estimatedTick: number
  description: string
  detail: string
  watchEntityId?: string
}

// === STATISTICS ===

export interface TickStats {
  population: number
  lineageCount: number
  births: number
  deaths: number
  mutations: number
}

export interface SimulationStats {
  history: TickStats[]      // Last N ticks
  lineagePopulations: Map<string, number[]>
  records: {
    maxPopulation: number
    maxPopulationTick: number
    oldestOrganism: number
    largestOrganism: number
    totalExtinctions: number
    totalMutations: number
  }
}

// === FULL STATE ===

export interface SimulationState {
  world: WorldState
  organisms: Map<string, Organism>
  lineages: Map<string, Lineage>
  traits: Map<string, Trait>
  events: SimEvent[]
  predictions: Prediction[]
  stats: SimulationStats
  running: boolean
  speed: number             // ms per tick
}

// === COMPUTED HELPERS ===

export interface LineageStats {
  id: string
  name: string
  color: string
  niche: Niche
  population: number
  percentage: number
  growth: number            // % change over last N ticks
  avgSize: number
  avgEnergy: number
  traitIds: string[]
}

export interface NicheStats {
  niche: Niche
  population: number
  capacity: number
  density: number           // population / capacity
  food: number
  pathogenLevel: number
  dominantLineage: string | null
}
