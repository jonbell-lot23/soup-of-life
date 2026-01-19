export interface SimulationConfig {
  // Timing
  defaultSpeed: number          // ms per tick
  ticksPerSeason: number

  // Population
  startingPopulation: number
  nicheCapacity: number         // per niche

  // Energy & Metabolism
  baseMetabolism: number        // energy lost per tick
  feedingGain: number           // energy from food
  reproductionCost: number      // energy to reproduce
  reproductionThreshold: number // min energy to reproduce

  // Food
  foodRegenRate: number         // per tick per niche
  maxFood: number

  // Pathogens
  pathogenThreshold: number     // density that triggers outbreaks
  pathogenDamage: number        // energy loss when infected
  pathogenDecay: number         // natural decay per tick

  // Combat
  predationChance: number       // base chance per offensive organism
  predationGain: number         // energy from successful kill

  // Mutations
  mutationRate: number          // per birth
  majorMutationChance: number   // of mutations that create new lineage

  // History
  historyLength: number         // ticks to remember
  maxEvents: number             // events to keep
}

export const DEFAULT_CONFIG: SimulationConfig = {
  // Timing
  defaultSpeed: 500,            // 2 ticks per second
  ticksPerSeason: 200,

  // Population
  startingPopulation: 20,
  nicheCapacity: 60,

  // Energy & Metabolism
  baseMetabolism: 3,
  feedingGain: 8,
  reproductionCost: 40,
  reproductionThreshold: 70,

  // Food
  foodRegenRate: 2,
  maxFood: 100,

  // Pathogens
  pathogenThreshold: 0.7,
  pathogenDamage: 15,
  pathogenDecay: 1,

  // Combat
  predationChance: 0.05,
  predationGain: 25,

  // Mutations
  mutationRate: 0.08,
  majorMutationChance: 0.15,

  // History
  historyLength: 100,
  maxEvents: 200,
}

// Season effects
export const SEASON_EFFECTS: Record<string, {
  temperatureMod: Record<string, number>
  foodMod: number
  pathogenMod: number
  metabolismMod: number
}> = {
  spring: {
    temperatureMod: { Cold: 0.2, Plains: 0.1, Marsh: 0.1, Rocky: 0 },
    foodMod: 1.3,
    pathogenMod: 0.8,
    metabolismMod: 1.0,
  },
  summer: {
    temperatureMod: { Cold: 0.5, Plains: 0.3, Marsh: 0.2, Rocky: 0.4 },
    foodMod: 1.5,
    pathogenMod: 1.2,
    metabolismMod: 1.1,
  },
  autumn: {
    temperatureMod: { Cold: 0, Plains: -0.1, Marsh: -0.1, Rocky: -0.2 },
    foodMod: 0.8,
    pathogenMod: 0.9,
    metabolismMod: 1.0,
  },
  winter: {
    temperatureMod: { Cold: -0.5, Plains: -0.3, Marsh: -0.4, Rocky: -0.3 },
    foodMod: 0.4,
    pathogenMod: 0.5,
    metabolismMod: 1.4,
  },
}

// Niche base properties
export const NICHE_DEFAULTS: Record<string, {
  baseCapacity: number
  baseFood: number
  baseTemperature: number
}> = {
  Cold: { baseCapacity: 50, baseFood: 60, baseTemperature: -0.4 },
  Plains: { baseCapacity: 70, baseFood: 80, baseTemperature: 0.2 },
  Marsh: { baseCapacity: 55, baseFood: 90, baseTemperature: 0.1 },
  Rocky: { baseCapacity: 40, baseFood: 50, baseTemperature: 0 },
}
