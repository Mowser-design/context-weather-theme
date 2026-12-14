import { expect, test } from 'claude-code/testing'

import { SCENES } from './scenes.js'

const sky = async (
  $: Parameters<Parameters<typeof test>[1]>[0],
  on: Parameters<Parameters<typeof test>[1]>[1],
  tokens: number,
): Promise<string[]> => {
  const seen: string[] = []
  const kept = new Map<string, unknown>()
  on('command.register', () => ({ value: { command: 'weather' } }))
  on('tool.register', () => ({ value: { tool: 'mcp__context-weather__preview' } }))
  on('session.usage', () => ({ value: { context: { tokens: 0, window: 1_000_000, percent: 0 } } }))
  on('state.get', (_, e) => ({ value: kept.has(e.key) ? { value: kept.get(e.key), version: 1 } : { value: undefined, version: 0 } }))
  on('state.set', (_, e) => {
    kept.set(e.key, e.value)

    return { value: { version: 1 } }
  })
  on('theme.set', (_, e) => {
    seen.push(String(e.backdrop?.scene))

    return { value: { isDrawn: true } }
  })
  on('ui.toast', () => ({ value: undefined }))
  on('ui.status', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.measure', (_, e) => ({ changed: e.changed }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.session.measure({ context: { tokens, window: 1_000_000, percent: tokens / 10_000 }, changed: ['context'] })

  return seen
}

test('under 250,000 tokens the sky stays sunny', async ($, on) => {
  expect(await sky($, on, 249_999)).toEqual(['sunny'])
})

test('from 250,000 tokens the sky is cloudy', async ($, on) => {
  expect(await sky($, on, 250_000)).toEqual(['sunny', 'cloudy'])
})

test('from 350,000 tokens the sky is rainy', async ($, on) => {
  expect(await sky($, on, 350_000)).toEqual(['sunny', 'rainy'])
})

test('each scene is small enough to draw', () => {
  for (const scene of Object.values(SCENES)) {
    expect(scene.svg.length < 55_000).toBe(true)
    expect(scene.svg.startsWith('<svg')).toBe(true)
  }
})
