# Context Weather

A theme for the Code tab of the Claude desktop app. The sky behind the chat follows your context window.

| Tokens in the chat | Sky |
|---|---|
| Under 250,000 | Sunny |
| 250,000 to 349,999 | Cloudy |
| 350,000 and above | Rainy |

When the sky changes, a short note tells you. The status line shows the weather and the token count.

## Commands

- `/weather sunny`, `/weather cloudy`, `/weather rainy`: hold one sky, to look at it.
- `/weather auto`: follow the context window again.

## Change the limits

Open `hooks/register.tsx`. Change `CLOUDY_FROM` and `RAINY_FROM`. Then type `/reload-plugins`.

MIT licence. Original theme by Ben AI. Mountain version by Mowser.
