import { useEffect, useState } from 'react'
import { Play, RotateCcw } from 'lucide-react'
import { byId } from './data/clubs'
import { standings } from './engine/standingsEngine'
import { fullSet } from './engine/dominoEngine'
import { load, newGame, save, simulateRound, reset } from './engine/gameEngine'
import type { GameState } from './types'

const Badge = ({ id }: { id: string }) => <span className="badge">{byId(id).name.slice(0,2).toUpperCase()}</span>
export default function App() {
  const [g, setG] = useState<GameState>(() => load() ?? newGame())
  useEffect(() => save(g), [g])
  const done = g.matches.every(m => m.hg !== undefined)
  const used = new Set(g.domino.history.filter(h => h.cycle === g.domino.cycle).map(h => h.stone.join('')))
  const last = g.domino.history.at(-1)?.stone.join('')
  const next = g.matches.filter(m => m.round === g.round && m.hg === undefined)
  return <div className="app">
    <aside><h1>BRASILEIRÃO<br/>SIMULATOR</h1><nav><a className="on">Série B · Grupos</a><a>Série A</a><a>Clubes</a><a>Histórico</a></nav></aside>
    <main>
      <header><div><small>Temporada {g.season} · Série B</small><h2>Fase de grupos · Rodada {Math.min(g.round,5)}/5</h2></div>
        <div className="actions"><button disabled={done} onClick={() => setG(simulateRound(g))}><Play size={14}/> Simular rodada</button>
        <button className="ghost" onClick={() => { if (confirm('Reiniciar carreira?')) { reset(); setG(newGame()) } }}><RotateCcw size={14}/></button></div></header>
      <div className="grid">
        {(['A','B'] as const).map(k => <section key={k}><h3>Grupo {k}</h3>
          <table><thead><tr><th>#</th><th>Clube</th><th>P</th><th>J</th><th>V</th><th>E</th><th>D</th><th>GP</th><th>GC</th><th>SG</th></tr></thead><tbody>
          {standings(g.groups[k], g.matches.filter(m => m.group === k), g.tiebreak).map((r,i) =>
            <tr key={r.id} className={i<2?'up':i===4?'down':''}><td>{i+1}</td><td><Badge id={r.id}/>{byId(r.id).name}</td><td><b>{r.p}</b></td><td>{r.j}</td><td>{r.v}</td><td>{r.e}</td><td>{r.d}</td><td>{r.gf}</td><td>{r.ga}</td><td>{r.gd}</td></tr>)}
          </tbody></table></section>)}
        <section><h3>Partidas</h3>{g.matches.filter(m => m.round === Math.min(g.round, 5) || m.round === g.round-1).sort((a,b)=>b.round-a.round).map(m =>
          <div className="match" key={m.id}><span>{byId(m.home).name}</span><b>{m.hg === undefined ? '×' : `${m.hg} × ${m.ag}`}</b><span>{byId(m.away).name}</span><em>{m.stone ? m.stone.join('|') : ''}</em></div>)}
          {next.length === 0 && !done && <p>Rodada concluída.</p>}</section>
        <section><h3>Central do dominó · ciclo {g.domino.cycle} · {g.domino.stock.length} restantes</h3>
          <div className="stones">{fullSet().map(s => { const k = s.join(''); return <div key={k} className={`stone ${used.has(k)?'used':''} ${last===k?'last':''}`}>{s[0]}<i/>{s[1]}</div> })}</div></section>
      </div>
    </main></div>
}
