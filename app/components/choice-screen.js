'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function ChoiceScreen() {
  const router = useRouter()
  const [loading, setLoading] = useState(null)

  async function handleManual() {
    setLoading('manual')
    await fetch('/api/submit-knockout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'start-manual' }),
    })
    window.location.reload()
  }

  async function handleSimulate() {
    setLoading('simulate')
    await fetch('/api/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    })
    window.location.reload()
  }

  return (
    <div style={styles.container}>
      <div style={styles.cards}>
        <button
          onClick={handleManual}
          disabled={loading !== null}
          style={{
            ...styles.card,
            ...styles.cardManual,
            opacity: loading && loading !== 'manual' ? 0.4 : 1,
          }}
        >
          <div style={styles.cardIcon}>&#9917;</div>
          <h2 style={styles.cardTitle}>Pick Your Bracket</h2>
          <p style={styles.cardDesc}>
            Manually select winners from the Round of 32 through the Final.
            You control every match.
          </p>
          {loading === 'manual' && <span style={styles.loading}>Loading...</span>}
        </button>

        <button
          onClick={handleSimulate}
          disabled={loading !== null}
          style={{
            ...styles.card,
            ...styles.cardSim,
            opacity: loading && loading !== 'simulate' ? 0.4 : 1,
          }}
        >
          <div style={styles.cardIcon}>&#127922;</div>
          <h2 style={styles.cardTitle}>Monte Carlo Simulation</h2>
          <p style={styles.cardDesc}>
            Run 10 simulations weighted by seed strength.
            See which teams win most often across random outcomes.
          </p>
          {loading === 'simulate' && <span style={styles.loading}>Simulating...</span>}
        </button>
      </div>

      <p style={styles.hint}>
        The simulation uses seed-weighted probabilities: group winners have higher chances,
        with probabilities narrowing in later rounds to allow for upsets.
      </p>
    </div>
  )
}

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    textAlign: 'center',
  },
  cards: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1.5rem',
    margin: '2rem 0',
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '2.5rem 1.5rem',
    borderRadius: '16px',
    border: '2px solid rgba(255,255,255,0.1)',
    cursor: 'pointer',
    transition: 'all 0.3s',
    color: '#fff',
    textAlign: 'center',
  },
  cardManual: {
    background: 'linear-gradient(135deg, rgba(76,175,80,0.15), rgba(76,175,80,0.05))',
    borderColor: 'rgba(76,175,80,0.3)',
  },
  cardSim: {
    background: 'linear-gradient(135deg, rgba(33,150,243,0.15), rgba(33,150,243,0.05))',
    borderColor: 'rgba(33,150,243,0.3)',
  },
  cardIcon: {
    fontSize: '4rem',
    marginBottom: '1rem',
  },
  cardTitle: {
    fontSize: '1.3rem',
    margin: '0 0 0.7rem 0',
    color: '#c0c0c0',
  },
  cardDesc: {
    fontSize: '0.9rem',
    opacity: 0.7,
    lineHeight: 1.5,
    margin: 0,
  },
  loading: {
    marginTop: '1rem',
    fontSize: '0.85rem',
    color: '#c0c0c0',
    animation: 'pulse 1s infinite',
  },
  hint: {
    fontSize: '0.8rem',
    opacity: 0.4,
    maxWidth: '600px',
    margin: '1rem auto 0',
    lineHeight: 1.5,
  },
}
