'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function GroupStage({ groups, flags, picks }) {
  const [groupPicks, setGroupPicks] = useState(picks)
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  function pickTeam(group, position, team) {
    setGroupPicks((prev) => {
      const current = prev[group] || { first: null, second: null, third: null }
      const updated = { ...current }
      // Clear this team from any other position it held
      if (position === 'first') {
        updated.first = team
        if (updated.second === team) updated.second = null
        if (updated.third === team) updated.third = null
      } else if (position === 'second') {
        updated.second = team
        if (updated.first === team) updated.first = null
        if (updated.third === team) updated.third = null
      } else {
        updated.third = team
        if (updated.first === team) updated.first = null
        if (updated.second === team) updated.second = null
      }
      return { ...prev, [group]: updated }
    })
  }

  const allGroupsPicked = Object.keys(groups).every(
    (g) => groupPicks[g]?.first && groupPicks[g]?.second && groupPicks[g]?.third
  )

  const completedCount = Object.keys(groups).filter(
    (g) => groupPicks[g]?.first && groupPicks[g]?.second && groupPicks[g]?.third
  ).length

  async function handleSubmit() {
    if (!allGroupsPicked) return
    setSaving(true)
    await fetch('/api/submit-groups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ groupPicks }),
    })
    window.location.reload()
    setSaving(false)
  }

  return (
    <div>
      <p style={styles.instructions}>
        For each group, pick <strong>1st</strong>, <strong>2nd</strong>, and <strong>3rd</strong> place.
        Top 2 advance automatically. You will then choose which 8 third-place teams qualify.
      </p>

      <div style={styles.groups}>
        {Object.entries(groups).map(([group, teams]) => (
          <div key={group} style={styles.group}>
            <h3 style={styles.groupTitle}>Group {group}</h3>
            <div style={styles.teamList}>
              {teams.map((team) => {
                const pick = groupPicks[group] || {}
                const position =
                  pick.first === team ? '1st' :
                  pick.second === team ? '2nd' :
                  pick.third === team ? '3rd' : null

                return (
                  <div key={team} style={{
                    ...styles.teamRow,
                    ...(position ? styles.teamRowSelected : {}),
                  }}>
                    <span style={styles.teamName}>
                      {flags[team] || ''} {team}
                    </span>
                    <div style={styles.positionButtons}>
                      {['first', 'second', 'third'].map((pos, i) => (
                        <button
                          key={pos}
                          onClick={() => pickTeam(group, pos, team)}
                          style={{
                            ...styles.posBtn,
                            ...(position === ['1st', '2nd', '3rd'][i] ? styles.posBtnActive : {}),
                            ...(position === ['1st', '2nd', '3rd'][i] ? styles[`pos${i + 1}Active`] : {}),
                          }}
                          title={`Pick as ${['1st', '2nd', '3rd'][i]} place`}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
            {groupPicks[group]?.first && groupPicks[group]?.second && groupPicks[group]?.third && (
              <div style={styles.groupDone}>Group {group} complete</div>
            )}
          </div>
        ))}
      </div>

      <div style={styles.submitArea}>
        <button
          onClick={handleSubmit}
          disabled={!allGroupsPicked || saving}
          style={{
            ...styles.submitButton,
            opacity: !allGroupsPicked || saving ? 0.4 : 1,
            cursor: !allGroupsPicked || saving ? 'not-allowed' : 'pointer',
          }}
        >
          {saving ? 'Saving...' :
            allGroupsPicked ? 'Continue to Third Place Selection' :
            `Pick all groups (${completedCount}/12)`}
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
    justifyContent: 'space-between',
    padding: '0.5rem 0.7rem',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '6px',
    transition: 'background 0.2s',
  },
  teamRowSelected: {
    background: 'rgba(255,255,255,0.07)',
  },
  teamName: {
    fontSize: '0.95rem',
  },
  positionButtons: {
    display: 'flex',
    gap: '0.3rem',
  },
  posBtn: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    border: '1px solid rgba(255,255,255,0.2)',
    background: 'transparent',
    color: 'rgba(255,255,255,0.5)',
    fontSize: '0.75rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s',
  },
  posBtnActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  pos1Active: {
    background: '#d4af37',
    borderColor: '#d4af37',
    boxShadow: '0 0 8px rgba(212,175,55,0.4)',
  },
  pos2Active: {
    background: '#8a8a8a',
    borderColor: '#8a8a8a',
    boxShadow: '0 0 8px rgba(138,138,138,0.4)',
  },
  pos3Active: {
    background: '#a0522d',
    borderColor: '#a0522d',
    boxShadow: '0 0 8px rgba(160,82,45,0.4)',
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
    background: 'linear-gradient(135deg, #d4af37, #b8860b)',
    color: '#fff',
    border: 'none',
    borderRadius: '50px',
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(212,175,55,0.3)',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
}
