export type Weather = 'sunny' | 'cloudy' | 'rainy'
export type Pick = Weather | 'auto'

declare module 'claude-code' {
  interface PluginState {
    'context-weather': { pick: Shaped<Pick>; shown: Shaped<Weather | 'none'> }
  }
}
