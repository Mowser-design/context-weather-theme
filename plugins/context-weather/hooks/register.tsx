import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import type { Pick, Weather } from '../types'
import { SCENES } from './scenes.js'

// Context weather. The sky behind the chat follows how full the context
// window is, so you see when a chat is likely to get worse.
const CLOUDY_FROM = 250_000
const RAINY_FROM = 350_000

const pick = atom({ plugin: 'context-weather', key: 'pick' } as const, 'auto' as Pick, { shape: 'pick-1' })
const shown = atom({ plugin: 'context-weather', key: 'shown' } as const, 'none' as Weather | 'none', {
  shape: 'shown-1',
})

export const weatherFor = (tokens: number): Weather =>
  tokens < CLOUDY_FROM ? 'sunny' : tokens < RAINY_FROM ? 'cloudy' : 'rainy'

const isWeather = (word: string): word is Weather => word === 'sunny' || word === 'cloudy' || word === 'rainy'

const lookFor = (weather: Weather): ThemeSetArgs => ({
  backdrop: { scene: weather, glass: { blur: 10, opacity: 0.72 } },
})

const label = (tokens: number | undefined): string =>
  tokens === undefined ? 'no reading yet' : `${Math.round(tokens / 1000)}k tokens`

// Sets the sky when it has to change. `force` sets it again after a reload.
async function apply($: EngineInterface, tokens: number | undefined, force = false): Promise<void> {
  const chosen = await read($, pick)
  const weather = chosen === 'auto' ? weatherFor(tokens ?? 0) : chosen
  const before = await read($, shown)

  if (weather !== before || force) {
    await $.theme.set(lookFor(weather))
    await update($, shown, () => weather)

    if (before !== 'none' && weather !== before) {
      $.ui.toast(`Context weather: ${weather} (${chosen === 'auto' ? label(tokens) : 'preview'})`)
    }
  }
  $.ui.status(`${weather} · ${chosen === 'auto' ? label(tokens) : 'preview'}`)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'weather',
      description: 'Context weather: preview sunny, cloudy or rainy, or go back to auto',
    })
    // So you can also say "show me the rainy sky" in the chat.
    await $.tool.register({
      name: 'preview',
      description:
        'Context weather theme: show the sunny, cloudy or rainy sky behind the chat, or "auto" to follow the context window again.',
      inputSchema: {
        type: 'object',
        properties: { weather: { type: 'string', enum: ['sunny', 'cloudy', 'rainy', 'auto'] } },
        required: ['weather'],
      },
    })
    const { context } = await $.session.usage()
    await apply($, context.tokens, true)

    return next(e)
  })

  on('tool.call', { tool: 'mcp__context-weather__preview' }, async ($, e) => {
    const word = String((e as { weather?: unknown }).weather ?? '').toLowerCase()

    if (word !== 'auto' && !isWeather(word)) {
      return { deny: 'weather must be sunny, cloudy, rainy or auto.' }
    }
    const { context } = await $.session.usage()
    await update($, pick, () => word)
    await apply($, context.tokens)

    return { result: word === 'auto' ? `Sky follows the context window again (${label(context.tokens)}).` : `Sky set to ${word}.` }
  })

  on('session.measure', async ($, e, next) => {
    await apply($, e.context.tokens)

    return next(e)
  })

  on('command.run', { command: 'weather' }, async ($, e) => {
    const word = e.args.trim().toLowerCase()
    const { context } = await $.session.usage()

    if (word === '') {
      const chosen = await read($, pick)

      return {
        text: `Context weather is on ${chosen}. Now: ${label(context.tokens)}. Sunny under 250,000 tokens, cloudy under 350,000, rainy above (autocompact starts near 400,000). Type /weather sunny, cloudy, rainy or auto.`,
      }
    }

    if (word !== 'auto' && !isWeather(word)) {
      return { text: 'Type /weather sunny, /weather cloudy, /weather rainy or /weather auto.' }
    }
    await update($, pick, () => word)
    await apply($, context.tokens)

    return {
      text: word === 'auto' ? `Back to auto. Now: ${label(context.tokens)}.` : `Preview: ${word}. Type /weather auto to follow the context window again.`,
    }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const scene = e.props.scene
    const { Svg } = $.ui.resolve(e)
    const drawing = SCENES[scene === 'cloudy' || scene === 'rainy' ? scene : 'sunny']

    return <Svg source={drawing.svg} alt={drawing.alt} isInteractive />
  })
}
