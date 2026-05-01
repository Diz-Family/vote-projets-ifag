import { kv } from '@vercel/kv'
export async function GET() {
  return Response.json(await kv.get('projets') || [])
}
export async function POST(request) {
  const data = await request.json()
  const projets = await kv.get('projets') || []
  if (projets.length >= 50) return Response.json({error:'Max 50'}, {status:400})
  projets.push({ id: Date.now().toString(), nom: data.nom, description: data.description || '' })
  await kv.set('projets', projets)
  return Response.json(projets)
}
