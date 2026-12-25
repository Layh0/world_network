import test from 'node:test'
import assert from 'node:assert/strict'
import { createArc, latLngToVector3 } from '../src/utils/geoUtils.ts'
import { servers } from '../src/data/servers.ts'
import { routes } from '../src/data/routes.ts'
import { attackScenarios } from '../src/data/attackScenarios.ts'
import { useTrafficStore } from '../src/store/useTrafficStore.ts'

test('Все маршруты и сценарии ссылаются на существующие узлы', () => {
  const ids = new Set(servers.map(s => s.id))
  assert.equal(ids.size, servers.length)
  for (const route of routes) {
    assert.ok(ids.has(route.from) && ids.has(route.to))
    assert.notEqual(route.from, route.to)
  }
  for (const scenario of attackScenarios) {
    assert.ok(ids.has(scenario.targetServerId) && scenario.intensity > 0)
  }
})

test('Дуги остаются над Землёй и приходят в заданные точки', () => {
  const points = servers.map(s => latLngToVector3(s.lat, s.lng, 1.035))
  points.push(points[0].clone().negate())
  for (const a of points) {
    for (const b of points) {
      const sample = createArc(a, b)
      const target = a.clone()
      assert.ok(sample(0).distanceTo(a) < 1e-6)
      assert.ok(sample(1).distanceTo(b) < 1e-6)
      for (let i = 1; i < 64; i++) assert.ok(sample(i / 64, target).length() > 1)
    }
  }
})

test('Статистика разделяет типы пакетов и сбрасывает счётчики', () => {
  const { addPacket, reset } = useTrafficStore.getState()
  const counts = () => {
    const s = useTrafficStore.getState()
    return [s.httpCount, s.dnsCount, s.sshCount, s.attackCount, s.totalPackets]
  }
  for (const type of ['http', 'dns', 'ssh', 'attack', 'attack']) addPacket(type)
  assert.deepEqual(counts(), [1, 1, 1, 2, 5])
  reset()
  assert.deepEqual(counts(), [0, 0, 0, 0, 0])
})
