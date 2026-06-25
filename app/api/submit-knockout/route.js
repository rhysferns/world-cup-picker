import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST(request) {
  const body = await request.json()

  const cookieStore = await cookies()
  const stateCookie = cookieStore.get('wc-state')
  if (!stateCookie) {
    return NextResponse.json({ error: 'No state found' }, { status: 400 })
  }

  const state = JSON.parse(stateCookie.value)

  if (body.action === 'start-manual') {
    // User chose manual bracket picking
    const newState = {
      ...state,
      phase: 'knockout',
      knockoutPicks: {},
    }

    cookieStore.set('wc-state', JSON.stringify(newState), {
      httpOnly: false,
      secure: false,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
      path: '/',
    })

    return NextResponse.json({ success: true })
  }

  if (body.action === 'finish') {
    // User completed their manual bracket
    const { knockoutPicks } = body
    const champion = knockoutPicks[103] || null

    const newState = {
      ...state,
      phase: champion ? 'champion' : 'knockout',
      knockoutPicks,
      champion,
    }

    cookieStore.set('wc-state', JSON.stringify(newState), {
      httpOnly: false,
      secure: false,
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30,
      path: '/',
    })

    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}
