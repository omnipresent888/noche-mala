import {
  bosses,
  cards,
  intentions,
  lanes,
  laneNames,
  minions,
  sameTarget,
  type Ally,
  type Body,
  type Enemy,
  type Intent,
  type State,
  type Target,
} from '../engine'
import { Icon, type IconName } from './Icons'

const portraits: IconName[] = ['elf', 'snow', 'jauria', 'capataz']
export const portrait = (s: State) => portraits[s.encounter]
export function Stats({ attack, hp }: { attack: number; hp: number }) {
  return (
    <span className="stats">
      <Icon name="sword" />
      {attack}
      <Icon name="heart" />
      {hp}
    </span>
  )
}

function Conditions({ unit }: { unit: Body }) {
  return (
    <span className="conditions">
      {!!unit.burn && (
        <span aria-label={unit.burn + ' Brasa'}>
          <Icon name="fire" />
          {unit.burn}
        </span>
      )}
      {!!unit.poison && (
        <span aria-label={unit.poison + ' Empacho'}>
          <Icon name="candy" />
          {unit.poison}
        </span>
      )}
      {!!unit.frost && (
        <span aria-label={unit.frost + ' Escarcha'}>
          <Icon name="frio" />
          {unit.frost}
        </span>
      )}
      {'frenzy' in unit && !!unit.frenzy && (
        <span aria-label="Frenesí">
          <Icon name="bolt" />2
        </span>
      )}
    </span>
  )
}
function Forecast({ intent }: { intent: Intent }) {
  switch (intent.kind) {
    case 'strike':
      return (
        <span className="intent strike">
          <Icon name="sword" /> {intent.attack} <Icon name="arrow" />
        </span>
      )
    case 'freeze':
      return (
        <span className="intent freeze">
          <Icon name="frio" />
          Escarcha
        </span>
      )
    case 'summon':
      return (
        <span className="intent summon">
          <Icon name="gift" />+ {intent.id === 'caja' ? 'Caja' : 'Reno'}
        </span>
      )
    default:
      return <span className="intent idle">—</span>
  }
}
function Piece({ unit }: { unit: Ally | Enemy }) {
  return (
    <>
      <Icon className="piece" name={unit.id} />
      <span className="unit-name">
        {unit.id === 'caja' || unit.id === 'jauria' ? minions[unit.id].name : cards[unit.id].name}
      </span>
      <Stats {...unit} />
      <Conditions unit={unit} />
    </>
  )
}

type BoardProps = { s: State; valid: Target[]; onTap: (t: Target) => void }

export function Boss({ s, valid, onTap }: BoardProps) {
  const boss = bosses[s.encounter]
  return (
    <button
      className={'boss ' + (valid.some((t) => t.side === 'boss') ? 'target' : '')}
      onClick={() => onTap({ side: 'boss' })}
    >
      <span className="portrait">
        <Icon name={portrait(s)} />
      </span>
      <span className="boss-info">
        <strong>{boss.name}</strong>
        <span className="health">
          <span className="bar">
            <span style={{ width: (s.boss.hp / boss.hp) * 100 + '%' }} />
          </span>
          <Icon name="heart" />
          <b>
            {s.boss.hp}/{boss.hp}
          </b>
        </span>
        <span className="boss-states">
          {s.furious ? 'FASE 2 · FURIA' : ''}
          <Conditions unit={s.boss} />
        </span>
      </span>
    </button>
  )
}

export function Board({ s, valid, onTap }: BoardProps) {
  const plan = intentions(s)
  function row(side: 'ally' | 'enemy') {
    const hostile = side === 'enemy'
    return (
      <div className={'row ' + side}>
        {lanes.map((lane) => {
          const unit = (hostile ? s.enemies : s.allies)[lane]
          const dest = { side, lane }
          const active = valid.some((t) => sameTarget(t, dest))
          return (
            <button
              key={lane}
              className={'lane ' + (active ? 'target' : '')}
              onClick={() => onTap(dest)}
              disabled={!hostile && !active && !unit}
            >
              <span className="sr">
                {hostile ? 'Enemigo' : 'Ofrenda'} · {laneNames[lane]}
              </span>
              {hostile && <Forecast intent={plan[lane]} />}
              <span className={'slot ' + (unit ? 'occupied' : 'empty')}>
                {unit ? (
                  <Piece unit={unit} />
                ) : (
                  <Icon name={hostile ? 'skull' : 'plus'} size={hostile ? 27 : 19} />
                )}
              </span>
            </button>
          )
        })}
      </div>
    )
  }
  return (
    <section className="field" aria-label="Carriles">
      {row('enemy')}
      <div className="turn">
        <span />
        <b key={s.turn}>TURNO {String(s.turn).padStart(2, '0')}</b>
        <span />
      </div>
      {row('ally')}
    </section>
  )
}
