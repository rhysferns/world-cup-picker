'use client'

import { useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'

export default function GroupStage({ groups, flags, picks }) {
  // points state: { A: { 'Mexico': 7, 'South Korea': 4, ... }, ... }
  const [groupPoints, setGroupPoints] = useState(() => {
    const initial = {}
    for (const [group, teams] of Object.entries(groups)) {
      initial[group] = {}
      for (const team of teams) {
        initial[group][team] = 0
      }
    }
    return initial
  })
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  function setPoints(group, team, value) {
    const pts = Math.max(0, Math.min(9, parseInt(value) || 0))
    setGroupPoints((prev) => ({
      ...prev,
      [group]: { ...prev[group], [team]: pts },
    }))
  }

  // Compute rankings from points
  const rankings = useMemo(() => {
    const result = {}
    for (const [group, teams] of Object.entries(groups)) {
      const pts = groupPoints[group] || {}
      const sorted = [...teams].sort((a, b) => {
        const diff = (pts[b] || 0) - (pts[a] || 0)
        if (diff !== 0) return diff
        return a.localeCompare(b) // tiebreaker: alphabetical
      })
      result[group] = sorted
    }
    return result
  }, [groupPoints, groups])

  // Check if all groups have at least some differentiation (not all zeros)
  const allGroupsValid = Object.keys(groups).every((g) => {
    const pts = groupPoints[g] || {}
    const values = Object.values(pts)
    // At least one team must have points > 0 and top 3 must be distinguishable
    const sorted = [...values].sort((a, b) => b - a)
    // We need at least 3 distinct positions (1st != 2nd != 3rd or tiebreaker handles it)
    return sorted[0] > 0
  })

  const completedCount = Object.keys(groups).filter((g) => {
    const pts = groupPoints[g] || {}
    const values = Object.values(pts)
    const sorted = [...values].sort((a, b) => b - a)
    return sorted[0] > 0
  }).length

  // Build groupPicks from rankings
  function buildGroupPicks() {
    const result = {}
    for (const [group, sorted] of Object.entries(rankings)) {
      result[group] = {
        first: sorted[0],
        second: sorted[1],
        third: sorted[2],
      }
    }
    return result
  }

  async function handleSubmit() {
    if (!allGroupsValid) return
    setSaving(true)
    const groupPicks = buildGroupPicks()
    await fetch('/api/submit-groups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ groupPicks }),
    })
    window.location.reload()
    setSaving(false)
  }

  function getPositionBadge(group, team) {
    const sorted = rankings[group]
    const idx = sorted.indexOf(team)
    if (idx === 0) return { label: '1st', color: '#c0c0c0', bg: 'rgba(192,192,192,0.2)' }
    if (idx === 1) return { label: '2nd', color: '#a8a8a8', bg: 'rgba(168,168,168,0.15)' }
    if (idx === 2) return { label: '3rd', color: '#cd7f32', bg: 'rgba(205,127,50,0.15)' }
    return { label: '4th', color: '#666', bg: 'rgba(100,100,100,0.1)' }
  }

  return (
    <div>
      <p style={styles.instructions}>
        For each group, set <strong>points (0-9)</strong> for each team based on expected
        wins/draws/losses. Teams are ranked by points (ties broken alphabetically).
        Top 2 advance automatically. You will then choose which 8 third-place teams qualify.
      </p>

      <div style={styles.groups}>
        {Object.entries(groups).map(([group, teams]) => (
          <div key={group} style={styles.group}>
            <h3 style={styles.groupTitle}>Group {group}</h3>
            <div style={styles.teamList}>
              {rankings[group].map((team, idx) => {
                const badge = getPositionBadge(group, team)
                const pts = groupPoints[group]?.[team] || 0

                return (
                  <div key={team} style={{
                    ...styles.teamRow,
                    borderLeft: `3px solid ${badge.color}`,
                    background: badge.bg,
                  }}>
                    <div style={styles.positionBadge}>
                      <span style={{ ...styles.badgeText, color: badge.color }}>
                        {badge.label}
                      </span>
                    </div>
                    <span style={styles.teamName}>
                      {flags[team] || ''} {team}
                    </span>
                    <div style={styles.pointsControl}>
                      <input
                        type="number"
                        min="0"
                        max="9"
                        value={pts}
                        onChange={(e) => setPoints(group, team, e.target.value)}
                        style={styles.pointsInput}
                      />
                      <span style={styles.ptsLabel}>pts</span>
                    </div>
                  </div>
                )
              })}
            </div>
            {groupPoints[group] && Object.values(groupPoints[group]).some(v => v > 0) && (
              <div style={styles.groupDone}>Group {group} ranked</div>
            )}
          </div>
        ))}
      </div>

      <div style={styles.submitArea}>
        <button
          onClick={handleSubmit}
          disabled={!allGroupsValid || saving}
          style={{
            ...styles.submitButton,
            opacity: !allGroupsValid || saving ? 0.4 : 1,
            cursor: !allGroupsValid || saving ? 'not-allowed' : 'pointer',
          }}
        >
          {saving ? 'Saving...' :
            allGroupsValid ? 'Continue to Third Place Selection' :
            `Set points for all groups (${completedCount}/12)`}
        </button>
      </div>
    </div>
  )
}

const styles = {
  instructions: {
    textAlign: 'center',
    opacity: 0.8,
    marginBottom: '1.5rem',
    maxWidth: '600px',
    marginLeft: 'auto',
    marginRight: 'auto',
    lineHeight: 1.5,
  },
  groups: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '1.2rem',
    maxWidth: '1400px',
    margin: '0 auto',
  },
  group: {
    background: 'rgba(255,255,255,0.04)',
    borderRadius: '12px',
    padding: '1rem',
    border: '1px solid rgba(255,255,255,0.08)',
    transition: 'border-color 0.3s',
  },
  groupTitle: {
    margin: '0 0 0.7rem 0',
    fontSize: '0.9rem',
    opacity: 0.6,
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  teamList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },
  teamRow: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.5rem 0.7rem',
    borderRadius: '6px',
    transition: 'all 0.3s',
  },
  positionBadge: {
    width: '32px',
    textAlign: 'center',
    marginRight: '0.5rem',
    flexShrink: 0,
  },
  badgeText: {
    fontSize: '0.7rem',
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  teamName: {
    fontSize: '0.95rem',
    flex: 1,
  },
  pointsControl: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.3rem',
  },
  pointsInput: {
    width: '42px',
    height: '30px',
    textAlign: 'center',
    background: 'rgba(255,255,255,0.1)',
    border: '1px solid rgba(255,255,255,0.2)',
    borderRadius: '4px',
    color: '#fff',
    fontSize: '0.9rem',
    fontWeight: 'bold',
  },
  ptsLabel: {
    fontSize: '0.7rem',
    opacity: 0.5,
  },
  groupDone: {
    textAlign: 'center',
    fontSize: '0.75rem',
    color: '#4caf50',
    marginTop: '0.5rem',
    fontWeight: 'bold',
  },
  submitArea: {
    textAlign: 'center',
    marginTop: '2rem',
  },
  submitButton: {
    padding: '1rem 3rem',
    fontSize: '1.1rem',
    fontWeight: 'bold',
    background: 'linear-gradient(135deg, #c0c0c0, #808080)',
    color: '#fff',
    border: 'none',
    borderRadius: '50px',
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(192,192,192,0.3)',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
}
