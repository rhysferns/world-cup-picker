import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { R16_MATCHES, QF_MATCHES, SF_MATCHES, FINAL_MATCH, FIFA_RANKINGS } from '../../data'

const NUM_SIMS = 10

/**
 * Determine win probability for teamA vs teamB based on their seeds and FIFA rankings.
 * roundDepth: 0 = R32, 1 = R16, 2 = QF, 3 = SF, 4 = Final
 * As rounds progress, probabilities move toward 50% (more upsets in later rounds).
 */
function getWinProbability(teamA, teamB, seedA, seedB, roundDepth) {
  let baseProb = 0.5

  if (seedA === 'winner' && seedB === 'third') baseProb = 0.65
  else if (seedA === 'winner' && seedB === 'runner') baseProb = 0.60
  else if (seedA === 'winner' && seedB === 'winner') baseProb = 0.50
  else if (seedA === 'runner' && seedB === 'third') baseProb = 0.55
  else if (seedA === 'runner' && seedB === 'runner') baseProb = 0.50
  else if (seedA === 'runner' && seedB === 'winner') baseProb = 0.40
  else if (seedA === 'third' && seedB === 'winner') baseProb = 0.35
  else if (seedA === 'third' && seedB === 'runner') baseProb = 0.45
  else if (seedA === 'third' && seedB === 'third') baseProb = 0.50

  // Narrow toward 50% in later rounds (more upsets)
  const narrowFactor = roundDepth * 0.06
  baseProb = baseProb + (0.5 - baseProb) * narrowFactor

  // FIFA ranking adjustment: higher-ranked team gets a small bonus
  const rankA = FIFA_RANKINGS[teamA] || 50
  const rankB = FIFA_RANKINGS[teamB] || 50
  const rankDiff = (rankB - rankA) / 100  // positive if A is better ranked
  const adjustment = rankDiff * 0.1  // max ~5% bonus for huge ranking gap

  let finalProb = baseProb + adjustment

  // Clamp between 0.25 and 0.75 so no match is a foregone conclusion
  finalProb = Math.max(0.25, Math.min(0.75, finalProb))

  return finalProb
}

function simulateMatch(teamA, teamB, seedInfo, roundDepth) {
  const seedA = seedInfo[teamA] || 'third'
  const seedB = seedInfo[teamB] || 'third'
  const prob = getWinProbability(teamA, teamB, seedA, seedB, roundDepth)
  return Math.random() < prob ? teamA : teamB
}

function runSingleSimulation(r32Teams, seedInfo) {
  const results = {} // matchId -> winner
  const matchups = {} // matchId -> { a, b, winner }

  // Round of 32 (depth 0)
  for (const [id, { a, b }] of Object.entries(r32Teams)) {
    const winner = simulateMatch(a, b, seedInfo, 0)
    results[parseInt(id)] = winner
    matchups[parseInt(id)] = { a, b, winner }
  }

  // Round of 16 (depth 1)
  for (const match of R16_MATCHES) {
    const srcA = parseInt(match.a.replace('W', ''))
    const srcB = parseInt(match.b.replace('W', ''))
    const teamA = results[srcA]
    const teamB = results[srcB]
    const winner = simulateMatch(teamA, teamB, seedInfo, 1)
    results[match.id] = winner
    matchups[match.id] = { a: teamA, b: teamB, winner }
  }

  // Quarterfinals (depth 2)
  for (const match of QF_MATCHES) {
    const srcA = parseInt(match.a.replace('W', ''))
    const srcB = parseInt(match.b.replace('W', ''))
    const teamA = results[srcA]
    const teamB = results[srcB]
    const winner = simulateMatch(teamA, teamB, seedInfo, 2)
    results[match.id] = winner
    matchups[match.id] = { a: teamA, b: teamB, winner }
  }

  // Semifinals (depth 3)
  for (const match of SF_MATCHES) {
    const srcA = parseInt(match.a.replace('W', ''))
    const srcB = parseInt(match.b.replace('W', ''))
    const teamA = results[srcA]
    const teamB = results[srcB]
    const winner = simulateMatch(teamA, teamB, seedInfo, 3)
    results[match.id] = winner
    matchups[match.id] = { a: teamA, b: teamB, winner }
  }

  // Final (depth 4)
  const finalSrcA = parseInt(FINAL_MATCH.a.replace('W', ''))
  const finalSrcB = parseInt(FINAL_MATCH.b.replace('W', ''))
  const finalTeamA = results[finalSrcA]
  const finalTeamB = results[finalSrcB]
  const champion = simulateMatch(finalTeamA, finalTeamB, seedInfo, 4)
  results[FINAL_MATCH.id] = champion
  matchups[FINAL_MATCH.id] = { a: finalTeamA, b: finalTeamB, winner: champion }

  return { champion, results, matchups }
}

function extractPath(matchups, champion) {
  const path = []
  const roundNames = {
    73: 'R32', 74: 'R32', 75: 'R32', 76: 'R32', 77: 'R32', 78: 'R32', 79: 'R32', 80: 'R32',
    81: 'R32', 82: 'R32', 83: 'R32', 84: 'R32', 85: 'R32', 86: 'R32', 87: 'R32', 88: 'R32',
    89: 'R16', 90: 'R16', 91: 'R16', 92: 'R16', 93: 'R16', 94: 'R16', 95: 'R16', 96: 'R16',
    97: 'QF', 98: 'QF', 99: 'QF', 100: 'QF',
    101: 'SF', 102: 'SF',
    103: 'Final',
  }

  // Order matches by round
  const orderedIds = [
    ...Array.from({ length: 16 }, (_, i) => 73 + i),
    89, 90, 91, 92, 93, 94, 95, 96,
    97, 98, 99, 100,
    101, 102,
    103,
  ]

  for (const id of orderedIds) {
    const m = matchups[id]
    if (m && m.winner === champion) {
      const loser = m.a === champion ? m.b : m.a
      path.push({
        round: roundNames[id],
        winner: champion,
        loser: loser,
      })
    }
  }

  return path
}

export async function POST() {
  const cookieStore = await cookies()
  const stateCookie = cookieStore.get('wc-state')
  if (!stateCookie) {
    return NextResponse.json({ error: 'No state found' }, { status: 400 })
  }

  const state = JSON.parse(stateCookie.value)
  const { r32Teams, seedInfo } = state

  if (!r32Teams || !seedInfo) {
    return NextResponse.json({ error: 'Bracket not built yet' }, { status: 400 })
  }

  // Run simulations
  const winCounts = {}
  const simResults = []

  for (let i = 0; i < NUM_SIMS; i++) {
    const sim = runSingleSimulation(r32Teams, seedInfo)
    simResults.push(sim)
    winCounts[sim.champion] = (winCounts[sim.champion] || 0) + 1
  }

  // Find most common winner
  const mostCommonWinner = Object.entries(winCounts)
    .sort((a, b) => b[1] - a[1])[0][0]

  // Get path from first simulation where this team won
  const winnerSim = simResults.find((s) => s.champion === mostCommonWinner)
  const winnerPath = extractPath(winnerSim.matchups, mostCommonWinner)

  const simulationResults = {
    winCounts,
    totalSims: NUM_SIMS,
    mostCommonWinner,
    winnerPath,
  }

  // Keep r32Teams + seedInfo for "Simulate Again", drop groupPicks/selectedThirds to stay under 4KB
  const newState = {
    phase: 'simulation',
    simulationResults,
    champion: mostCommonWinner,
    r32Teams: state.r32Teams,
    seedInfo: state.seedInfo,
  }

  const cookieValue = JSON.stringify(newState)
  console.log('SIMULATE: cookie length:', cookieValue.length)

  cookieStore.set('wc-state', cookieValue, {
    httpOnly: false,
    secure: false,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
  })

  return NextResponse.json({ success: true })
}
