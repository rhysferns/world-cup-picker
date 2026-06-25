import './globals.css'

export const metadata = {
  title: 'World Cup 2026 Bracket Picker',
  description: 'Pick your 2026 FIFA World Cup bracket - groups to final',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        {children}
      </body>
    </html>
  )
}
