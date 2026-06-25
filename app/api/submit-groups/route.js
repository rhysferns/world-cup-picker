import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST(request) {
  const { groupPicks } = await request.json()

  // Build third-place teams list with group info
  const thirdPlaceTeams = []
  for (const [group, picks] of Object.entries(groupPicks)) {
    if (picks.third) {
      thirdPlaceTeams.push({ team: picks.third, group })
    }
  }

  const state = {
    phase: 'thirds',
    groupPicks,
    thirdPlaceTeams,
    selectedThirds: [],
  }

  const cookieStore = await cookies()
  cookieStore.set('wc-state', JSON.stringify(state), {
    httpOnly: false,
    secure: false,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
  })

  return NextResponse.json({ success: true })
}
