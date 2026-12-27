# Sunskiff (WIP)

First draft. Expect rough edges.

Death matches are illegal on alien TV. Races are not. So every rider wears a bomb that goes off if it slows down, and now it is a race. You would never survive it, so you send drones, and you bet on them.

Three rivals so far: the Weaver, the Hauler and the Twins. Break them, pick up the scrap, and bolt their parts onto your next drone.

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
- `bodies.js`: jointed bodies for your drone and the Weaver
- `hauler.js`: the Hauler's body
- `twins.js`: the Twins' bodies
- `riders.js`: portraits
- `shaders.js`: turns the 3D desert into text characters
- `show.js`: drawing, desk, garage, stream chat, race poster, runs, input, sound
