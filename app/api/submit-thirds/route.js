import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { R32_MATCHES, THIRD_PLACE_SLOTS } from '../../data'

/**
 * Assign 8 selected third-place teams to bracket slots using FIFA-style rules.
 * Constraint: A third-place team cannot face their own group's winner.
 * Strategy: Sort teams alphabetically by group, then assign to slots while
 * avoiding same-group matchups.
 */
function assignThirdPlaceSlots(selectedTeams, thirdPlaceTeams) {
  // Build a map of team -> group
  const teamToGroup = {}
  for (const { team, group } of thirdPlaceTeams) {
    teamToGroup[team] = group
  }

  // Sort selected teams by their group letter (alphabetical)
  const sortedTeams = [...selectedTeams].sort(
    (a, b) => teamToGroup[a].localeCompare(teamToGroup[b])
  )

  // Slots 1-8 and which group winner they face
  const slots = Object.entries(THIRD_PLACE_SLOTS).map(([slot, info]) => ({
    slot: parseInt(slot),
    facesGroupWinner: info.facesGroupWinner,
    assignedTeam: null,
  }))

  // First pass: assign teams that have constraints (their group conflicts with a slot)
  const unassigned = [...sortedTeams]
  const availableSlots = [...slots]

  // Greedy assignment: for each team, find the first available slot where there's no conflict
  const assignments = {} // slot -> team
  const assigned = new Set()

  for (const team of unassigned) {
    const teamGroup = teamToGroup[team]
    // Find first available slot where this team's group != the slot's faced group winner
    const validSlot = availableSlots.find(
      (s) => !s.assignedTeam && s.facesGroupWinner !== teamGroup
    )
    if (validSlot) {
      validSlot.assignedTeam = team
      assignments[validSlot.slot] = team
      assigned.add(team)
    }
  }

  // Second pass: any remaining teams (if all valid slots taken) go into remaining slots
  const remainingTeams = unassigned.filter((t) => !assigned.has(t))
  const remainingSlots = availableSlots.filter((s) => !s.assignedTeam)
  for (let i = 0; i < remainingTeams.length; i++) {
    if (remainingSlots[i]) {
      assignments[remainingSlots[i].slot] = remainingTeams[i]
    }
  }

  console.log('SUBMIT-THIRDS: slot assignments:', assignments)
  return assignments
}

export async function POST(request) {
  const { selectedThirds } = await request.json()

  const cookieStore = await cookies()
  const stateCookie = cookieStore.get('wc-state')
  if (!stateCookie) {
    return NextResponse.json({ error: 'No state found' }, { status: 400 })
  }

  const state = JSON.parse(stateCookie.value)
  const { groupPicks, thirdPlaceTeams } = state

  // Build team lookup from group picks
  const winners = {}
  const runnersUp = {}
  for (const [group, picks] of Object.entries(groupPicks)) {
    winners[group] = picks.first
    runnersUp[group] = picks.second
  }

  // Use FIFA-style assignment logic
  const thirdBySlot = assignThirdPlaceSlots(selectedThirds, thirdPlaceTeams)

  // Build R32 matchups
  const r32Teams = {}
  for (const match of R32_MATCHES) {
    let teamA = null
    let teamB = null

    // Resolve team A
    if (match.a.startsWith('3rd_')) {
      const slot = parseInt(match.a.split('_')[1])
      teamA = thirdBySlot[slot] || 'TBD'
    } else {
      const group = match.a[0]
      const pos = match.a[1]
      teamA = pos === '1' ? winners[group] : runnersUp[group]
    }

    // Resolve team B
    if (match.b.startsWith('3rd_')) {
      const slot = parseInt(match.b.split('_')[1])
      teamB = thirdBySlot[slot] || 'TBD'
    } else {
      const group = match.b[0]
      const pos = match.b[1]
      teamB = pos === '1' ? winners[group] : runnersUp[group]
    }

    r32Teams[match.id] = { a: teamA, b: teamB }
  }

  // Build seed info for simulation
  const seedInfo = {}
  for (const [group, picks] of Object.entries(groupPicks)) {
    seedInfo[picks.first] = 'winner'
    seedInfo[picks.second] = 'runner'
  }
  for (const team of selectedThirds) {
    seedInfo[team] = 'third'
  }

  // Drop thirdPlaceTeams (no longer needed) to keep cookie under 4KB
  const newState = {
    phase: 'choice',
    groupPicks: state.groupPicks,
    selectedThirds,
    r32Teams,
    seedInfo,
    knockoutPicks: {},
  }

  const cookieValue = JSON.stringify(newState)
  console.log('SUBMIT-THIRDS: setting cookie, phase:', newState.phase, 'length:', cookieValue.length)

  cookieStore.set('wc-state', cookieValue, {
    httpOnly: false,
    secure: false,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
  })

  return NextResponse.json({ success: true })
}
