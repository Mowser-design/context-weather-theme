# Context Weather: mountain version

A theme for the Code tab of the Claude desktop app. The mountain sky behind the chat follows your context window.

| Tokens in the chat | Sky |
|---|---|
| Under 250,000 | Clear sky over snowy peaks |
| 250,000 to 349,999 | Cloud on the peaks |
| 350,000 and above | Rain on the range |

The rain starts before autocompact, which starts near 400,000 tokens.

## Credit

The original Context Weather theme is by **Ben AI**, under the MIT licence. See `plugins/context-weather/LICENSE`.

This version changes the scenes to mountains and moves the rain limit to 350,000 tokens.

## Install

```
claude plugin marketplace add Mowser-design/context-weather-theme
claude plugin install context-weather@context-weather-theme
```

Then type `/reload-plugins`.
