import { cards, spellAmount, type CardId, type Family, type State } from '../engine'
import { Icon, familyIcon } from './Icons'
import { Stats } from './Board'

const names: Record<Family, string> = {
  CARBON: 'Carbón',
  AZUCAR: 'Azúcar',
  JUGUETE: 'Juguete',
  ESPIRITU: 'Espíritu',
  MALDICION: 'Maldición',
}
const effects = { damage: 'daño', burn: 'Brasa', poison: 'Empacho', frost: 'Escarcha', buff: 'ATQ' }

export function CardFace({ id }: { id: CardId }) {
  const card = cards[id]
  return (
    <>
      <span className="card-top">
        <b>{card.kind === 'curse' ? '–' : card.cost}</b>
        <Icon name={familyIcon[card.family]} />
      </span>
      <Icon className="art" name={id} />
      <strong>{card.name}</strong>
      {card.kind === 'unit' ? (
        <Stats {...card} />
      ) : (
        <span className="kind">{card.kind === 'curse' ? 'Basura' : 'Hechizo'}</span>
      )}
    </>
  )
}
export function CardText({ id }: { id: CardId }) {
  const card = cards[id]
  return (
    <span className={card.family + ' description'}>
      <b>{card.name}</b>
      <small>
        {names[card.family]} ·{' '}
        {card.kind === 'unit' ? 'Unidad' : card.kind === 'spell' ? 'Hechizo' : 'Injugable'} · {card.cost}{' '}
        Azúcar
      </small>
      <span>{card.text}</span>
    </span>
  )
}
export function instruction(s: State, id: CardId, hasTargets: boolean) {
  const card = cards[id]
  if (card.kind === 'curse') return card.text
  if (s.sugar < card.cost) return 'Falta Azúcar'
  if (card.kind === 'unit') return hasTargets ? 'Toca un carril libre' : 'Sin carriles libres'
  if (!hasTargets) return 'Falta un aliado en mesa'
  const aim = card.effect === 'buff' ? 'aliado' : 'enemigo o jefe'
  return `${spellAmount(s, card)} ${effects[card.effect]} · Toca ${aim}`
}
export function Selection({
  s,
  id,
  available,
  info,
  cancel,
}: {
  s: State
  id: CardId
  available: boolean
  info: () => void
  cancel: () => void
}) {
  const card = cards[id]
  return (
    <div className={card.family + ' selection'}>
      <button className="info" onClick={info} aria-label="Ver carta">
        i
      </button>
      <div aria-live="polite">
        <b>
          {names[card.family]} · {card.name}
        </b>
        <span>{instruction(s, id, available)}</span>
      </div>
      <button onClick={cancel} aria-label="Cancelar">
        <Icon name="close" />
      </button>
    </div>
  )
}
