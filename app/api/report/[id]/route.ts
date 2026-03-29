import { NextRequest, NextResponse } from 'next/server'
import { getSimulationById } from '@/lib/store'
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
    return NextResponse.json({ error: 'Simulation not found' }, { status: 404 })
  }

  if (!verifyShareToken(simulation, req.nextUrl.searchParams.get('token'))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  if (simulation.status !== 'completed' || !simulation.report) {
    return NextResponse.json({ error: 'Report not ready yet' }, { status: 202 })
  }

  return NextResponse.json({
    id: simulation.id,
    topic: simulation.topic,
    question: simulation.question,
    agents: simulation.agents,
    messages: simulation.messages,
    report: simulation.report,
    createdAt: simulation.createdAt,
  })
}
