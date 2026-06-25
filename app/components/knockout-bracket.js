'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function KnockoutBracket({ state, flags }) {
  const [picks, setPicks] = useState(state.knockoutPicks || {})
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  const r32Teams = state.r32Teams || {}
  const rounds = buildRounds(r32Teams, picks)

  function pickWinner(matchId, team) {
    setPicks((prev) => {
      const newPicks = { ...prev, [matchId]: team }
      // Clear downstream picks if we changed a selection that feeds later rounds
      clearDownstream(newPicks, matchId)
      return newPicks
    })
  }

  function clearDownstream(picks, changedMatchId) {
    // If this match feeds into a later match, and the previously picked winner
    // of that later match was the old loser, we need to clear it
    const downstream = getDownstreamMatches(changedMatchId)
    for (const dId of downstream) {
      const match = findMatchInRounds(rounds, dId)
      if (match) {
        const teamA = getTeamForMatch(dId, 'a', picks)
        const teamB = getTeamForMatch(dId, 'b', picks)
        if (picks[dId] && picks[dId] !== teamA && picks[dId] !== teamB) {
          delete picks[dId]
          clearDownstream(picks, dId)
        }
      }
    }
  }

  const currentRound = getCurrentRound(rounds, picks)
  const isComplete = currentRound === 'done'

  async function handleSubmit() {
    setSaving(true)
    await fetch('/api/submit-knockout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'finish', knockoutPicks: picks }),
    })
    window.location.reload()
    setSaving(false)
  }

  return (
    <div>
      {rounds.map((round, roundIdx) => (
        <div key={round.name} style={{
          ...styles.round,
          animation: `slideUp 0.3s ease ${roundIdx * 0.1}s both`,
        }}>
          <h2 style={styles.roundTitle}>{round.name}</h2>
          <div style={styles.matches}>
            {round.matches.map((match) => {
              const teamA = match.teamA
              const teamB = match.teamB
              const canPick = teamA && teamB && !picks[match.id]
              const picked = picks[match.id]

              return (
                <div key={match.id} style={styles.match}>
                  <div style={styles.matchLabel}>{match.label || `Match ${match.id}`}</div>
                  <div style={styles.matchTeams}>
                    <button
                      onClick={() => canPick && pickWinner(match.id, teamA)}
                      disabled={!canPick}
                      style={{
                        ...styles.teamBtn,
                        ...(picked === teamA ? styles.teamBtnWinner : {}),
                        ...(picked && picked !== teamA ? styles.teamBtnLoser : {}),
                        ...(!teamA ? styles.teamBtnTBD : {}),
                        cursor: canPick ? 'pointer' : 'default',
                      }}
                    >
                      {teamA ? `${flags[teamA] || ''} ${teamA}` : 'TBD'}
                    </button>
                    <span style={styles.vs}>vs</span>
                    <button
                      onClick={() => canPick && pickWinner(match.id, teamB)}
                      disabled={!canPick}
                      style={{
                        ...styles.teamBtn,
                        ...(picked === teamB ? styles.teamBtnWinner : {}),
                        ...(picked && picked !== teamB ? styles.teamBtnLoser : {}),
                        ...(!teamB ? styles.teamBtnTBD : {}),
                        cursor: canPick ? 'pointer' : 'default',
                      }}
                    >
                      {teamB ? `${flags[teamB] || ''} ${teamB}` : 'TBD'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ))}

      {isComplete && (
        <div style={styles.submitArea}>
          <p style={styles.championPreview}>
            Your champion: {flags[picks[103]]} <strong>{picks[103]}</strong>
          </p>
          <button onClick={handleSubmit} disabled={saving} style={styles.submitButton}>
            {saving ? 'Crowning...' : 'Crown Your Champion!'}
          </button>
        </div>
      )}
    </div>
  )
}

function getDownstreamMatches(matchId) {
  const feedsInto = {
    // R32 -> R16
    74: [89], 77: [89],
    73: [90], 75: [90],
    76: [91], 78: [91],
    79: [92], 80: [92],
    83: [93], 84: [93],
    81: [94], 82: [94],
    86: [95], 88: [95],
    85: [96], 87: [96],
    // R16 -> QF
    89: [97], 90: [97],
    93: [98], 94: [98],
    91: [99], 92: [99],
    95: [100], 96: [100],
    // QF -> SF
    97: [101], 98: [101],
    99: [102], 100: [102],
    // SF -> Final
    101: [103], 102: [103],
  }
  const direct = feedsInto[matchId] || []
  const all = [...direct]
  for (const d of direct) {
    all.push(...getDownstreamMatches(d))
  }
  return all
}

function getTeamForMatch(matchId, side, picks) {
  // This is a simplified lookup - the actual logic is in buildRounds
  return null
}

function findMatchInRounds(rounds, matchId) {
  for (const round of rounds) {
    const m = round.matches.find((m) => m.id === matchId)
    if (m) return m
  }
  return null
}

function buildRounds(r32Teams, picks) {
  const r32Matches = Object.entries(r32Teams).map(([id, match]) => ({
    id: parseInt(id),
    teamA: match.a,
    teamB: match.b,
    label: `Match ${id}`,
  }))

  // Sort by ID to maintain order
  r32Matches.sort((a, b) => a.id - b.id)

  const r16Matches = [
    { id: 89, src: [74, 77], label: 'R16 - Match 89' },
    { id: 90, src: [73, 75], label: 'R16 - Match 90' },
    { id: 91, src: [76, 78], label: 'R16 - Match 91' },
    { id: 92, src: [79, 80], label: 'R16 - Match 92' },
    { id: 93, src: [83, 84], label: 'R16 - Match 93' },
    { id: 94, src: [81, 82], label: 'R16 - Match 94' },
    { id: 95, src: [86, 88], label: 'R16 - Match 95' },
    { id: 96, src: [85, 87], label: 'R16 - Match 96' },
  ].map((m) => ({
    id: m.id,
    teamA: picks[m.src[0]] || null,
    teamB: picks[m.src[1]] || null,
    label: m.label,
  }))

  const qfMatches = [
    { id: 97, src: [89, 90], label: 'QF 1' },
    { id: 98, src: [93, 94], label: 'QF 2' },
    { id: 99, src: [91, 92], label: 'QF 3' },
    { id: 100, src: [95, 96], label: 'QF 4' },
  ].map((m) => ({
    id: m.id,
    teamA: picks[m.src[0]] || null,
    teamB: picks[m.src[1]] || null,
    label: m.label,
  }))

  const sfMatches = [
    { id: 101, src: [97, 98], label: 'SF 1' },
    { id: 102, src: [99, 100], label: 'SF 2' },
  ].map((m) => ({
    id: m.id,
    teamA: picks[m.src[0]] || null,
    teamB: picks[m.src[1]] || null,
    label: m.label,
  }))

  const finalMatch = {
    id: 103,
    teamA: picks[101] || null,
    teamB: picks[102] || null,
    label: 'FINAL',
  }

  return [
    { name: 'Round of 32', matches: r32Matches },
    { name: 'Round of 16', matches: r16Matches },
    { name: 'Quarterfinals', matches: qfMatches },
    { name: 'Semifinals', matches: sfMatches },
    { name: 'Final', matches: [finalMatch] },
  ]
}

function getCurrentRound(rounds, picks) {
  for (const round of rounds) {
    const pickableAndUnpicked = round.matches.some(
      (m) => m.teamA && m.teamB && !picks[m.id]
    )
    if (pickableAndUnpicked) return round.name
  }
  if (picks[103]) return 'done'
  return rounds[rounds.length - 1].name
}

const styles = {
  round: {
    marginBottom: '2.5rem',
  },
  roundTitle: {
    textAlign: 'center',
    fontSize: '1.3rem',
    color: '#c0c0c0',
    marginBottom: '1rem',
    textTransform: 'uppercase',
    letterSpacing: '2px',
    borderBottom: '1px solid rgba(192,192,192,0.2)',
    paddingBottom: '0.5rem',
  },
  matches: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '0.8rem',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  match: {
    padding: '0.6rem',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.06)',
  },
  matchLabel: {
    fontSize: '0.65rem',
    opacity: 0.4,
    textAlign: 'center',
    marginBottom: '0.3rem',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  matchTeams: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
  },
  teamBtn: {
    flex: 1,
    padding: '0.6rem 0.8rem',
    background: 'rgba(255,255,255,0.06)',
    border: '2px solid transparent',
    borderRadius: '6px',
    color: '#fff',
    fontSize: '0.85rem',
    textAlign: 'center',
    transition: 'all 0.2s',
  },
  teamBtnWinner: {
    background: 'rgba(76,175,80,0.2)',
    borderColor: '#4caf50',
    boxShadow: '0 0 10px rgba(76,175,80,0.2)',
  },
  teamBtnLoser: {
    opacity: 0.35,
  },
  teamBtnTBD: {
    opacity: 0.2,
    fontStyle: 'italic',
  },
  vs: {
    fontSize: '0.7rem',
    opacity: 0.4,
    flexShrink: 0,
  },
  submitArea: {
    textAlign: 'center',
    marginTop: '2rem',
    padding: '1.5rem',
    background: 'rgba(192,192,192,0.05)',
    borderRadius: '16px',
    border: '1px solid rgba(192,192,192,0.2)',
  },
  championPreview: {
    fontSize: '1.3rem',
    marginBottom: '1rem',
  },
  submitButton: {
    padding: '1rem 3rem',
    fontSize: '1.2rem',
    fontWeight: 'bold',
    background: 'linear-gradient(135deg, #c0c0c0, #808080)',
    color: '#fff',
    border: 'none',
    borderRadius: '50px',
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(192,192,192,0.3)',
  },
}
