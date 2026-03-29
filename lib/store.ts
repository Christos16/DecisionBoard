import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { Simulation, SSEEvent } from './types'

// In-memory store for simulations
const simulations = new Map<string, Simulation>()
const dataDir = path.join(process.cwd(), '.decisionboard-data')

// SSE subscriber map: simulationId -> array of controller enqueue functions
const subscribers = new Map<string, Array<(event: SSEEvent) => void>>()

async function ensureDataDir(): Promise<void> {
  await mkdir(dataDir, { recursive: true })
}

async function persistSimulation(simulation: Simulation): Promise<void> {
  try {
    await ensureDataDir()
    const filePath = path.join(dataDir, `${simulation.id}.json`)
    await writeFile(filePath, JSON.stringify(simulation, null, 2), 'utf8')
  } catch {
    // Keep local UX resilient even if persistence fails.
  }
}

export async function getSimulationById(id: string): Promise<Simulation | undefined> {
  const inMemory = simulations.get(id)
  if (inMemory) return inMemory

  try {
    const filePath = path.join(dataDir, `${id}.json`)
    const raw = await readFile(filePath, 'utf8')
    const simulation = JSON.parse(raw) as Simulation
    simulations.set(id, simulation)
    return simulation
  } catch {
    return undefined
  }
}

export function setSimulation(simulation: Simulation): void {
  simulations.set(simulation.id, simulation)
  void persistSimulation(simulation)
}

export function updateSimulation(id: string, updates: Partial<Simulation>): void {
  const existing = simulations.get(id)
  if (existing) {
    const updated = { ...existing, ...updates }
    simulations.set(id, updated)
    void persistSimulation(updated)
  }
}

export function subscribe(id: string, listener: (event: SSEEvent) => void): () => void {
  if (!subscribers.has(id)) {
    subscribers.set(id, [])
  }
  subscribers.get(id)!.push(listener)

  return () => {
    const subs = subscribers.get(id)
    if (subs) {
      const idx = subs.indexOf(listener)
      if (idx !== -1) subs.splice(idx, 1)
      if (subs.length === 0) subscribers.delete(id)
    }
  }
}

export function broadcast(id: string, event: SSEEvent): void {
  const subs = subscribers.get(id)
  if (subs) {
    subs.forEach((listener) => {
      try {
        listener(event)
      } catch {
        // listener may have disconnected
      }
    })
  }
}
