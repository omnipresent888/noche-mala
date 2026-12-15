import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  bosses,
  cards,
  decimal,
  intentions,
  laneNames,
  lanes,
  minions,
  order,
  rules,
  type CardId,
  type State,
} from '../engine'
import { Icon } from './Icons'
import { CardFace, CardText } from './Card'
import { portrait, Stats } from './Board'

export type Panel = 'menu' | 'guide' | 'log' | 'pile' | 'discard' | 'inspect' | 'detail' | 'restart'
const titles: Record<Panel, string> = {
  menu: 'Partida',
  guide: 'Cadena de Noche Mala',
  log: 'Registro de combate',
  pile: 'Mazo de robo',
  discard: 'Descarte',
  inspect: 'Intenciones',
  detail: 'Carta',
  restart: 'Nueva partida',
}

function Sheet({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="sheet">
        <header>
          <h2>{title}</h2>
          <button aria-label="Cerrar" onClick={close}>
            <Icon name="close" />
          </button>
        </header>
        <div className="body">{children}</div>
      </div>
    </dialog>
  )
}

function Guide({ s }: { s: State }) {
  return (
    <>
      <p>
        Máximo una vez por reacción y turno. Las familias cuentan en cualquier orden. El multiplicador
        aumenta al instante.
      </p>
      {order.map((id) => {
        const rule = rules[id]
        return (
          <article className={s.reactions.includes(id) ? 'active-rule' : ''} key={id}>
            <b>
              {s.reactions.includes(id) ? '✓ ' : ''}
              {rule.name}
              <em>+{decimal(rule.bonus)}×</em>
            </b>
            <small>{rule.condition}</small>
            {rule.effect}
          </article>
        )
      })}
      <h3>Estados</h3>
      <p>
        Brasa y Empacho infligen sus cargas de daño al cierre. Solo Brasa pierde una carga. Escarcha
        reduce un golpe a la mitad por carga. Frenesí permite dos ataques por campana.
      </p>
    </>
  )
}

function Inspect({ s }: { s: State }) {
  const plan = intentions(s)
  return (
    <>
      <h3>{bosses[s.encounter].name}</h3>
      <p>{bosses[s.encounter].tip}</p>
      {lanes.map((i) => {
        const a = plan[i]
        const unit = s.enemies[i],
          ally = s.allies[i]
        return (
          <article key={i}>
            <b>
              {laneNames[i]} · {unit ? minions[unit.id].name : 'Jefe'}
            </b>
            {a.kind === 'strike' &&
              `Ataque de ${a.attack} contra ${ally ? cards[ally.id].name : 'tu vida'} si nada cambia.`}
            {a.kind === 'summon' && `Invoca ${minions[a.id].name}. Atacará en el turno siguiente.`}
            {a.kind === 'freeze' && 'Aplica 1 Escarcha al aliado de este carril.'}
            {a.kind === 'idle' && 'Sin ataque.'}
            {ally && (
              <span className="ally-info">
                {cards[ally.id].name}
                <Stats {...ally} />
                {ally.frenzy && ' · Frenesí'}
              </span>
            )}
          </article>
        )
      })}
      <p>
        Una ofrenda absorbe el golpe entero. Si eliminas una unidad enemiga antes de que actúe, cancelas
        su ataque.
      </p>
    </>
  )
}
function List({ ids }: { ids: CardId[] }) {
  return ids.length ? (
    ids.map((id, i) => (
      <article className="card-row" key={i}>
        <Icon name={id} size={48} />
        <CardText id={id} />
      </article>
    ))
  ) : (
    <p>Sin cartas.</p>
  )
}

function Restart({ start }: { start: (seed?: number) => void }) {
  const [seed, setSeed] = useState('')
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        start(seed === '' ? undefined : Number(seed))
      }}
    >
      <p>Perderás el progreso actual. Deja el campo vacío para una semilla aleatoria.</p>
      <label>
        Semilla
        <input
          type="number"
          inputMode="numeric"
          placeholder="Aleatoria"
          min="0"
          max="4294967295"
          step="1"
          value={seed}
          onChange={(e) => setSeed(e.target.value)}
        />
      </label>
      <button className="primary">Empezar partida</button>
    </form>
  )
}

type Props = {
  s: State
  panel: Panel
  selected?: CardId
  close: () => void
  open: (p: Panel) => void
  start: (seed?: number) => void
}
export function Panels({ s, panel, selected, close, open, start }: Props) {
  return (
    <Sheet key={panel} title={titles[panel]} close={close}>
      {panel === 'menu' && (
        <>
          <h3>Acto I · El Sótano de Empaque</h3>
          <p>
            Sobrevive a cuatro combates con la misma vida. Cada victoria te permite añadir una carta al
            mazo.
          </p>
          <p>
            Toca una carta y luego un blanco iluminado. Coloca ofrendas abajo, lanza hechizos arriba o
            toca al jefe. Combina familias para multiplicar el daño.
          </p>
          <p>
            La campana resuelve tus golpes de izquierda a derecha. El daño sobrante alcanza al jefe.
            Después se aplican los estados y actúa el enemigo. Conservas la mano y robas hasta 5 cartas,
            con un máximo de 7.
          </p>
          <button className="secondary" onClick={() => open('guide')}>
            Reacciones y estados
          </button>
          <button className="secondary" onClick={() => open('restart')}>
            Nueva partida
          </button>
          <button className="primary" onClick={close}>
            Continuar
          </button>
        </>
      )}
      {panel === 'restart' && <Restart start={start} />}
      {panel === 'guide' && <Guide s={s} />}
      {panel === 'inspect' && <Inspect s={s} />}
      {panel === 'log' && (
        <ol>
          {s.log
            .slice()
            .reverse()
            .map((line, i) => (
              <li className={line.startsWith('★') ? 'highlight' : ''} key={i}>
                {line}
              </li>
            ))}
        </ol>
      )}
      {panel === 'pile' && (
        <>
          <p>
            {s.pile.length} por robar · {s.deck.length} en el mazo total. Orden oculto.
          </p>
          <List ids={[...s.pile].sort()} />
        </>
      )}
      {panel === 'discard' && <List ids={s.discard} />}
      {panel === 'detail' && selected && <List ids={[selected]} />}
    </Sheet>
  )
}

export function Outcome({
  s,
  choose,
  start,
  copy,
}: {
  s: State
  choose: (id: CardId) => void
  start: () => void
  copy: () => void
}) {
  const win = s.phase === 'victory'
  return (
    <main className="outcome">
      <div className="emblem">
        <Icon name={s.phase === 'reward' ? 'caja' : win ? 'bell' : portrait(s)} size={90} />
      </div>
      <small>ACTO I · COMBATE {s.encounter + 1}/4</small>
      {s.phase === 'reward' ? (
        <>
          <h2>Elige 1 de 3 cartas</h2>
          <p>
            Conservas {s.hp} de vida. Añade una carta para enfrentarte a {bosses[s.encounter + 1].name}.
          </p>
          {s.choices.map((id) => (
            <button className="card-row choice" key={id} onClick={() => choose(id)}>
              <span className={cards[id].family + ' card'}>
                <CardFace id={id} />
              </span>
              <CardText id={id} />
            </button>
          ))}
        </>
      ) : (
        <>
          <h2>{win ? 'Victoria' : 'Derrota'}</h2>
          <p>
            {win
              ? 'Capataz Cascabel ha caído. El sótano es libre.'
              : bosses[s.encounter].name + ' te ha tachado de la lista.'}
          </p>
          <p>
            Turno {s.turn} · Semilla {s.seed}
          </p>
          <button className="primary" onClick={start}>
            Nueva partida
          </button>
          <button className="secondary" onClick={copy}>
            Copiar semilla
          </button>
        </>
      )}
    </main>
  )
}
