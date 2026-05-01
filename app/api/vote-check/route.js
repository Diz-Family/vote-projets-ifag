import { kv } from '@vercel/kv'
export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const projet = searchParams.get('projet')
  const voter = searchParams.get('voter')
  const votes = await kv.get('votes') || {}
  const note = votes[projet]?.[voter]
  return Response.json({ voted: note !== undefined, note: note || null })
}
