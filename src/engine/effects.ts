import { cards } from './cards'
import { lanes, laneNames, MAX_HAND, type Body, type Lane, type Row, type State } from './model'
import { shuffle } from './random'

export function replace<T>(row: Row<T>, i: Lane, value: T): Row<T> {
  const result: Row<T> = [...row]
  result[i] = value
  return result
}

export function mapRow<T>(row: Row<T | null>, fn: (unit: T, lane: Lane) => T): Row<T | null> {
  const at = (i: Lane) => (row[i] === null ? null : fn(row[i], i))
  return [at(0), at(1), at(2)]
}

export function record(s: State, line: string): State {
  return { ...s, log: [...s.log, line] }
}

export function draw(s: State, count: number): State {
  let pile = [...s.pile],
    discard = s.discard,
    rng = s.rng
  const hand = [...s.hand]
  for (let i = 0; i < count && hand.length < MAX_HAND; i++) {
    if (!pile.length) {
      if (!discard.length) break
      const shuffled = shuffle(discard, rng)
      pile = shuffled.pile
      rng = shuffled.seed
      discard = []
    }
    hand.push(pile.pop()!)
  }
  return { ...s, hand, pile, discard, rng }
}

export function clearDead(s: State): State {
  for (const i of lanes) {
    const ally = s.allies[i],
      enemy = s.enemies[i]
    if (ally && ally.hp <= 0) {
      s = record(
        { ...s, discard: [...s.discard, ally.id], allies: replace(s.allies, i, null) },
        `${cards[ally.id].name} cae en ${laneNames[i]}.`,
      )
    }
    if (enemy && enemy.hp <= 0) {
      const cancel = s.plan[i].kind === 'strike' && s.plan[i].source === 'minion'
      s = record(
        {
          ...s,
          enemies: replace(s.enemies, i, null),
          plan: cancel ? replace(s.plan, i, { kind: 'idle' }) : s.plan,
        },
        `Enemigo eliminado en ${laneNames[i]}.`,
      )
    }
  }
  return s
}

export const hit = <T extends Body>(target: T, damage: number): T => ({
  ...target,
  hp: Math.max(0, target.hp - damage),
})
export const thaw = <T extends Body>(target: T): T => ({
  ...target,
  frost: Math.max(0, target.frost - 1),
})

export function attackPower(attack: number, frost: number, multiplier = 1) {
  return Math.floor(attack * multiplier * (frost > 0 ? 0.5 : 1))
}

export function strike(s: State, i: Lane, factor: number): State {
  const ally = s.allies[i]
  if (!ally || !s.boss.hp) return s
  const damage = attackPower(ally.attack, ally.frost, factor)
  const enemy = s.enemies[i]
  const blocked = Math.min(damage, enemy?.hp ?? 0)
  return clearDead(
    record(
      {
        ...s,
        allies: replace(s.allies, i, thaw(ally)),
        enemies: enemy ? replace(s.enemies, i, hit(enemy, blocked)) : s.enemies,
        boss: hit(s.boss, damage - blocked),
      },
      `${laneNames[i]} · ${cards[ally.id].name}: ${blocked} a unidad, ${damage - blocked} al jefe.`,
    ),
  )
}

export function tick(s: State): State {
  const log = [...s.log]
  function damage<T extends Body>(unit: T, name: string): T {
    if (!unit.burn && !unit.poison) return unit
    log.push(`${name} · Brasa −${unit.burn}, Empacho −${unit.poison}.`)
    return { ...hit(unit, unit.burn + unit.poison), burn: Math.max(0, unit.burn - 1) }
  }
  return clearDead({
    ...s,
    log,
    boss: damage(s.boss, 'Jefe'),
    enemies: mapRow(s.enemies, (e, i) => damage(e, laneNames[i])),
    allies: mapRow(s.allies, (a) => damage(a, cards[a.id].name)),
  })
}
