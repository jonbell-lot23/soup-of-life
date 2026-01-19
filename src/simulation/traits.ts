import type { Trait } from './types'

// Built-in trait catalog
export const TRAIT_CATALOG: Trait[] = [
  // === OFFENSE TRAITS ===
  {
    id: 'spiked',
    name: 'Spiked',
    category: 'offense',
    offenseBonus: 0.3,
    defenseBonus: 0.1,
    nicheAffinity: {},
    metabolismMod: 1.1,
    reproductionMod: 0.9,
    mutationChance: 0.05,
    description: 'Sharp spines for attack and defense',
  },
  {
    id: 'venomous',
    name: 'Venomous',
    category: 'offense',
    offenseBonus: 0.5,
    defenseBonus: 0,
    nicheAffinity: { Marsh: 0.2 },
    metabolismMod: 1.2,
    reproductionMod: 0.8,
    mutationChance: 0.08,
    description: 'Toxic secretions for hunting',
  },
  {
    id: 'fast',
    name: 'Swift',
    category: 'offense',
    offenseBonus: 0.2,
    defenseBonus: 0.2,
    nicheAffinity: { Plains: 0.3 },
    metabolismMod: 1.3,
    reproductionMod: 1.0,
    mutationChance: 0.04,
    description: 'Quick movement for hunting and escape',
  },

  // === DEFENSE TRAITS ===
  {
    id: 'armored',
    name: 'Armored',
    category: 'defense',
    offenseBonus: 0,
    defenseBonus: 0.5,
    nicheAffinity: { Rocky: 0.2 },
    metabolismMod: 1.2,
    reproductionMod: 0.85,
    mutationChance: 0.03,
    description: 'Hard shell provides protection',
  },
  {
    id: 'camouflaged',
    name: 'Camouflaged',
    category: 'defense',
    offenseBonus: 0,
    defenseBonus: 0.3,
    nicheAffinity: { Marsh: 0.3, Plains: 0.1 },
    metabolismMod: 1.0,
    reproductionMod: 1.0,
    mutationChance: 0.06,
    description: 'Blends into environment',
  },
  {
    id: 'regenerating',
    name: 'Regenerating',
    category: 'defense',
    offenseBonus: 0,
    defenseBonus: 0.2,
    nicheAffinity: {},
    metabolismMod: 1.15,
    reproductionMod: 1.1,
    mutationChance: 0.07,
    description: 'Recovers from injuries quickly',
  },

  // === NICHE ADAPTATION TRAITS ===
  {
    id: 'cold_tolerant',
    name: 'Cold Tolerant',
    category: 'niche',
    offenseBonus: 0,
    defenseBonus: 0.1,
    nicheAffinity: { Cold: 0.6, Rocky: 0.1 },
    metabolismMod: 0.8,
    reproductionMod: 0.9,
    mutationChance: 0.04,
    description: 'Thrives in cold environments',
  },
  {
    id: 'heat_tolerant',
    name: 'Heat Tolerant',
    category: 'niche',
    offenseBonus: 0,
    defenseBonus: 0,
    nicheAffinity: { Plains: 0.4, Rocky: 0.3 },
    metabolismMod: 0.9,
    reproductionMod: 1.0,
    mutationChance: 0.04,
    description: 'Handles high temperatures well',
  },
  {
    id: 'amphibious',
    name: 'Amphibious',
    category: 'niche',
    offenseBonus: 0.1,
    defenseBonus: 0.1,
    nicheAffinity: { Marsh: 0.5, Cold: 0.1 },
    metabolismMod: 1.05,
    reproductionMod: 1.1,
    mutationChance: 0.05,
    description: 'Comfortable in wet environments',
  },
  {
    id: 'burrowing',
    name: 'Burrowing',
    category: 'niche',
    offenseBonus: 0,
    defenseBonus: 0.3,
    nicheAffinity: { Rocky: 0.4, Plains: 0.2 },
    metabolismMod: 0.95,
    reproductionMod: 0.95,
    mutationChance: 0.03,
    description: 'Digs shelters for protection',
  },

  // === METABOLISM TRAITS ===
  {
    id: 'efficient',
    name: 'Efficient',
    category: 'metabolism',
    offenseBonus: 0,
    defenseBonus: 0,
    nicheAffinity: {},
    metabolismMod: 0.7,
    reproductionMod: 0.9,
    mutationChance: 0.05,
    description: 'Requires less food to survive',
  },
  {
    id: 'voracious',
    name: 'Voracious',
    category: 'metabolism',
    offenseBonus: 0.1,
    defenseBonus: 0,
    nicheAffinity: {},
    metabolismMod: 1.4,
    reproductionMod: 1.3,
    mutationChance: 0.06,
    description: 'Eats more but grows faster',
  },
  {
    id: 'photosynthetic',
    name: 'Photosynthetic',
    category: 'metabolism',
    offenseBonus: 0,
    defenseBonus: 0,
    nicheAffinity: { Plains: 0.3, Marsh: 0.2 },
    metabolismMod: 0.5,
    reproductionMod: 0.8,
    mutationChance: 0.04,
    description: 'Generates energy from light',
  },

  // === SIGNALING TRAITS ===
  {
    id: 'attractive',
    name: 'Attractive',
    category: 'signaling',
    offenseBonus: 0,
    defenseBonus: -0.1,
    nicheAffinity: {},
    metabolismMod: 1.1,
    reproductionMod: 1.4,
    mutationChance: 0.08,
    description: 'Eye-catching features boost mating',
  },
  {
    id: 'warning_colors',
    name: 'Warning Colors',
    category: 'signaling',
    offenseBonus: 0,
    defenseBonus: 0.25,
    nicheAffinity: {},
    metabolismMod: 1.05,
    reproductionMod: 1.0,
    mutationChance: 0.05,
    description: 'Bright colors deter predators',
  },
  {
    id: 'social',
    name: 'Social',
    category: 'signaling',
    offenseBonus: 0.1,
    defenseBonus: 0.15,
    nicheAffinity: { Plains: 0.1 },
    metabolismMod: 1.0,
    reproductionMod: 1.2,
    mutationChance: 0.06,
    description: 'Lives in groups for protection',
  },
]

// Get trait by ID
export function getTrait(id: string): Trait | undefined {
  return TRAIT_CATALOG.find(t => t.id === id)
}

// Get random trait
export function getRandomTrait(): Trait {
  return TRAIT_CATALOG[Math.floor(Math.random() * TRAIT_CATALOG.length)]
}

// Get random traits for starting organism
export function getStartingTraits(count: number = 2): Trait[] {
  const shuffled = [...TRAIT_CATALOG].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

// Calculate combined stats from traits
export function calculateTraitStats(traitIds: string[]): {
  offense: number
  defense: number
  metabolismMod: number
  reproductionMod: number
  nicheAffinity: Record<string, number>
} {
  let offense = 0
  let defense = 0
  let metabolismMod = 1
  let reproductionMod = 1
  const nicheAffinity: Record<string, number> = {}

  for (const id of traitIds) {
    const trait = getTrait(id)
    if (!trait) continue

    offense += trait.offenseBonus
    defense += trait.defenseBonus
    metabolismMod *= trait.metabolismMod
    reproductionMod *= trait.reproductionMod

    for (const [niche, affinity] of Object.entries(trait.nicheAffinity)) {
      nicheAffinity[niche] = (nicheAffinity[niche] || 0) + affinity
    }
  }

  return {
    offense: Math.min(offense, 1),
    defense: Math.min(defense, 1),
    metabolismMod,
    reproductionMod,
    nicheAffinity,
  }
}
