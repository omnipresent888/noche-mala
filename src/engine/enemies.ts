import { attackPower, clearDead, hit, record, replace, thaw } from './effects'
import {
  body,
  bosses,
  lanes,
  laneNames,
  type Enemy,
  type Intent,
  type MinionId,
  type Row,
  type State,
} from './model'

export const minions = {
  caja: { name: 'Caja Trampa', attack: 2, hp: 5 },
  jauria: { name: 'Reno Rabioso', attack: 4, hp: 6 },
}
export function spawn(id: MinionId): Enemy {
  return { ...body(minions[id].hp), attack: minions[id].attack, id }
}

const strike = (attack: number): Intent => ({ kind: 'strike', source: 'boss', attack })
const summon = (id: MinionId): Intent => ({ kind: 'summon', id })

// Announce the plan once. A phase change never silently replaces a visible hit.
export function plan(s: State): Row<Intent> {
  const row: Row<Intent> = [{ kind: 'idle' }, { kind: 'idle' }, { kind: 'idle' }]
  const firstFree = s.enemies.indexOf(null)
  for (const i of lanes) {
    const unit = s.enemies[i]
    if (unit) row[i] = { kind: 'strike', source: 'minion', attack: unit.attack }
    else if (s.encounter === 0) row[i] = i === firstFree && s.turn % 2 === 1 ? summon('caja') : strike(4)
    else if (s.encounter === 1) row[i] = i === s.turn % 3 ? { kind: 'freeze' } : strike(5)
    else if (s.encounter === 2)
      row[i] = i === firstFree && s.enemies.filter(Boolean).length < 2 ? summon('jauria') : strike(6)
    else row[i] = strike(s.furious ? 9 : 5)
  }
  return row
}

// A frozen boss spends one charge per strike, in lane order.
export function intentions(s: State): Row<Intent> {
  let frost = s.boss.frost
  const visible: Row<Intent> = [...s.plan]
  for (const i of lanes) {
    const intent = s.plan[i]
    if (intent.kind !== 'strike') continue
    const charges = intent.source === 'boss' ? frost-- : (s.enemies[i]?.frost ?? 0)
    visible[i] = { ...intent, attack: attackPower(intent.attack, charges) }
  }
  return visible
}

export function act(s: State, wasBurning: boolean): State {
  if (s.encounter === 1 && !wasBurning) {
    const heal = Math.min(5, bosses[1].hp - s.boss.hp)
    s = record(
      { ...s, boss: { ...s.boss, hp: s.boss.hp + heal } },
      `Sin Brasa · el muñeco recupera ${heal} de vida.`,
    )
  }
  const intents = intentions(s)
  for (const i of lanes) {
    const intent = intents[i],
      ally = s.allies[i],
      enemy = s.enemies[i]
    const lane = laneNames[i]
    switch (intent.kind) {
      case 'summon':
        s = record(
          { ...s, enemies: replace(s.enemies, i, spawn(intent.id)) },
          `${lane} · aparece ${minions[intent.id].name}.`,
        )
        break
      case 'freeze':
        if (ally)
          s = record(
            { ...s, allies: replace(s.allies, i, { ...ally, frost: ally.frost + 1 }) },
            `${lane} · +1 Escarcha.`,
          )
        break
      case 'strike': {
        if (intent.source === 'minion' && !enemy) break
        s = clearDead(
          record(
            {
              ...s,
              boss: intent.source === 'boss' ? thaw(s.boss) : s.boss,
              enemies:
                intent.source === 'minion' && enemy ? replace(s.enemies, i, thaw(enemy)) : s.enemies,
              allies: ally ? replace(s.allies, i, hit(ally, intent.attack)) : s.allies,
              hp: ally ? s.hp : Math.max(0, s.hp - intent.attack),
            },
            `${lane} · ${intent.attack} de daño ${ally ? 'al aliado' : 'a tu vida'}.`,
          ),
        )
        if (!s.hp) return s
        break
      }
    }
  }
  return s
}
