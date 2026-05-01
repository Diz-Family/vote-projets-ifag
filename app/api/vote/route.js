import { kv } from '@vercel/kv'
export async function POST(request) {
  const { projet, voter, note } = await request.json()
  const votes = await kv.get('votes') || {}
  if (!votes[projet]) votes[projet] = {}
  votes[projet][voter] = note
  await kv.set('votes', votes)
  return Response.json({ok: true})
}
