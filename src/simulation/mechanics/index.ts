import type { SimulationState, Organism, Niche, Season, SimEvent, Lineage } from '../types'
import type { SimulationConfig } from '../config'
import { SEASON_EFFECTS } from '../config'
import { calculateTraitStats, getRandomTrait, TRAIT_CATALOG } from '../traits'

// === HELPERS ===

function generateId(): string {
  return Math.random().toString(16).slice(2, 10)
}

function getNextSeason(current: Season): Season {
  const order: Season[] = ['spring', 'summer', 'autumn', 'winter']
  const idx = order.indexOf(current)
  return order[(idx + 1) % 4]
}

function getOrganismsInNiche(state: SimulationState, niche: Niche): Organism[] {
  return Array.from(state.organisms.values()).filter(o => o.niche === niche)
}

function createEvent(
  tick: number,
  type: SimEvent['type'],
  severity: SimEvent['severity'],
  description: string,
  entityId?: string
): SimEvent {
  return { id: generateId(), tick, type, severity, description, entityId }
}

// Lineage names
const PREFIXES = ['Ur', 'Neo', 'Proto', 'Meta', 'Para', 'Hyper', 'Quasi', 'Pseudo']
const ROOTS = ['morph', 'vita', 'zoon', 'phyte', 'pod', 'derm', 'cyte', 'plasm']
const SUFFIXES = ['idae', 'ata', 'oidea', 'iformes', 'aria', 'ella', 'ina', 'us']

function generateLineageName(): string {
  const prefix = PREFIXES[Math.floor(Math.random() * PREFIXES.length)]
  const root = ROOTS[Math.floor(Math.random() * ROOTS.length)]
  const suffix = SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)]
  return prefix + root + suffix
}

const LINEAGE_COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
  '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#6366f1',
]

// === SEASON MECHANICS ===

export function processSeason(state: SimulationState, config: SimulationConfig): SimEvent[] {
  const events: SimEvent[] = []
  const world = state.world

  world.seasonTick++

  if (world.seasonTick >= world.ticksPerSeason) {
    const oldSeason = world.season
    world.season = getNextSeason(world.season)
    world.seasonTick = 0

    events.push(createEvent(
      world.tick,
      'season_change',
      'notable',
      `Season changed: ${oldSeason} → ${world.season}`
    ))
  }

  // Apply season effects to niches
  const effects = SEASON_EFFECTS[world.season]
  for (const niche of Object.keys(world.niches) as Niche[]) {
    const nicheState = world.niches[niche]
    nicheState.temperature = (effects.temperatureMod[niche] || 0)
  }

  return events
}

// === FOOD MECHANICS ===

export function processFood(state: SimulationState, config: SimulationConfig): SimEvent[] {
  const events: SimEvent[] = []
  const effects = SEASON_EFFECTS[state.world.season]

  for (const niche of Object.keys(state.world.niches) as Niche[]) {
    const nicheState = state.world.niches[niche]
    const oldFood = nicheState.food

    // Regenerate food
    const regen = config.foodRegenRate * effects.foodMod
    nicheState.food = Math.min(config.maxFood, nicheState.food + regen)

    // Food bloom event
    if (oldFood < 30 && nicheState.food > 50) {
      events.push(createEvent(
        state.world.tick,
        'food_bloom',
        'info',
        `Food bloom in ${niche} niche`,
        niche
      ))
    }
  }

  return events
}

// === METABOLISM MECHANICS ===

export function processMetabolism(state: SimulationState, config: SimulationConfig): SimEvent[] {
  const events: SimEvent[] = []
  const effects = SEASON_EFFECTS[state.world.season]

  for (const org of state.organisms.values()) {
    const traitStats = calculateTraitStats(org.traitIds)
    const nicheState = state.world.niches[org.niche]

    // Base metabolism + size factor + trait modifier + season modifier
    let metabolism = config.baseMetabolism
    metabolism *= (0.5 + org.size * 0.3)  // Bigger = more energy needed
    metabolism *= traitStats.metabolismMod
    metabolism *= effects.metabolismMod

    // Niche affinity reduces metabolism
    const affinity = traitStats.nicheAffinity[org.niche] || 0
    metabolism *= (1 - affinity * 0.3)

    org.energy -= metabolism
    org.age++
  }

  return events
}

// === FEEDING MECHANICS ===

export function processFeeding(state: SimulationState, config: SimulationConfig): SimEvent[] {
  const events: SimEvent[] = []

  for (const niche of Object.keys(state.world.niches) as Niche[]) {
    const nicheState = state.world.niches[niche]
    const organisms = getOrganismsInNiche(state, niche)

    if (organisms.length === 0) continue

    // Distribute food among organisms
    const foodPerOrg = Math.min(
      nicheState.food / organisms.length,
      config.feedingGain
    )

    for (const org of organisms) {
      const traitStats = calculateTraitStats(org.traitIds)
      // Offense helps with feeding (competitive advantage)
      const feedBonus = 1 + traitStats.offense * 0.3
      const gained = foodPerOrg * feedBonus
      org.energy = Math.min(100, org.energy + gained)
    }

    // Consume food from niche
    nicheState.food = Math.max(0, nicheState.food - organisms.length * foodPerOrg * 0.5)
  }

  return events
}

// === REPRODUCTION MECHANICS ===

export function processReproduction(
  state: SimulationState,
  config: SimulationConfig
): { events: SimEvent[]; births: number; mutations: number } {
  const events: SimEvent[] = []
  let births = 0
  let mutations = 0

  const newOrganisms: Organism[] = []

  for (const org of state.organisms.values()) {
    if (org.energy < config.reproductionThreshold) continue

    const traitStats = calculateTraitStats(org.traitIds)
    const reproChance = 0.3 * traitStats.reproductionMod

    if (Math.random() > reproChance) continue

    // Reproduce!
    org.energy -= config.reproductionCost
    births++

    // Determine if mutation occurs
    const mutates = Math.random() < config.mutationRate
    let childTraits = [...org.traitIds]
    let childLineageId = org.lineageId

    if (mutates) {
      mutations++
      // Add or swap a trait
      const newTrait = getRandomTrait()
      if (childTraits.length < 3 && Math.random() < 0.5) {
        childTraits.push(newTrait.id)
      } else {
        const idx = Math.floor(Math.random() * childTraits.length)
        childTraits[idx] = newTrait.id
      }

      // Major mutation = new lineage
      if (Math.random() < config.majorMutationChance) {
        const parentLineage = state.lineages.get(org.lineageId)
        const newLineage: Lineage = {
          id: generateId(),
          foundedTick: state.world.tick,
          ancestorId: org.lineageId,
          originNiche: org.niche,
          coreTraitIds: childTraits,
          color: LINEAGE_COLORS[state.lineages.size % LINEAGE_COLORS.length],
          name: generateLineageName(),
        }
        state.lineages.set(newLineage.id, newLineage)
        childLineageId = newLineage.id

        events.push(createEvent(
          state.world.tick,
          'lineage_founded',
          'major',
          `New lineage emerged: ${newLineage.name}`,
          newLineage.id
        ))
      } else {
        events.push(createEvent(
          state.world.tick,
          'mutation',
          'info',
          `Mutation: ${newTrait.name} appeared`,
          org.lineageId
        ))
      }
    }

    const child: Organism = {
      id: generateId(),
      lineageId: childLineageId,
      traitIds: childTraits,
      energy: 50,
      age: 0,
      size: org.size * (0.9 + Math.random() * 0.2),
      niche: org.niche,
    }

    newOrganisms.push(child)
  }

  // Add new organisms
  for (const org of newOrganisms) {
    state.organisms.set(org.id, org)
  }

  return { events, births, mutations }
}

// === PREDATION MECHANICS ===

export function processPredation(state: SimulationState, config: SimulationConfig): SimEvent[] {
  const events: SimEvent[] = []

  for (const niche of Object.keys(state.world.niches) as Niche[]) {
    const organisms = getOrganismsInNiche(state, niche)

    for (const predator of organisms) {
      const predatorStats = calculateTraitStats(predator.traitIds)
      if (predatorStats.offense < 0.1) continue // Not a predator

      const attackChance = config.predationChance * predatorStats.offense
      if (Math.random() > attackChance) continue

      // Find a prey (not self, different lineage preferred)
      const potentialPrey = organisms.filter(o =>
        o.id !== predator.id && o.lineageId !== predator.lineageId
      )
      if (potentialPrey.length === 0) continue

      const prey = potentialPrey[Math.floor(Math.random() * potentialPrey.length)]
      const preyStats = calculateTraitStats(prey.traitIds)

      // Combat resolution
      const attackPower = predatorStats.offense + predator.size * 0.1
      const defensePower = preyStats.defense + prey.size * 0.05

      if (attackPower > defensePower + Math.random() * 0.3) {
        // Kill!
        prey.energy = 0
        predator.energy = Math.min(100, predator.energy + config.predationGain)
      }
    }
  }

  return events
}

// === PATHOGEN MECHANICS ===

export function processPathogens(state: SimulationState, config: SimulationConfig): SimEvent[] {
  const events: SimEvent[] = []
  const effects = SEASON_EFFECTS[state.world.season]

  for (const niche of Object.keys(state.world.niches) as Niche[]) {
    const nicheState = state.world.niches[niche]
    const organisms = getOrganismsInNiche(state, niche)
    const density = organisms.length / nicheState.capacity

    // Pathogen growth based on density
    if (density > config.pathogenThreshold) {
      const growth = (density - config.pathogenThreshold) * 10 * effects.pathogenMod
      nicheState.pathogenLevel = Math.min(100, nicheState.pathogenLevel + growth)

      if (nicheState.pathogenLevel > 50 && Math.random() < 0.1) {
        events.push(createEvent(
          state.world.tick,
          'pathogen_outbreak',
          'major',
          `Pathogen outbreak in ${niche}!`,
          niche
        ))
      }
    }

    // Natural decay
    nicheState.pathogenLevel = Math.max(0, nicheState.pathogenLevel - config.pathogenDecay)

    // Damage organisms
    if (nicheState.pathogenLevel > 20) {
      for (const org of organisms) {
        const infectionChance = nicheState.pathogenLevel / 200
        if (Math.random() < infectionChance) {
          org.energy -= config.pathogenDamage
        }
      }
    }
  }

  return events
}

// === DEATH MECHANICS ===

export function processDeaths(state: SimulationState): { events: SimEvent[]; deaths: number } {
  const events: SimEvent[] = []
  let deaths = 0

  const toRemove: string[] = []

  for (const [id, org] of state.organisms) {
    if (org.energy <= 0 || org.age > 500) {
      toRemove.push(id)
      deaths++
    }
  }

  for (const id of toRemove) {
    state.organisms.delete(id)
  }

  // Check for extinctions
  for (const [lineageId, lineage] of state.lineages) {
    const population = Array.from(state.organisms.values())
      .filter(o => o.lineageId === lineageId).length

    if (population === 0 && lineage.foundedTick < state.world.tick - 10) {
      events.push(createEvent(
        state.world.tick,
        'extinction',
        'critical',
        `Lineage ${lineage.name} went extinct!`,
        lineageId
      ))
    }
  }

  return { events, deaths }
}

// === MILESTONE CHECKS ===

export function checkMilestones(state: SimulationState): SimEvent[] {
  const events: SimEvent[] = []
  const population = state.organisms.size

  // Population milestones
  const milestones = [50, 100, 150, 200, 250]
  for (const milestone of milestones) {
    if (population >= milestone && population < milestone + 5) {
      const prevPop = state.stats.history[state.stats.history.length - 2]?.population || 0
      if (prevPop < milestone) {
        events.push(createEvent(
          state.world.tick,
          'milestone',
          'notable',
          `Population reached ${milestone}!`
        ))
      }
    }
  }

  // Dominance shift
  if (state.stats.history.length > 10) {
    const lineagePops = new Map<string, number>()
    for (const org of state.organisms.values()) {
      lineagePops.set(org.lineageId, (lineagePops.get(org.lineageId) || 0) + 1)
    }

    const sorted = Array.from(lineagePops.entries()).sort((a, b) => b[1] - a[1])
    if (sorted.length >= 2) {
      const [leaderId, leaderPop] = sorted[0]
      const [secondId, secondPop] = sorted[1]

      if (leaderPop > 0 && secondPop / leaderPop > 0.9) {
        events.push(createEvent(
          state.world.tick,
          'dominance_shift',
          'notable',
          `Dominance challenged - close race!`,
          secondId
        ))
      }
    }
  }

  return events
}
