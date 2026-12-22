// 9개 분야 원고(body)·확장(extras)·증상(triage) 단일 집계 진입점 (ADR-0007)
import assert from 'node:assert/strict'
import * as basics from './basics.mjs'
import * as design from './design.mjs'
import * as mechanics from './mechanics.mjs'
import * as art from './art.mjs'
import * as engine from './engine.mjs'
import * as frontend from './frontend.mjs'
import * as platform from './platform.mjs'
import * as backend from './backend.mjs'
import * as deploy from './deploy.mjs'

export const FIELD_MODULES = {
  basics,
  design,
  mechanics,
  art,
  engine,
  frontend,
  platform,
  backend,
  deploy,
}

export const DEFAULT_KIND_BY_CAT = {
  basics: 'do',
  design: 'concept',
  mechanics: 'do',
  art: 'concept',
  engine: 'tool',
  frontend: 'tool',
  platform: 'tool',
  backend: 'service',
  deploy: 'service',
}

export const fieldBodies = {}
export const extras = {}
export const stepTriage = {}
export const fieldOfId = new Map()

for (const [catId, mod] of Object.entries(FIELD_MODULES)) {
  const b = mod.body || {}
  const e = mod.extras || {}
  const t = mod.triage || []
  for (const [id, val] of Object.entries(b)) {
    assert(!Object.hasOwn(fieldBodies, id), '분야 원고(body) 중복 ID ' + id)
    fieldBodies[id] = val
    if (fieldOfId.has(id)) assert.equal(fieldOfId.get(id), catId, '분야 파일 불일치 ' + id)
    fieldOfId.set(id, catId)
  }
  for (const [id, val] of Object.entries(e)) {
    assert(!Object.hasOwn(extras, id), '분야 확장(extras) 중복 ID ' + id)
    extras[id] = val
    if (fieldOfId.has(id)) assert.equal(fieldOfId.get(id), catId, '분야 파일 불일치 ' + id)
    fieldOfId.set(id, catId)
  }
  if (Array.isArray(t) && t.length) stepTriage[catId] = t
}
