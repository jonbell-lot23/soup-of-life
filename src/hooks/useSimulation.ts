'use client'

import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { getEngine, resetEngine, SimulationEngine } from '@/simulation/engine'
import { generatePredictions } from '@/simulation/predictions'
import type { SimulationState, Prediction } from '@/simulation/types'

// Empty initial state for SSR
const EMPTY_STATE: SimulationState = {
  world: {
    tick: 0,
    season: 'spring',
    seasonTick: 0,
    ticksPerSeason: 200,
    niches: {
      Cold: { niche: 'Cold', capacity: 50, food: 60, pathogenLevel: 0, temperature: 0 },
      Plains: { niche: 'Plains', capacity: 70, food: 80, pathogenLevel: 0, temperature: 0 },
      Marsh: { niche: 'Marsh', capacity: 55, food: 90, pathogenLevel: 0, temperature: 0 },
      Rocky: { niche: 'Rocky', capacity: 40, food: 50, pathogenLevel: 0, temperature: 0 },
    },
  },
  organisms: new Map(),
  lineages: new Map(),
  traits: new Map(),
  events: [],
  predictions: [],
  stats: {
    history: [],
    lineagePopulations: new Map(),
    records: { maxPopulation: 0, maxPopulationTick: 0, oldestOrganism: 0, largestOrganism: 0, totalExtinctions: 0, totalMutations: 0 },
  },
  running: false,
  speed: 500,
}

export function useSimulation() {
  const engineRef = useRef<SimulationEngine | null>(null)
  const [mounted, setMounted] = useState(false)
  const [state, setState] = useState<SimulationState>(EMPTY_STATE)
  const [predictions, setPredictions] = useState<Prediction[]>([])

  useEffect(() => {
    // Initialize engine on client only
    if (!engineRef.current) {
      engineRef.current = getEngine()
    }
    const engine = engineRef.current

    // Set initial state
    setState(engine.getState())
    setPredictions(generatePredictions(engine.getState()))
    setMounted(true)

    // Subscribe to engine updates
    const unsubscribe = engine.subscribe((newState) => {
      setState({ ...newState })
      setPredictions(generatePredictions(newState))
    })

    return unsubscribe
  }, [])

  const start = useCallback(() => engineRef.current?.start(), [])
  const pause = useCallback(() => engineRef.current?.pause(), [])
  const toggle = useCallback(() => {
    if (state.running) {
      engineRef.current?.pause()
    } else {
      engineRef.current?.start()
    }
  }, [state.running])

  const setSpeed = useCallback((speed: number) => engineRef.current?.setSpeed(speed), [])

  const reset = useCallback(() => {
    const newEngine = resetEngine()
    engineRef.current = newEngine
    setState(newEngine.getState())
    setPredictions(generatePredictions(newEngine.getState()))
  }, [])

  // Computed values - only compute when mounted
  const lineageStats = useMemo(() =>
    mounted && engineRef.current ? engineRef.current.getLineageStats() : [],
    [state, mounted]
  )
  const nicheStats = useMemo(() =>
    mounted && engineRef.current ? engineRef.current.getNicheStats() : [],
    [state, mounted]
  )
  const traitDistribution = useMemo(() =>
    mounted && engineRef.current ? engineRef.current.getTraitDistribution() : [],
    [state, mounted]
  )
  const populationHistory = useMemo(() =>
    mounted && engineRef.current ? engineRef.current.getPopulationHistory() : [],
    [state, mounted]
  )
  const recentEvents = useMemo(() =>
    mounted && engineRef.current ? engineRef.current.getRecentEvents(20) : [],
    [state, mounted]
  )

  return {
    // State
    state,
    predictions,

    // Controls
    start,
    pause,
    toggle,
    setSpeed,
    reset,

    // Computed
    lineageStats,
    nicheStats,
    traitDistribution,
    populationHistory,
    recentEvents,

    // Quick access
    tick: state.world.tick,
    population: state.organisms.size,
    lineageCount: state.lineages.size,
    season: state.world.season,
    running: state.running,
    speed: state.speed,
  }
}
