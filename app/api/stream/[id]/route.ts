import { NextRequest } from 'next/server'
import { getSimulationById, subscribe } from '@/lib/store'
import type { SSEEvent } from '@/lib/types'
import { verifyShareToken } from '@/lib/security'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const simulation = await getSimulationById(id)

  if (!simulation) {
    return new Response('Simulation not found', { status: 404 })
  }

  if (!verifyShareToken(simulation, req.nextUrl.searchParams.get('token'))) {
    return new Response('Forbidden', { status: 403 })
  }

  const encoder = new TextEncoder()

  function encodeEvent(event: SSEEvent): Uint8Array {
    const data = `event: ${event.type}\ndata: ${JSON.stringify(event.data)}\n\n`
    return encoder.encode(data)
  }

  const stream = new ReadableStream({
    start(controller) {
      // If simulation is already completed, send all data immediately
      if (simulation.status === 'completed') {
        // Send all existing messages
        if (simulation.agents.length > 0) {
          controller.enqueue(
            encodeEvent({ type: 'agents_ready', data: { agents: simulation.agents } })
          )
        }
        for (const message of simulation.messages) {
          controller.enqueue(encodeEvent({ type: 'agent_message', data: message }))
        }
        if (simulation.report) {
          controller.enqueue(encodeEvent({ type: 'report_ready', data: simulation.report }))
        }
        controller.enqueue(
          encodeEvent({ type: 'status_update', data: { status: 'completed', progress: 100 } })
        )
        controller.enqueue(encodeEvent({ type: 'done', data: null }))
        controller.close()
        return
      }

      // If simulation errored, send error
      if (simulation.status === 'error') {
        controller.enqueue(
          encodeEvent({
            type: 'error',
            data: { message: simulation.error || 'Simulation failed' },
          })
        )
        controller.enqueue(encodeEvent({ type: 'done', data: null }))
        controller.close()
        return
      }

      // Send agents if already generated (for pending/running state)
      if (simulation.agents.length > 0) {
        controller.enqueue(
          encodeEvent({ type: 'agents_ready', data: { agents: simulation.agents } })
        )
      }

      // Send any messages already generated (if SSE reconnected mid-simulation)
      for (const message of simulation.messages) {
        controller.enqueue(encodeEvent({ type: 'agent_message', data: message }))
      }

      // Subscribe to future events
      const unsubscribe = subscribe(id, (event: SSEEvent) => {
        try {
          controller.enqueue(encodeEvent(event))
          if (event.type === 'done') {
            unsubscribe()
            controller.close()
          }
        } catch {
          unsubscribe()
        }
      })

      // Handle client disconnect
      // The stream will be closed automatically when the client disconnects
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
