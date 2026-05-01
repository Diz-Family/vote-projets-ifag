import { kv } from '@vercel/kv'
export async function POST() {
  await kv.set('votes', {})
  await kv.del('projetActif')
  return Response.json({ok: true})
}
