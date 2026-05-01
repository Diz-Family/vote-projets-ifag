import { kv } from '@vercel/kv'
export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const projet = searchParams.get('projet')
  const votes = await kv.get('votes') || {}
  const pv = votes[projet] || {}
  const notes = Object.values(pv)
  const total = notes.length
  const moyenne = total > 0 ? Math.round((notes.reduce((a,b) => a+b, 0) / total) * 10) / 10 : 0
  const rep = {}
  notes.forEach(n => { rep[n] = (rep[n] || 0) + 1 })
  return Response.json({ total, moyenne, repartition: rep })
}
