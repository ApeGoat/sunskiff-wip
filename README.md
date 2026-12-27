# Sunskiff (WIP)

First draft. Expect rough edges.

Alien TV runs a death race. Every rider wears a bomb that goes off if it slows down. You send drones, and you bet on them.

**Play:** https://apegoat.github.io/sunskiff-wip/

## Controls

| | Phone | Computer |
| --- | --- | --- |
| Move | Slide your left thumb | Left and right arrows |
| Boost | Hold BOOST | Hold space |
| Take a bet | Tap the window | E |
| Pick a finishing kill | Tap it | 1, 2, 3 |

Spears throw themselves when they are charged and you are in line with the rival.

## Run it locally

There is no build step. Serve the folder with any web server, for example:

```
python -m http.server
```

## Files

- `game.js`: rules, attacks, finishing kills
- `bets.js`: live bets and payouts
- `bodies.js`: jointed bodies and their animation
- `riders.js`: portraits
- `shaders.js`: turns the 3D desert into text characters
- `show.js`: drawing, menus, runs, input, sound
