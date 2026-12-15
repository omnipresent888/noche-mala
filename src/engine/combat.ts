import { cards, rewardPool, starter, type Card, type CardId } from './cards'
import { clearDead, draw, hit, record, replace, strike, tick } from './effects'
import { act, plan, spawn } from './enemies'
import {
  body,
  bosses,
  DRAW,
  lanes,
  MAX_HP,
  SUGAR,
  type Action,
  type Body,
  type State,
  type Target,
} from './model'
import { shuffle } from './random'
import { react } from './reactions'

function openTurn(s: State): State {
  const turn = s.turn + 1
  const next = { ...s, turn, sugar: SUGAR, multiplier: 1, reactions: [], played: [] }
  return draw(record({ ...next, plan: plan(next) }, `Turno ${turn} · ${s.hp} de vida.`), DRAW)
}

function battle(
  seed: number,
  rng: number,
  encounter: number,
  hp: number,
  deck: CardId[],
  history: string[],
): State {
  const boss = bosses[encounter]
  const log = [...history, `Combate ${encounter + 1} · ${boss.name}`]
  if (encounter === 3) {
    deck = [...deck, 'extra']
    log.push('El Capataz añade Hora Extra al mazo.')
  }
  const shuffled = shuffle(deck, rng)
  const s: State = {
    seed,
    rng: shuffled.seed,
    phase: 'combat',
    encounter,
    turn: 0,
    hp,
    deck,
    log,
    pile: shuffled.pile,
    hand: [],
    choices: [],
    discard: [],
    played: [],
    reactions: [],
    sugar: SUGAR,
    multiplier: 1,
    boss: body(boss.hp),
    furious: false,
    allies: [null, null, null],
    enemies: [null, null, null],
    plan: [{ kind: 'idle' }, { kind: 'idle' }, { kind: 'idle' }],
  }
  if (encounter === 0) s.enemies[1] = spawn('caja')
  if (encounter === 2) s.enemies = [spawn('jauria'), null, spawn('jauria')]
  return openTurn(s)
}

export function newGame(seed: number): State {
  return battle(seed >>> 0, seed >>> 0, 0, MAX_HP, [...starter], [])
}

function finish(s: State): State {
  if (s.hp <= 0) return record({ ...s, phase: 'defeat' }, 'Derrota · se acabó tu turno de fábrica.')
  if (s.boss.hp <= 0) {
    s = record(s, `${bosses[s.encounter].name} ha caído.`)
    if (s.encounter === bosses.length - 1) {
      return record({ ...s, phase: 'victory' }, 'Victoria · el sótano ha sido liberado.')
    }
    const { pile, seed } = shuffle(rewardPool, s.rng)
    return { ...s, phase: 'reward', rng: seed, choices: pile.slice(0, 3) }
  }
  if (s.encounter === 3 && !s.furious && s.boss.hp * 2 < bosses[3].hp) {
    return record(
      { ...s, furious: true },
      'Fase 2 · Capataz furioso. El próximo plan golpeará más fuerte.',
    )
  }
  return s
}

export function targets(s: State, index: number): Target[] {
  const card: Card | undefined = cards[s.hand[index]]
  if (s.phase !== 'combat' || !card || card.cost > s.sugar || card.kind === 'curse') return []
  if (card.kind === 'unit' || card.effect === 'buff') {
    return lanes
      .filter((i) => (card.kind === 'unit' ? !s.allies[i] : !!s.allies[i]))
      .map((lane) => ({ side: 'ally', lane }))
  }
  return [
    { side: 'boss' },
    ...lanes.filter((i) => s.enemies[i]).map((lane) => ({ side: 'enemy' as const, lane })),
  ]
}

export function sameTarget(a: Target, b: Target) {
  return a.side === b.side && (a.side === 'boss' || (b.side !== 'boss' && a.lane === b.lane))
}

export function spellAmount(s: State, card: Card) {
  return card.kind === 'spell' ? Math.floor(card.amount * s.multiplier) : 0
}

function play(s: State, index: number, target: Target): State {
  const id = s.hand[index]
  const card: Card = cards[id]
  const amount = spellAmount(s, card)
  s = record(
    {
      ...s,
      sugar: s.sugar - card.cost,
      played: [...s.played, card.family],
      hand: s.hand.filter((_, i) => i !== index),
    },
    `Juegas ${card.name} (−${card.cost} Azúcar).`,
  )
  if (card.kind === 'unit' && target.side === 'ally') {
    const unit = { ...body(card.hp), id, attack: card.attack, frenzy: card.frenzy ?? false }
    s = { ...s, allies: replace(s.allies, target.lane, unit) }
  } else if (card.kind === 'spell') {
    const effect = card.effect
    if (effect === 'buff' && target.side === 'ally') {
      const ally = s.allies[target.lane]!
      s = { ...s, allies: replace(s.allies, target.lane, { ...ally, attack: ally.attack + amount }) }
    } else if (effect !== 'buff') {
      const apply = <T extends Body>(unit: T) =>
        effect === 'damage' ? hit(unit, amount) : { ...unit, [effect]: unit[effect] + amount }
      if (target.side === 'boss') s = { ...s, boss: apply(s.boss) }
      if (target.side === 'enemy')
        s = { ...s, enemies: replace(s.enemies, target.lane, apply(s.enemies[target.lane]!)) }
    }
    s = clearDead({ ...s, discard: [...s.discard, id] })
  }
  return finish(react(s))
}

function bell(s: State): State {
  s = record(s, 'Suena la campana.')
  for (const i of lanes) {
    const attacks = s.allies[i]?.frenzy ? 2 : 1
    for (let j = 0; j < attacks; j++) s = strike(s, i, s.multiplier)
  }
  const wasBurning = s.boss.burn > 0
  if (s.boss.hp) s = tick(s)
  if (s.boss.hp) s = act(s, wasBurning)
  s = finish(s)
  if (s.phase !== 'combat') return s
  return openTurn({
    ...s,
    discard: [...s.discard, ...s.hand.filter((id) => id === 'extra')],
    hand: s.hand.filter((id) => id !== 'extra'),
  })
}

// One deterministic boundary for UI, replay and tests. Illegal actions are no-ops.
export function transition(state: State, action: Action): State {
  if (action.type === 'choose') {
    if (state.phase !== 'reward' || !state.choices.includes(action.card)) return state
    return battle(
      state.seed,
      state.rng,
      state.encounter + 1,
      state.hp,
      [...state.deck, action.card],
      state.log,
    )
  }
  if (state.phase !== 'combat') return state
  if (action.type === 'play' && !targets(state, action.index).some((t) => sameTarget(t, action.target)))
    return state
  return action.type === 'play' ? play(state, action.index, action.target) : bell(state)
}
