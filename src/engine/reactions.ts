import type { Family } from './cards'
import { lanes, type State, type Body } from './model'
import { clearDead, draw, mapRow, hit, record, replace, strike } from './effects'

type Rule = {
  name: string
  bonus: number
  condition: string
  effect: string
  matches: (s: State) => boolean
  apply: (s: State) => State
}
const pair = (a: Family, b: Family) => (s: State) => s.played.includes(a) && s.played.includes(b)

function affectFoes(s: State, change: (unit: Body) => Body): State {
  return clearDead({
    ...s,
    boss: change(s.boss),
    enemies: mapRow(s.enemies, (e) => ({ ...e, ...change(e) })),
  })
}

export const order = ['caramelo', 'taller', 'choque', 'pinata', 'villancico', 'noche'] as const
export type Reaction = (typeof order)[number]
export const rules: Record<Reaction, Rule> = {
  caramelo: {
    name: 'Caramelo Fundido',
    bonus: 0.75,
    condition: 'Carbón + Azúcar',
    effect: 'Duplica Empacho y añade 2 Brasa a todos los enemigos.',
    matches: pair('CARBON', 'AZUCAR'),
    apply: (s) => affectFoes(s, (e) => ({ ...e, poison: e.poison * 2, burn: e.burn + 2 })),
  },
  taller: {
    name: 'Taller Poseído',
    bonus: 0.75,
    condition: 'Juguete + Espíritu',
    effect: 'Frenesí al aliado más a la derecha o +3 ATQ si ya lo tiene. Roba 1.',
    matches: pair('JUGUETE', 'ESPIRITU'),
    apply: (s) => {
      const i = s.allies[2] ? 2 : s.allies[1] ? 1 : 0
      const ally = s.allies[i]
      if (!ally) return draw(s, 1)
      const boosted = ally.frenzy ? { ...ally, attack: ally.attack + 3 } : { ...ally, frenzy: true }
      return draw({ ...s, allies: replace(s.allies, i, boosted) }, 1)
    },
  },
  choque: {
    name: 'Choque Térmico',
    bonus: 1,
    condition: 'Carbón + Espíritu',
    effect: 'Detona la Escarcha enemiga. Cada carga inflige 4 de daño.',
    matches: pair('CARBON', 'ESPIRITU'),
    apply: (s) => affectFoes(s, (e) => ({ ...hit(e, 4 * e.frost), frost: 0 })),
  },
  pinata: {
    name: 'Piñata Tóxica',
    bonus: 0.75,
    condition: 'Azúcar + Juguete',
    effect: '3 Empacho a todos los enemigos y +2 ATQ a todos tus aliados.',
    matches: pair('AZUCAR', 'JUGUETE'),
    apply: (s) => {
      const allies = mapRow(s.allies, (a) => ({ ...a, attack: a.attack + 2 }))
      return affectFoes({ ...s, allies }, (e) => ({ ...e, poison: e.poison + 3 }))
    },
  },
  villancico: {
    name: 'Villancico Profano',
    bonus: 1.5,
    condition: '3 de la misma familia',
    effect: 'Recupera 1 Azúcar al instante.',
    matches: (s) => s.played.some((f) => s.played.filter((x) => x === f).length >= 3),
    apply: (s) => ({ ...s, sugar: s.sugar + 1 }),
  },
  noche: {
    name: 'Noche Buena Rota',
    bonus: 1,
    condition: '3 aliados + otra reacción',
    effect: 'Cada aliado golpea ya con el 50 % de su ATQ.',
    matches: (s) => s.allies.every(Boolean) && s.reactions.length > 0,
    apply: (s) => lanes.reduce((state, i) => strike(state, i, 0.5), s),
  },
}

export const decimal = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n))

export function react(s: State) {
  for (const key of order) {
    const rule = rules[key]
    if (s.reactions.includes(key) || !rule.matches(s)) continue
    const multiplier = s.multiplier + rule.bonus
    const line = `★ ${rule.name} +${decimal(rule.bonus)}× · ×${decimal(multiplier)}`
    s = rule.apply(record({ ...s, multiplier, reactions: [...s.reactions, key] }, line))
  }
  return s
}
