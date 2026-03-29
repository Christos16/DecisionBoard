'use client'

import { useEffect, useState, useRef, useCallback } from 'react'
import type { Agent, SimulationMessage, Report, Simulation } from '@/lib/types'

interface SimulationState {
  status: Simulation['status']
  progress: number
  agents: Agent[]
  messages: SimulationMessage[]
  streamingMessage: SimulationMessage | null
  report: Report | null
  error: string | null
}

export function useSimulation(simulationId: string | null, shareToken: string | null) {
  const [state, setState] = useState<SimulationState>({
    status: 'pending',
    progress: 0,
    agents: [],
    messages: [],
    streamingMessage: null,
    report: null,
    error: null,
  })

  const eventSourceRef = useRef<EventSource | null>(null)
  const mountedRef = useRef(true)

  const connect = useCallback((id: string, token: string) => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
    }

    const es = new EventSource(`/api/stream/${id}?token=${encodeURIComponent(token)}`)
    eventSourceRef.current = es

    es.addEventListener('agents_ready', (e) => {
      if (!mountedRef.current) return
      const data = JSON.parse(e.data)
      setState((prev) => ({ ...prev, agents: data.agents }))
    })

    es.addEventListener('agent_token_start', (e) => {
      if (!mountedRef.current) return
      const data = JSON.parse(e.data)
      setState((prev) => ({
        ...prev,
        streamingMessage: {
          id: data.messageId,
          agentId: data.agentId,
          agentName: data.agentName,
          agentRole: data.agentRole,
          content: '',
          round: data.round,
          timestamp: Date.now(),
        },
      }))
    })

    es.addEventListener('agent_token', (e) => {
      if (!mountedRef.current) return
      const data = JSON.parse(e.data)
      setState((prev) => {
        if (!prev.streamingMessage || prev.streamingMessage.id !== data.messageId) return prev
        return {
          ...prev,
          streamingMessage: {
            ...prev.streamingMessage,
            content: prev.streamingMessage.content + data.chunk,
          },
        }
      })
    })

    es.addEventListener('agent_message', (e) => {
      if (!mountedRef.current) return
      const message: SimulationMessage = JSON.parse(e.data)
      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, message],
        streamingMessage: null,
      }))
    })

    es.addEventListener('status_update', (e) => {
      if (!mountedRef.current) return
      const data = JSON.parse(e.data)
      setState((prev) => ({
        ...prev,
        status: data.status,
        progress: data.progress,
      }))
    })

    es.addEventListener('report_ready', (e) => {
      if (!mountedRef.current) return
      const report: Report = JSON.parse(e.data)
      setState((prev) => ({ ...prev, report }))
    })

    es.addEventListener('done', () => {
      if (!mountedRef.current) return
      es.close()
    })

    es.addEventListener('error', (e) => {
      if (!mountedRef.current) return
      if ('data' in e) {
        try {
          const data = JSON.parse((e as MessageEvent).data)
          setState((prev) => ({
            ...prev,
            status: 'error',
            error: data.message || 'Simulation failed',
          }))
        } catch {
          // SSE connection error (not a data error event)
        }
      }
    })

    es.onerror = () => {
      if (!mountedRef.current) return
      // Don't show error for normal close
      if (es.readyState === EventSource.CLOSED) return
    }
  }, [])

  useEffect(() => {
    mountedRef.current = true
    if (simulationId && shareToken) {
      connect(simulationId, shareToken)
    }
    return () => {
      mountedRef.current = false
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
      }
    }
  }, [simulationId, shareToken, connect])

  return state
}
