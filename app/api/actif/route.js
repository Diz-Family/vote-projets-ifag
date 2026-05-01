import { kv } from '@vercel/kv'
export async function GET() {
  return Response.json(await kv.get('projetActif') || null)
}
export async function POST(request) {
  const data = await request.json()
  if (data.id) {
    const projets = await kv.get('projets') || []
    await kv.set('projetActif', projets.find(p => p.id === data.id) || null)
  } else {
    await kv.del('projetActif')
  }
  return Response.json({ok: true})
}
