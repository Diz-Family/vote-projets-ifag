'use client'
import { useState, useEffect, useRef } from 'react'

export default function Home() {
  const [mode, setMode] = useState('loading')
  const [projets, setProjets] = useState([])
  const [projetActif, setProjetActif] = useState(null)
  const [nom, setNom] = useState('')
  const [desc, setDesc] = useState('')
  const [stats, setStats] = useState({total:0, moyenne:0, repartition:{}})
  const [note, setNote] = useState(null)
  const [voted, setVoted] = useState(false)
  const [voterId] = useState('v_' + Math.random().toString(36).substr(2,9))
  const polling = useRef(null)

  useEffect(() => {
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 768
    const p = new URLSearchParams(window.location.search)
    setMode(p.get('mode') === 'vote' || isMobile ? 'voter' : 'admin')
  }, [])

  useEffect(() => {
    if (mode === 'admin') {
      fetchP()
      polling.current = setInterval(() => { fetchA(); if (projetActif) fetchS() }, 2000)
    }
    if (mode === 'voter') polling.current = setInterval(fetchA, 2000)
    return () => clearInterval(polling.current)
  }, [mode, projetActif])

  const fetchP = async () => { const r = await fetch('/api/projets'); setProjets(await r.json()) }
  const fetchA = async () => {
    const r = await fetch('/api/actif'); const d = await r.json(); setProjetActif(d)
    if (mode === 'voter' && d) {
      const v = await fetch('/api/vote-check?projet='+d.id+'&voter='+voterId)
      const vd = await v.json()
      if (vd.voted) { setVoted(true); setNote(vd.note) }
      else { setVoted(false); setNote(null) }
    }
  }
  const fetchS = async () => {
    if (!projetActif) return
    const r = await fetch('/api/stats?projet='+projetActif.id); setStats(await r.json())
  }

  const s = { maxW:'500px', m:'0 auto', p:'16px' }
  const card = { bg:'#fff', p:'20px', br:'16px', mb:'16px' }
  const btn = { w:'100%', p:'14px', bd:'none', br:'12px', fs:'1.1em', fw:'bold', cursor:'pointer', mb:'8px' }

  if (mode === 'voter') return (
    <div>
      <div style={{bg:'linear-gradient(135deg,#6C5CE7,#A29BFE)',color:'#fff',p:'16px',textAlign:'center',fs:'1.3em',fw:'bold'}}>📱 Vote Étudiant</div>
      <div style={s}>
        {!projetActif ? (
          <div style={{...card,textAlign:'center',p:'50px'}}><div style={{fontSize:'4em'}}>⏳</div><h2>En attente...</h2></div>
        ) : (
          <div>
            <div style={{bg:'#00B894',color:'#fff',p:'24px',br:'16px',textAlign:'center',mb:'16px'}}><h2>{projetActif.nom}</h2></div>
            <div style={{...card,textAlign:'center'}}>
              <p style={{fw:'bold'}}>Votre note :</p>
              <div style={{display:'flex',justifyContent:'center',gap:'12px',m:'20px 0'}}>
                {[5,4,3,2,1].map(n => <span key={n} onClick={() => !voted && setNote(n)} style={{fontSize:'2.8em',cursor:voted?'default':'pointer',color:note&&n<=note?'#FFD700':'#ddd'}}>★</span>)}
              </div>
              <button onClick={async () => {
                await fetch('/api/vote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({projet:projetActif.id,voter:voterId,note})})
                setVoted(true)
              }} style={{...btn,bg:voted||!note?'#ccc':'#00B894',color:'#fff'}} disabled={!note||voted}>
                {voted ? `✅ ${note}⭐` : note ? `Voter ${note}⭐` : 'Choisissez'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div>
      <div style={{bg:'linear-gradient(135deg,#6C5CE7,#A29BFE)',color:'#fff',p:'16px',textAlign:'center',fs:'1.3em',fw:'bold'}}>📊 Vote Projets</div>
      <div style={{maxW:'700px',m:'0 auto',p:'16px'}}>
        <div style={{...card,textAlign:'center'}}>
          <h2>📌 Projet en cours</h2>
          {projetActif ? (
            <div>
              <div style={{bg:'#00B894',color:'#fff',p:'20px',br:'12px',mb:'12px'}}><h2>{projetActif.nom}</h2></div>
              <div style={{display:'grid',gtc:'1fr 1fr',gap:'12px'}}>
                <div style={{bg:'#f5f5f5',p:'16px',br:'12px',textAlign:'center'}}><div>Votes</div><div style={{fontSize:'2em',fw:'bold',color:'#6C5CE7'}}>{stats.total}</div></div>
                <div style={{bg:'#f5f5f5',p:'16px',br:'12px',textAlign:'center'}}><div>Moyenne</div><div style={{fontSize:'2em',fw:'bold',color:'#6C5CE7'}}>{stats.moyenne||'-'}</div></div>
              </div>
              <div style={{textAlign:'center',mt:'12px'}}>
                ⭐5:<b>{stats.repartition?.[5]||0}</b> ⭐4:<b>{stats.repartition?.[4]||0}</b> ⭐3:<b>{stats.repartition?.[3]||0}</b> ⭐2:<b>{stats.repartition?.[2]||0}</b> ⭐1:<b>{stats.repartition?.[1]||0}</b>
              </div>
            </div>
          ) : <p style={{color:'#999',p:'30px'}}>Aucun projet sélectionné</p>}
        </div>
        <div style={card}>
          <h2>➕ Ajouter</h2>
          <input value={nom} onChange={e => setNom(e.target.value)} placeholder="Nom" style={{w:'100%',p:'12px',bd:'2px solid #ddd',br:'10px',fs:'1em',mb:'8px',boxSizing:'border-box'}} />
          <input value={desc} onChange={e => setDesc(e.target.value)} placeholder="Description" style={{w:'100%',p:'12px',bd:'2px solid #ddd',br:'10px',fs:'1em',mb:'8px',boxSizing:'border-box'}} />
          <button onClick={async () => {
            if(!nom.trim()) return alert('Nom requis')
            await fetch('/api/projets',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nom:nom.trim(),description:desc.trim()})})
            setNom(''); setDesc(''); fetchP()
          }} style={{...btn,bg:'#6C5CE7',color:'#fff'}}>Ajouter</button>
        </div>
        <div style={card}>
          <h2>📋 Projets ({projets.length}/50)</h2>
          {projets.map(p => (
            <div key={p.id} onClick={() => fetch('/api/actif',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:p.id})}).then(() => {fetchA();fetchP()})} style={{p:'14px',bd:'2px solid '+(projetActif?.id===p.id?'#00B894':'#ddd'),br:'12px',mb:'8px',cursor:'pointer',display:'flex',justifyContent:'space-between',bg:projetActif?.id===p.id?'#e6fff5':'#fff'}}>
              <div><strong>{p.nom}</strong></div>
              <span onClick={e => {e.stopPropagation();fetch('/api/projets/'+p.id,{method:'DELETE'}).then(() => {fetchP();fetchA()})}} style={{color:'red',fontSize:'1.5em',cursor:'pointer'}}>×</span>
            </div>
          ))}
        </div>
        <button onClick={async () => {if(confirm('Reset ?')){await fetch('/api/reset',{method:'POST'});fetchP();setProjetActif(null)}}} style={{...btn,bg:'#FF6B6B',color:'#fff'}}>🗑️ Reset</button>
      </div>
    </div>
  )
}
