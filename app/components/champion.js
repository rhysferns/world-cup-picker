'use client'

export default function Champion({ team, flag }) {
  return (
    <div style={styles.container}>
      <div style={styles.confetti}>
        {Array.from({ length: 30 }).map((_, i) => (
          <span key={i} style={{
            ...styles.confettiPiece,
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 3}s`,
            animationDuration: `${2 + Math.random() * 3}s`,
            backgroundColor: ['#d4af37', '#ff4444', '#4caf50', '#2196f3', '#fff', '#9c27b0'][i % 6],
            transform: `rotate(${Math.random() * 360}deg)`,
          }} />
        ))}
      </div>

      <div style={styles.content}>
        <div style={styles.trophy}>&#127942;</div>
        <div style={styles.flag}>{flag}</div>
        <h2 style={styles.team}>{team}</h2>
        <p style={styles.subtitle}>2026 FIFA World Cup Champions</p>
        <div style={styles.stars}>&#9733; &#9733; &#9733;</div>
      </div>
    </div>
  )
}

const styles = {
  container: {
    textAlign: 'center',
    padding: '3rem',
    position: 'relative',
    overflow: 'hidden',
    minHeight: '400px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    position: 'relative',
    zIndex: 1,
    animation: 'bounceIn 0.8s ease-out',
  },
  trophy: {
    fontSize: '6rem',
    marginBottom: '1rem',
    animation: 'pulse 2s infinite',
  },
  flag: {
    fontSize: '5rem',
    marginBottom: '1rem',
    animation: 'bounceIn 1s ease-out 0.3s both',
  },
  team: {
    fontSize: '3rem',
    margin: 0,
    background: 'linear-gradient(90deg, #d4af37, #f5e6a3, #d4af37)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundSize: '200% auto',
    animation: 'shimmer 2s linear infinite, glow 2s ease-in-out infinite',
  },
  subtitle: {
    fontSize: '1.3rem',
    opacity: 0.7,
    marginTop: '0.5rem',
    animation: 'slideUp 0.5s ease-out 0.5s both',
  },
  stars: {
    fontSize: '2rem',
    color: '#d4af37',
    marginTop: '1rem',
    letterSpacing: '0.5rem',
    animation: 'pulse 1.5s infinite',
  },
  confetti: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
    overflow: 'hidden',
  },
  confettiPiece: {
    position: 'absolute',
    width: '10px',
    height: '10px',
    top: '-10px',
    borderRadius: '2px',
    animation: 'fall 3s linear infinite',
  },
}
