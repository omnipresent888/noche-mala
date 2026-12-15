import type { CardId, Family } from './cards'
import type { Reaction } from './reactions'

export const lanes = [0, 1, 2] as const
export const laneNames = ['Izquierda', 'Centro', 'Derecha']
export type Lane = (typeof lanes)[number]
export type Row<T> = [T, T, T]

export const bosses = [
  { name: 'Duende Empacador Trasnochado', hp: 28, tip: 'Invoca Cajas Trampa en carriles libres.' },
  {
    name: 'Muñeco de Nieve con Dientes',
    hp: 36,
    tip: 'Congela aliados y se cura 5 si llega al cierre sin Brasa.',
  },
  {
    name: 'Jauría de Renos con Rabia',
    hp: 44,
    tip: 'Los renos cubren los flancos y vuelven a la carga.',
  },
  {
    name: 'Capataz Cascabel',
    hp: 65,
    tip: 'Añade Hora Extra al mazo. Bajo la mitad de vida anuncia golpes furiosos.',
  },
] as const

export type Body = { hp: number; burn: number; poison: number; frost: number }
export type Ally = Body & { id: CardId; attack: number; frenzy: boolean }
export type MinionId = 'caja' | 'jauria'
export type Enemy = Body & { id: MinionId; attack: number }
export type Intent =
  | { kind: 'strike'; source: 'boss' | 'minion'; attack: number }
  | { kind: 'summon'; id: MinionId }
  | { kind: 'freeze' }
  | { kind: 'idle' }

export type State = {
  seed: number
  rng: number
  phase: 'combat' | 'reward' | 'victory' | 'defeat'
  encounter: number
  turn: number
  hp: number
  sugar: number
  multiplier: number
  boss: Body
  furious: boolean
  allies: Row<Ally | null>
  enemies: Row<Enemy | null>
  plan: Row<Intent>
  deck: CardId[]
  pile: CardId[]
  hand: CardId[]
  discard: CardId[]
  choices: CardId[]
  played: Family[]
  reactions: Reaction[]
  log: string[]
}

export type Target = { side: 'ally' | 'enemy'; lane: Lane } | { side: 'boss' }
export type Action =
  { type: 'play'; index: number; target: Target } | { type: 'bell' } | { type: 'choose'; card: CardId }
export const body = (hp: number): Body => ({ hp, burn: 0, poison: 0, frost: 0 })
export const MAX_HAND = 7
export const MAX_HP = 40
export const SUGAR = 3
export const DRAW = 5
