import { describe, expect, it } from 'vitest'
import {
  body,
  bosses,
  cards,
  intentions,
  lanes,
  newGame,
  rewardPool,
  starter,
  targets,
  transition,
  type CardId,
  type State,
  type Target,
  type Lane,
} from '../engine'
import { mulberry32, shuffle } from '../engine/random'

function setup(...hand: CardId[]) {
  return { ...newGame(179786), hand, sugar: 12 }
}
const boss = { side: 'boss' } as const
const slot = (lane: Lane): Target => ({ side: 'ally', lane })
const enemy = (lane: Lane): Target => ({ side: 'enemy', lane })
const play = (s: State, target: Target = boss, index = 0) =>
  transition(s, { type: 'play', target, index })
const ring = (s: State) => transition(s, { type: 'bell' })
const ally = (attack = 2, hp = 6) => ({ ...body(hp), attack, id: 'carbon' as const, frenzy: false })
const box = (hp = 5) => ({ ...body(hp), attack: 2, id: 'caja' as const })

describe('Semilla y límites', () => {
  it('usa Mulberry32 y baraja sin modificar el original', () => {
    expect(mulberry32(1).value).toBe(0.6270739405881613)
    const a = [1, 2, 3, 4]
    expect(shuffle(a, 5)).toEqual(shuffle(a, 5))
    expect(a).toEqual([1, 2, 3, 4])
    expect(newGame(1).hand).not.toEqual(newGame(2).hand)
  })
  it('repite el mismo turno sin cambiar la entrada', () => {
    const s = newGame(179786),
      snapshot = structuredClone(s)
    expect(s).toMatchObject({
      turn: 1,
      hp: 40,
      sugar: 3,
      multiplier: 1,
      hand: ['carbon', 'baston', 'soldado', 'fantasma', 'galleta'],
    })
    expect(ring(play(s, slot(0)))).toEqual(ring(play(newGame(s.seed), slot(0))))
    expect(s).toEqual(snapshot)
  })
  it('hay 20 cartas, cinco por familia, y diez iniciales', () => {
    expect(new Set(rewardPool.map((id) => cards[id].name)).size).toBe(20)
    for (const family of ['CARBON', 'AZUCAR', 'JUGUETE', 'ESPIRITU']) {
      expect(rewardPool.filter((id) => cards[id].family === family)).toHaveLength(5)
      expect(starter.some((id) => cards[id].family === family)).toBe(true)
    }
    expect(starter).toHaveLength(10)
  })
  it('rechaza destinos inválidos, duplicados, cartas caras y maldiciones', () => {
    const s = setup('carbon', 'pino', 'extra', 'leche', 'cuerda')
    s.sugar = 1
    expect(play(s)).toBe(s)
    expect(play(s, slot(0), 1)).toBe(s)
    expect(targets(s, 2)).toEqual([])
    expect(play(s, enemy(2), 3)).toBe(s)
    expect(targets(s, 4)).toEqual([])
    const full = play(s, slot(0))
    full.sugar = 3
    expect(play(full, slot(0))).toBe(full)
    expect(play(full, slot(0), 3).allies[0]?.attack).toBe(5)
  })
  it('roba cinco, respeta siete, recicla descarte y conserva la mano', () => {
    expect(ring(setup('leche')).hand).toHaveLength(6)
    expect(ring(newGame(1)).hand).toHaveLength(7)
    const s = setup('extra', 'leche')
    s.pile = []
    s.discard = ['frio']
    expect(ring(s).hand.sort()).toEqual(['extra', 'frio', 'leche'])
    expect(ring(setup('extra')).hand).not.toContain('extra')
  })
})

describe('Cadena de Noche Mala', () => {
  it('Caramelo Fundido duplica Empacho y aplica Brasa una vez, en cualquier orden', () => {
    const s = setup('leche', 'mecha', 'ceniza')
    s.enemies[1]!.poison = 1
    const a = play(play(s))
    expect(a.boss).toMatchObject({ burn: 5, poison: 4 })
    expect(a.enemies[1]).toMatchObject({ burn: 2, poison: 2 })
    expect(play(a)).toMatchObject({
      multiplier: 1.75,
      reactions: ['caramelo'],
      boss: { poison: 4, burn: 5 },
    })
    expect(play(play(setup('mecha', 'leche'))).reactions).toEqual(['caramelo'])
  })
  it('Taller Poseído roba una y da Frenesí al último aliado o +3 si lo tenía', () => {
    const s = play(play(setup('duende', 'fantasma'), slot(2)), slot(0))
    expect(s.hand).toHaveLength(1)
    expect(s.multiplier).toBe(1.75)
    expect(s.allies[2]?.frenzy).toBe(true)
    expect(s.allies[0]?.frenzy).toBe(false)
    expect(play(play(setup('mono', 'luto'), slot(1))).allies[1]?.attack).toBe(5)
    expect(play(play(setup('estrella', 'luto'))).hand).toHaveLength(1)
  })
  it('Choque Térmico detona 4 por carga en todos, limpia y elimina', () => {
    const s = setup('frio', 'carbon')
    s.enemies[1]!.frost = 2
    const a = play(play(s), slot(2))
    expect(a).toMatchObject({ boss: { hp: 20, frost: 0 }, multiplier: 2, reactions: ['choque'] })
    expect(a.enemies[1]).toBeNull()
    expect(intentions(a)[1].kind).toBe('idle')
  })
  it('Piñata Tóxica suma 3 Empacho y +2 ATQ a toda la mesa', () => {
    const s = play(play(setup('duende', 'galleta'), slot(0)), slot(1))
    expect(s.allies.map((a) => a?.attack)).toEqual([3, 4, undefined])
    expect(s.multiplier).toBe(1.75)
    expect(s.boss.poison).toBe(3)
    expect(s.enemies[1]?.poison).toBe(3)
  })
  it('Villancico Profano devuelve azúcar una sola vez y escala hechizos posteriores', () => {
    const s = setup('carbon', 'mecha', 'ceniza', 'mecha')
    s.sugar = 2
    const a = play(play(play(s, slot(2))))
    expect(a).toMatchObject({ sugar: 1, multiplier: 2.5, boss: { burn: 3, hp: 27 } })
    expect(play(a)).toMatchObject({ sugar: 0, multiplier: 2.5, boss: { burn: 10 } })
  })
  it('Noche Buena Rota necesita otra reacción y golpea de inmediato al 50 %', () => {
    const s = setup('carbon', 'carbon', 'duende', 'frio', 'carbon')
    const full = play(play(play(s, slot(0)), slot(1)), slot(2))
    expect(full).toMatchObject({ multiplier: 1, boss: { hp: 28 } })
    const a = play(full)
    expect(a.reactions).toEqual(['taller', 'choque', 'noche'])
    expect(a.boss.hp).toBe(19)
    expect(a.enemies[1]?.hp).toBe(4)
    expect(a.multiplier).toBe(3.75)
  })
  it('acumula ×3 y ×4.5, escala daño y reinicia tras la campana', () => {
    const s = setup('carbon', 'carbon', 'ceniza', 'frio', 'baston')
    s.sugar = 3
    s.allies[2] = ally()
    const a = play(play(play(s, slot(0)), slot(1)), boss, 1)
    expect(a.multiplier).toBe(3)
    expect(play(a).multiplier).toBe(4.5)
    const b = play(play(setup('carbon', 'frio', 'baston'), slot(0)))
    expect(play(b).boss.hp).toBe(12)
    expect(ring(b)).toMatchObject({ turn: 2, multiplier: 1, sugar: 3, played: [], reactions: [] })
  })
})

describe('Campana', () => {
  it('ataca de izquierda a derecha, transmite excedente y cancela golpes de caídos', () => {
    const s = setup()
    s.allies = [ally(3), ally(7), ally(1)]
    s.multiplier = 1.75
    const a = ring(s)
    expect(a.log.filter((l) => l.includes('al jefe.'))).toEqual([
      'Izquierda · Carbón Vivo: 0 a unidad, 5 al jefe.',
      'Centro · Carbón Vivo: 5 a unidad, 7 al jefe.',
      'Derecha · Carbón Vivo: 0 a unidad, 1 al jefe.',
    ])
    expect(a.boss.hp).toBe(15)
    expect(a.allies[1]?.hp).toBe(6)
    expect(a.enemies[1]).toBeNull()
  })
  it('Brasa decae, Empacho persiste y se resuelven antes de la IA', () => {
    const s = setup()
    s.boss.burn = 3
    s.boss.poison = 2
    s.enemies[1]!.burn = 5
    s.allies[2] = { ...ally(), poison: 6 }
    const a = ring(s)
    expect(a.boss).toMatchObject({ burn: 2, poison: 2, hp: 21 })
    expect(a.hp).toBe(36)
    expect(a.allies[2]).toBeNull()
    expect(ring(a).boss).toMatchObject({ burn: 1, poison: 2, hp: 17 })
  })
  it('Frenesí repite el ataque, Escarcha afecta un solo golpe y se consume', () => {
    const s = setup()
    s.allies[0] = { ...ally(5), frenzy: true, frost: 1 }
    s.boss.frost = 1
    s.enemies[1]!.frost = 2
    expect(intentions(s).slice(1)).toMatchObject([{ attack: 1 }, { attack: 2 }])
    const a = ring(s)
    expect(a.boss).toMatchObject({ hp: 21, frost: 0 })
    expect(a.hp).toBe(37)
    expect(a.enemies[1]?.frost).toBe(1)
    expect(a.allies[0]?.frost).toBe(0)
  })
  it('matar con hechizo o estado corta la respuesta enemiga', () => {
    const s = setup('baston')
    s.boss.hp = 4
    expect(play(s)).toMatchObject({ phase: 'reward', hp: 40 })
    s.boss.poison = 4
    expect(ring(s)).toMatchObject({ phase: 'reward', hp: 40 })
  })
  it('un hechizo no transmite daño sobrante de una unidad', () => {
    const s = setup('vela')
    s.enemies[1] = box(1)
    expect(play(s, enemy(1))).toMatchObject({ boss: { hp: 28 }, enemies: [null, null, null] })
  })
})

function advance(s: State) {
  s.boss.hp = 1
  s.boss.poison = 1
  const a = ring(s)
  return transition(a, { type: 'choose', card: a.choices[0] })
}
describe('Acto I', () => {
  it('el duende invoca, la recompensa ofrece tres opciones únicas y conserva vida', () => {
    const s = ring(newGame(5))
    expect(s.enemies[0]?.id).toBe('caja')
    expect(s.hp).toBe(34)
    s.boss.hp = 1
    s.allies[0] = ally(10)
    const a = ring(s)
    expect(a.phase).toBe('reward')
    expect(new Set(a.choices).size).toBe(3)
    expect(transition(a, { type: 'choose', card: 'extra' })).toBe(a)
    expect(ring(a)).toBe(a)
    expect(transition(a, { type: 'choose', card: a.choices[1] })).toMatchObject({
      hp: 34,
      turn: 1,
      encounter: 1,
      deck: [...starter, a.choices[1]],
    })
  })
  it('el muñeco congela y solo se cura sin Brasa antes del decaimiento', () => {
    const s = advance(newGame(5))
    s.boss.hp = 22
    s.allies[1] = ally(2)
    expect(ring(s).allies[1]?.frost).toBe(1)
    expect(ring(s).boss.hp).toBe(25)
    s.boss.burn = 1
    expect(ring(s).boss.hp).toBe(19)
  })
  it('la jauría presiona en los tres carriles', () => {
    const s = advance(advance(newGame(4)))
    expect(intentions(s)).toMatchObject([{ attack: 4 }, { attack: 6 }, { attack: 4 }])
    expect(ring(s).hp).toBe(26)
  })
  it('Capataz maldice, respeta el plan previsto, entra en furia y concede victoria', () => {
    const s = advance(advance(advance(newGame(4))))
    expect(s.deck).toContain('extra')
    expect(s.boss.hp).toBe(65)
    s.hand = ['ceniza']
    s.boss.hp = 33
    expect(s.furious).toBe(false)
    const a = play(s)
    expect(a.furious).toBe(true)
    expect(intentions(a)[0]).toMatchObject({ attack: 5 })
    const b = ring(a)
    expect(intentions(b)[0]).toMatchObject({ attack: 9 })
    b.allies[0] = ally(32)
    const end = ring(b)
    expect(end.phase).toBe('victory')
    expect(ring(end)).toBe(end)
  })
  it('derrota sin turnos posteriores', () => {
    let s = newGame(99)
    for (let i = 0; i < 12; i++) s = ring(s)
    expect(s).toMatchObject({ hp: 0, phase: 'defeat' })
    expect(play(s)).toBe(s)
  })
  it('gana los cuatro combates desde la semilla de demostración sin modificar el estado', () => {
    // Solo la primera carta legal, el primer destino y la primera recompensa.
    let s = newGame(179786)
    const choices: CardId[] = []
    for (let step = 0; step < 80 && s.phase !== 'victory'; step++) {
      if (s.phase === 'reward') {
        choices.push(s.choices[0])
        s = transition(s, { type: 'choose', card: s.choices[0] })
      } else {
        expect(s.phase).toBe('combat')
        const i = s.hand.findIndex((_, idx) => targets(s, idx).length)
        s = i === -1 ? ring(s) : play(s, targets(s, i)[0], i)
      }
    }
    expect(choices).toEqual(['cuerda', 'horno', 'luto'])
    expect(s).toMatchObject({
      phase: 'victory',
      encounter: 3,
      hp: 31,
      boss: { hp: 0 },
      multiplier: 5.25,
    })
  })
  it('mantiene la cantidad de cartas en partidas legales con distintas semillas', () => {
    for (let seed = 0; seed < 50; seed++) {
      let s = newGame(seed)
      for (let step = 0; step < 80; step++) {
        expect(s.boss.hp).toBeLessThanOrEqual(bosses[s.encounter].hp)
        const all = [...s.hand, ...s.pile, ...s.discard, ...lanes.flatMap((i) => s.allies[i]?.id ?? [])]
        expect(all.sort()).toEqual([...s.deck].sort())
        const before = structuredClone(s)
        const input = s
        if (s.phase === 'reward') s = transition(s, { type: 'choose', card: s.choices[0] })
        else if (s.phase === 'combat') {
          const i = s.hand.findIndex((_, idx) => targets(s, idx).length)
          s = i === -1 ? ring(s) : play(s, targets(s, i)[0], i)
        } else break
        expect(input).toEqual(before)
      }
    }
  })
})
