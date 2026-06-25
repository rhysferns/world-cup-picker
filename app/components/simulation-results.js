'use client'

import { useRouter } from 'next/navigation'

export default function SimulationResults({ results, flags }) {
  const router = useRouter()

  if (!results) return <p style={{ textAlign: 'center' }}>No simulation results found.</p>

  const { winCounts, totalSims, mostCommonWinner, winnerPath } = results

  // Sort teams by wins descending
  const sorted = Object.entries(winCounts)
    .sort((a, b) => b[1] - a[1])
    .filter(([, wins]) => wins > 0)

  const maxWins = sorted.length > 0 ? sorted[0][1] : 1

  async function handleSimulateAgain() {
    await fetch('/api/simulate', { method: 'POST' })
    window.location.reload()
  }

  async function handleReset() {
    await fetch('/api/reset', { method: 'POST' })
    window.location.reload()
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.simCount}>{totalSims} Simulations Run</div>
        <p style={styles.subtitle}>
          Results based on seed-weighted Monte Carlo simulation
        </p>
      </div>

      {/* Winner highlight */}
      <div style={styles.winnerBox}>
        <div style={styles.winnerIcon}>&#127942;</div>
        <div style={styles.winnerFlag}>{flags[mostCommonWinner]}</div>
        <h2 style={styles.winnerName}>{mostCommonWinner}</h2>
        <p style={styles.winnerStat}>
          Won {winCounts[mostCommonWinner]} of {totalSims} simulations
          ({Math.round((winCounts[mostCommonWinner] / totalSims) * 100)}%)
        </p>
      </div>

      {/* Bar chart */}
      <div style={styles.chartSection}>
        <h3 style={styles.chartTitle}>Wins by Team</h3>
        <div style={styles.chart}>
          {sorted.map(([team, wins]) => (
            <div key={team} style={styles.chartRow}>
              <div style={styles.chartLabel}>
                <span style={styles.chartFlag}>{flags[team]}</span>
                <span style={styles.chartTeam}>{team}</span>
              </div>
              <div style={styles.barContainer}>
                <div style={{
                  ...styles.bar,
                  width: `${(wins / maxWins) * 100}%`,
                  background: team === mostCommonWinner
                    ? 'linear-gradient(90deg, #c0c0c0, #e8e8e8)'
                    : 'linear-gradient(90deg, #4caf50, #81c784)',
                  animation: 'barGrow 0.8s ease-out',
                }}>
                  <span style={styles.barValue}>{wins}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Winner's path */}
      {winnerPath && winnerPath.length > 0 && (
        <div style={styles.pathSection}>
          <h3 style={styles.pathTitle}>
            {flags[mostCommonWinner]} {mostCommonWinner}&apos;s Path (most common run)
          </h3>
          <div style={styles.pathSteps}>
            {winnerPath.map((step, i) => (
              <div key={i} style={styles.pathStep}>
                <div style={styles.pathRound}>{step.round}</div>
                <div style={styles.pathMatchup}>
                  {flags[step.winner]} <strong>{step.winner}</strong>
                  {' beat '}
                  {flags[step.loser]} {step.loser}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div style={styles.actions}>
        <button onClick={handleSimulateAgain} style={styles.simButton}>
          &#127922; Simulate Again
        </button>
        <button onClick={handleReset} style={styles.resetBtn}>
          Start Over
        </button>
      </div>
    </div>
  )
}

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
  },
  header: {
    textAlign: 'center',
    marginBottom: '1.5rem',
  },
  simCount: {
    fontSize: '0.85rem',
    background: 'rgba(33,150,243,0.2)',
    display: 'inline-block',
    padding: '0.3rem 1rem',
    borderRadius: '20px',
    border: '1px solid rgba(33,150,243,0.3)',
    marginBottom: '0.5rem',
  },
  subtitle: {
    opacity: 0.5,
    fontSize: '0.85rem',
  },
  winnerBox: {
    textAlign: 'center',
    padding: '2rem',
    background: 'linear-gradient(135deg, rgba(192,192,192,0.1), rgba(192,192,192,0.02))',
    borderRadius: '16px',
    border: '2px solid rgba(192,192,192,0.3)',
    marginBottom: '2rem',
  },
  winnerIcon: {
    fontSize: '3rem',
    marginBottom: '0.5rem',
  },
  winnerFlag: {
    fontSize: '4rem',
  },
  winnerName: {
    fontSize: '2rem',
    margin: '0.5rem 0',
    background: 'linear-gradient(90deg, #c0c0c0, #e8e8e8, #c0c0c0)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  winnerStat: {
    opacity: 0.7,
    fontSize: '1rem',
  },
  chartSection: {
    marginBottom: '2rem',
  },
  chartTitle: {
    fontSize: '1rem',
    color: '#c0c0c0',
    marginBottom: '1rem',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },
  chart: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  chartRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.8rem',
  },
  chartLabel: {
    width: '180px',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    flexShrink: 0,
  },
  chartFlag: {
    fontSize: '1.2rem',
  },
  chartTeam: {
    fontSize: '0.85rem',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  barContainer: {
    flex: 1,
    height: '28px',
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: '8px',
    minWidth: '30px',
    transition: 'width 0.8s ease-out',
  },
  barValue: {
    fontSize: '0.75rem',
    fontWeight: 'bold',
    color: '#1a0a0a',
  },
  pathSection: {
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '12px',
    padding: '1.2rem',
    border: '1px solid rgba(255,255,255,0.08)',
    marginBottom: '2rem',
  },
  pathTitle: {
    fontSize: '1rem',
    margin: '0 0 1rem 0',
    color: '#c0c0c0',
  },
  pathSteps: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  pathStep: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    padding: '0.5rem 0.7rem',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '6px',
  },
  pathRound: {
    fontSize: '0.7rem',
    opacity: 0.5,
    width: '50px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  pathMatchup: {
    fontSize: '0.9rem',
  },
  actions: {
    textAlign: 'center',
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  simButton: {
    padding: '1rem 2.5rem',
    fontSize: '1.1rem',
    fontWeight: 'bold',
    background: 'linear-gradient(135deg, #2196f3, #1565c0)',
    color: '#fff',
    border: 'none',
    borderRadius: '50px',
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(33,150,243,0.3)',
  },
  resetBtn: {
    padding: '1rem 2rem',
    fontSize: '0.9rem',
    background: 'none',
    border: '1px solid rgba(255,255,255,0.2)',
    color: 'rgba(255,255,255,0.7)',
    borderRadius: '50px',
    cursor: 'pointer',
  },
}
