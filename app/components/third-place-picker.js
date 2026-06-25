'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

// Client-side mirror of THIRD_PLACE_SLOTS for preview
const THIRD_PLACE_SLOTS = {
  1: { match: 74, facesGroupWinner: 'E' },
  2: { match: 77, facesGroupWinner: 'I' },
  3: { match: 79, facesGroupWinner: 'A' },
  4: { match: 80, facesGroupWinner: 'L' },
  5: { match: 81, facesGroupWinner: 'D' },
  6: { match: 82, facesGroupWinner: 'G' },
  7: { match: 85, facesGroupWinner: 'B' },
  8: { match: 87, facesGroupWinner: 'K' },
}

/**
 * Client-side preview of FIFA slot assignment.
 * Same algorithm as server: sort by group, assign avoiding same-group conflicts.
 */
function computeSlotAssignment(selectedTeams, thirdPlaceTeams) {
  if (selectedTeams.length === 0) return {}

  const teamToGroup = {}
  for (const { team, group } of thirdPlaceTeams) {
    teamToGroup[team] = group
  }

  const sortedTeams = [...selectedTeams].sort(
    (a, b) => (teamToGroup[a] || '').localeCompare(teamToGroup[b] || '')
  )

  const slots = Object.entries(THIRD_PLACE_SLOTS).map(([slot, info]) => ({
    slot: parseInt(slot),
    facesGroupWinner: info.facesGroupWinner,
    assignedTeam: null,
  }))

  const assignments = {}
  const assigned = new Set()

  for (const team of sortedTeams) {
    const teamGroup = teamToGroup[team]
    const validSlot = slots.find(
      (s) => !s.assignedTeam && s.facesGroupWinner !== teamGroup
    )
    if (validSlot) {
      validSlot.assignedTeam = team
      assignments[validSlot.slot] = team
      assigned.add(team)
    }
  }

  const remainingTeams = sortedTeams.filter((t) => !assigned.has(t))
  const remainingSlots = slots.filter((s) => !s.assignedTeam)
  for (let i = 0; i < remainingTeams.length; i++) {
    if (remainingSlots[i]) {
      assignments[remainingSlots[i].slot] = remainingTeams[i]
    }
  }

  return assignments
}

export default function ThirdPlacePicker({ thirdPlaceTeams, flags, selected }) {
  // thirdPlaceTeams: array of {team, group} for all 12 third-place teams
  // selected: array of team names (unordered), max length 8
  const [selectedTeams, setSelectedTeams] = useState(selected || [])
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  function toggleTeam(team) {
    setSelectedTeams((prev) => {
      if (prev.includes(team)) {
        return prev.filter((t) => t !== team)
      }
      if (prev.length >= 8) return prev
      return [...prev, team]
    })
  }

  const isComplete = selectedTeams.length === 8

  // Compute slot assignment preview
  const slotAssignment = computeSlotAssignment(selectedTeams, thirdPlaceTeams)
  // Invert: team -> slot number
  const teamToSlot = {}
  for (const [slot, team] of Object.entries(slotAssignment)) {
    teamToSlot[team] = parseInt(slot)
  }

  async function handleSubmit() {
    if (!isComplete) return
    setSaving(true)
    await fetch('/api/submit-thirds', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ selectedThirds: selectedTeams }),
    })
    window.location.reload()
  }

  return (
    <div style={styles.container}>
      <p style={styles.instructions}>
        Below are the 12 third-place teams from your group picks.
        Select <strong>8</strong> to advance. FIFA rules will automatically assign
        each team to a bracket slot (avoiding same-group matchups).
      </p>

      <div style={styles.columns}>
        {/* Available teams */}
        <div style={styles.panel}>
          <h3 style={styles.panelTitle}>Third-Place Teams (select 8)</h3>
          <div style={styles.teamGrid}>
            {thirdPlaceTeams.map(({ team, group }) => {
              const isSelected = selectedTeams.includes(team)
              return (
                <button
                  key={team}
                  onClick={() => toggleTeam(team)}
                  style={{
                    ...styles.teamCard,
                    ...(isSelected ? styles.teamCardSelected : {}),
                    opacity: !isSelected && selectedTeams.length >= 8 ? 0.4 : 1,
                    cursor: !isSelected && selectedTeams.length >= 8 ? 'not-allowed' : 'pointer',
                  }}
                >
                  <span style={styles.teamFlag}>{flags[team]}</span>
                  <span style={styles.teamLabel}>{team}</span>
                  <span style={styles.groupLabel}>Grp {group}</span>
                  {isSelected && (
                    <span style={styles.checkmark}>&#10003;</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>

        {/* Slot assignment preview */}
        <div style={styles.panel}>
          <h3 style={styles.panelTitle}>Bracket Slot Assignment (FIFA Rules)</h3>
          {selectedTeams.length === 0 && (
            <p style={styles.emptyHint}>Click teams on the left to select them</p>
          )}
          <div style={styles.slotList}>
            {Object.entries(THIRD_PLACE_SLOTS).map(([slot, info]) => {
              const team = slotAssignment[parseInt(slot)]
              return (
                <div key={slot} style={styles.slotItem}>
                  <span style={styles.slotNumber}>Slot {slot}</span>
                  <span style={styles.slotVs}>vs {info.facesGroupWinner}1</span>
                  {team ? (
                    <>
                      <span style={styles.slotFlag}>{flags[team]}</span>
                      <span style={styles.slotName}>{team}</span>
                    </>
                  ) : (
                    <span style={styles.slotEmpty}>---</span>
                  )}
                </div>
              )
            })}
          </div>
          <p style={styles.slotInfo}>
            Teams are assigned to avoid facing their own group winner.
            Sorted alphabetically by group, then placed in first valid slot.
          </p>
        </div>
      </div>

      <div style={styles.submitArea}>
        <button
          onClick={handleSubmit}
          disabled={!isComplete || saving}
          style={{
            ...styles.submitButton,
            opacity: !isComplete || saving ? 0.4 : 1,
            cursor: !isComplete || saving ? 'not-allowed' : 'pointer',
          }}
        >
          {saving ? 'Building bracket...' :
            isComplete ? 'Confirm Third-Place Selections' :
            `Select ${8 - selectedTeams.length} more team${8 - selectedTeams.length !== 1 ? 's' : ''}`}
        </button>
      </div>
    </div>
  )
}

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  instructions: {
    textAlign: 'center',
    opacity: 0.8,
    marginBottom: '1.5rem',
    lineHeight: 1.6,
    maxWidth: '700px',
    marginLeft: 'auto',
    marginRight: 'auto',
  },
  columns: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1.5rem',
  },
  panel: {
    background: 'rgba(255,255,255,0.04)',
    borderRadius: '12px',
    padding: '1.2rem',
    border: '1px solid rgba(255,255,255,0.08)',
  },
  panelTitle: {
    margin: '0 0 1rem 0',
    fontSize: '1rem',
    color: '#c0c0c0',
    textAlign: 'center',
  },
  teamGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: '0.5rem',
  },
  teamCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '0.7rem 0.5rem',
    background: 'rgba(255,255,255,0.05)',
    border: '2px solid rgba(255,255,255,0.1)',
    borderRadius: '8px',
    color: '#fff',
    cursor: 'pointer',
    transition: 'all 0.2s',
    position: 'relative',
    gap: '0.2rem',
  },
  teamCardSelected: {
    background: 'rgba(76,175,80,0.15)',
    borderColor: '#4caf50',
  },
  teamFlag: {
    fontSize: '1.5rem',
  },
  teamLabel: {
    fontSize: '0.8rem',
    textAlign: 'center',
  },
  groupLabel: {
    fontSize: '0.65rem',
    opacity: 0.5,
  },
  checkmark: {
    position: 'absolute',
    top: '4px',
    right: '6px',
    fontSize: '0.75rem',
    background: '#4caf50',
    borderRadius: '10px',
    padding: '1px 5px',
    fontWeight: 'bold',
  },
  slotList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },
  slotItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.5rem 0.7rem',
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '6px',
    border: '1px solid rgba(255,255,255,0.1)',
  },
  slotNumber: {
    fontWeight: 'bold',
    color: '#c0c0c0',
    width: '50px',
    fontSize: '0.85rem',
  },
  slotVs: {
    fontSize: '0.75rem',
    opacity: 0.6,
    width: '45px',
  },
  slotFlag: {
    fontSize: '1.2rem',
  },
  slotName: {
    flex: 1,
    fontSize: '0.9rem',
  },
  slotEmpty: {
    flex: 1,
    fontSize: '0.9rem',
    opacity: 0.3,
    fontStyle: 'italic',
  },
  emptyHint: {
    textAlign: 'center',
    opacity: 0.4,
    fontStyle: 'italic',
  },
  slotInfo: {
    fontSize: '0.7rem',
    opacity: 0.5,
    marginTop: '1rem',
    textAlign: 'center',
    lineHeight: 1.4,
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
    boxShadow: '0 4px 15px rgba(192,192,192,0.3)',
    transition: 'transform 0.2s',
  },
}
