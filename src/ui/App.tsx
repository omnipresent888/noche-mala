import { useEffect, useState } from 'react'
import {
  cards,
  decimal,
  MAX_HAND,
  MAX_HP,
  newGame,
  rules,
  sameTarget,
  SUGAR,
  targets,
  transition,
  type Action,
  type State,
  type Target,
} from '../engine'
import { Icon, Logo, Winter } from './Icons'
import { Board, Boss } from './Board'
import { CardFace, Selection } from './Card'
import { Outcome, Panels, type Panel } from './Sheets'

function Resources({ s, guide }: { s: State; guide: () => void }) {
  return (
    <section className="resources" aria-label="Recursos">
      <div>
        <Icon name="heart" />
        <div>
          <small>Vida</small>
          <b>
            {s.hp}
            <span>/{MAX_HP}</span>
          </b>
        </div>
      </div>
      <div>
        <Icon name="cube" />
        <div>
          <small>Azúcar</small>
          <b>
            {s.sugar}
            <span>/{SUGAR}</span>
          </b>
        </div>
      </div>
      <button onClick={guide}>
        <Icon name="bolt" />
        <div>
          <small>Combo</small>
          <b key={s.multiplier}>x{decimal(s.multiplier)}</b>
        </div>
      </button>
    </section>
  )
}

function seedFromURL() {
  const seed = new URLSearchParams(location.search).get('seed')
  return seed && /^\d+$/.test(seed) ? Number(seed) : 179786
}

export default function App() {
  const [s, setState] = useState(() => newGame(seedFromURL()))
  const [index, select] = useState(-1)
  const [panel, open] = useState<Panel | null>(null)
  const [notice, notify] = useState<string[]>([])
  const selected = s.hand[index]
  const valid = targets(s, index)
  useEffect(() => {
    if (!notice.length) return
    const timeout = setTimeout(() => notify([]), 2000)
    return () => clearTimeout(timeout)
  }, [notice])

  function start(seed = crypto.getRandomValues(new Uint32Array(1))[0]) {
    open(null)
    select(-1)
    notify([])
    setState(newGame(seed))
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(String(s.seed))
      notify(['Semilla copiada'])
    } catch {
      window.prompt('Copia la semilla', String(s.seed))
    }
  }
  function run(action: Action) {
    const next = transition(s, action)
    const lines = next.reactions
      .slice(s.reactions.length)
      .map((key) => rules[key].name + ' +' + decimal(rules[key].bonus) + '×')
    if (next.furious && !s.furious) lines.push('Fase 2 · ¡Furia!')
    if (action.type === 'bell' && next.phase === 'combat') {
      const lost = s.hp - next.hp
      if (lost) lines.push('−' + lost + ' de vida')
    }
    notify(lines)
    setState(next)
    select(-1)
  }
  function tap(target: Target) {
    if (!selected) open('inspect')
    else if (valid.some((t) => sameTarget(t, target))) run({ type: 'play', index, target })
    else notify(['Elige un blanco iluminado'])
  }
  const board = { s, valid, onTap: tap }
  return (
    <>
      <Winter />
      <div className="game">
        <header className="top">
          <button aria-label="Menú" onClick={() => open('menu')}>
            <Icon name="menu" size={21} />
          </button>
          <Logo />
          <button aria-label="Guía de combos" onClick={() => open('guide')}>
            <Icon name="book" size={24} />
          </button>
        </header>
        {s.phase === 'combat' ? (
          <main className="arena">
            <div className="meta">
              <b>
                Acto I <i /> Combate {s.encounter + 1}/4
              </b>
              <button onClick={copy}>
                Semilla {s.seed} <Icon name="copy" size={12} />
              </button>
            </div>
            <Boss {...board} />
            <Board {...board} />
            <Resources s={s} guide={() => open('guide')} />
            <div className="hand-title">
              <b>
                Tu mano{' '}
                <span>
                  {s.hand.length}/{MAX_HAND}
                </span>
              </b>
              <button onClick={() => open('log')}>
                <Icon name="log" size={14} /> Registro <i />
              </button>
            </div>
            <div className={'hand count-' + s.hand.length}>
              {s.hand.map((id, i) => {
                const card = cards[id]
                return (
                  <button
                    key={i}
                    onClick={() => {
                      select(i === index ? -1 : i)
                      notify([])
                    }}
                    aria-pressed={i === index}
                    aria-label={card.name + ', ' + card.cost + ' Azúcar'}
                    className={'card ' + card.family + (targets(s, i).length ? '' : ' unavailable')}
                  >
                    <CardFace id={id} />
                  </button>
                )
              })}
            </div>
            {selected ? (
              <Selection
                s={s}
                id={selected}
                available={!!valid.length}
                cancel={() => select(-1)}
                info={() => open('detail')}
              />
            ) : (
              <div className="actions">
                <button onClick={() => open('pile')} aria-label={'Mazo de robo, ' + s.pile.length}>
                  <Icon name="deck" size={27} />
                  <b>{s.pile.length}</b>
                </button>
                <button className="primary" onClick={() => run({ type: 'bell' })}>
                  <Icon name="bell" size={29} />
                  Tocar campana
                </button>
                <button onClick={() => open('discard')} aria-label={'Descarte, ' + s.discard.length}>
                  <Icon name="discard" size={27} />
                  <b>{s.discard.length}</b>
                </button>
              </div>
            )}
          </main>
        ) : (
          <Outcome
            s={s}
            start={() => start()}
            choose={(card) => run({ type: 'choose', card })}
            copy={copy}
          />
        )}
        {panel && (
          <Panels
            s={s}
            selected={selected}
            panel={panel}
            close={() => open(null)}
            open={open}
            start={start}
          />
        )}
        <div className="notice" role="status">
          {notice.map((line) => (
            <b key={line}>{line}</b>
          ))}
        </div>
      </div>
    </>
  )
}
