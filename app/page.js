import { cookies } from 'next/headers'
import { GROUPS, FLAGS } from './data'
import GroupStage from './components/group-stage'
import ThirdPlacePicker from './components/third-place-picker'
import ChoiceScreen from './components/choice-screen'
import KnockoutBracket from './components/knockout-bracket'
import SimulationResults from './components/simulation-results'
import Champion from './components/champion'

export const dynamic = 'force-dynamic'

export default async function Home() {
  const cookieStore = await cookies()
  const stateCookie = cookieStore.get('wc-state')
  const state = stateCookie ? JSON.parse(stateCookie.value) : null
  console.log('PAGE RENDER - phase:', state?.phase, 'cookie length:', stateCookie?.value?.length)

  const phase = state?.phase || 'groups'

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>FIFA World Cup 2026 — Preview</h1>
        <p style={styles.subtitle}>
          {phase === 'groups' && 'Pick your group stage results'}
          {phase === 'thirds' && 'Select your advancing 3rd-place teams'}
          {phase === 'choice' && 'Choose your path'}
          {phase === 'knockout' && 'Pick your knockout stage winners'}
          {phase === 'simulation' && 'Monte Carlo Simulation Results'}
          {phase === 'champion' && 'Your Champion!'}
        </p>
        <div style={styles.hostBadge}>
          {FLAGS['United States']} {FLAGS['Mexico']} {FLAGS['Canada']}
        </div>
        <div style={styles.progressBar}>
          {['groups', 'thirds', 'choice', 'knockout/sim', 'champion'].map((step, i) => {
            const phaseIndex = phase === 'groups' ? 0 :
              phase === 'thirds' ? 1 :
              phase === 'choice' ? 2 :
              (phase === 'knockout' || phase === 'simulation') ? 3 : 4
            return (
              <div key={step} style={{
                ...styles.progressStep,
                opacity: i <= phaseIndex ? 1 : 0.3,
                background: i <= phaseIndex
                  ? 'linear-gradient(135deg, #c0c0c0, #808080)'
                  : 'rgba(255,255,255,0.1)',
              }}>
                <span style={styles.progressLabel}>{step}</span>
              </div>
            )
          })}
        </div>
      </header>

      {phase === 'groups' && (
        <GroupStage groups={GROUPS} flags={FLAGS} picks={state?.groupPicks || {}} />
      )}

      {phase === 'thirds' && (
        <ThirdPlacePicker
          thirdPlaceTeams={state.thirdPlaceTeams}
          flags={FLAGS}
          selected={state.selectedThirds || []}
        />
      )}

      {phase === 'choice' && (
        <ChoiceScreen />
      )}

      {phase === 'knockout' && (
        <KnockoutBracket state={state} flags={FLAGS} />
      )}

      {phase === 'simulation' && (
        <SimulationResults results={state.simulationResults} flags={FLAGS} />
      )}

      {phase === 'champion' && (
        <Champion team={state.champion} flag={FLAGS[state.champion]} />
      )}

      <footer style={styles.footer}>
        <p>World Cup 2026 Bracket Picker | SSR with Next.js 14</p>
        {state && (
          <form action="/api/reset" method="POST" style={{ display: 'inline' }}>
            <button type="submit" style={styles.resetButton}>Start Over</button>
          </form>
        )}
      </footer>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #1a0a0a 0%, #2d1616 50%, #0f1460 100%)',
    color: '#fff',
    padding: '2rem',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2.5rem',
    margin: 0,
    background: 'linear-gradient(90deg, #c0c0c0, #e8e8e8, #c0c0c0)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundSize: '200% auto',
    animation: 'shimmer 3s linear infinite',
  },
  subtitle: {
    fontSize: '1.2rem',
    opacity: 0.8,
    marginTop: '0.5rem',
  },
  hostBadge: {
    fontSize: '2rem',
    marginTop: '0.5rem',
    letterSpacing: '0.3rem',
  },
  progressBar: {
    display: 'flex',
    justifyContent: 'center',
    gap: '0.5rem',
    marginTop: '1.5rem',
    flexWrap: 'wrap',
  },
  progressStep: {
    padding: '0.3rem 0.8rem',
    borderRadius: '20px',
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  progressLabel: {
    fontWeight: 'bold',
  },
  footer: {
    textAlign: 'center',
    marginTop: '3rem',
    opacity: 0.5,
    fontSize: '0.85rem',
  },
  resetButton: {
    background: 'none',
    border: '1px solid rgba(255,255,255,0.3)',
    color: 'rgba(255,255,255,0.6)',
    padding: '0.3rem 1rem',
    borderRadius: '4px',
    cursor: 'pointer',
    marginTop: '0.5rem',
    fontSize: '0.8rem',
  },
}
