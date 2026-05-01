export const metadata = { title: 'Vote Projets' }
export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body style={{margin:0, fontFamily:'Arial, sans-serif', background:'#f0f2f5'}}>
        {children}
      </body>
    </html>
  )
}
