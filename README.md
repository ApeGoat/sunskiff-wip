# Sunskiff (WIP)

First draft. Expect rough edges.

Death matches are illegal on alien TV. Races are not. So every rider wears a bomb that goes off if it slows down, and now it is a race. You would never survive it, so you send drones, and you bet on them.

Three riders on the first planet: the Weaver, the Diver and the Skipper. Break them, pick up the scrap, and bolt their parts onto your next drone.

Between races there is a mystery to solve: strangers in your inbox, a wall to pin clues on, and three missions. That is the whole prologue.

**Play:** https://apegoat.github.io/sunskiff-wip/

## Controls

| | Phone | Computer |
| --- | --- | --- |
| Move | Slide your left thumb | Arrows or A and D |
| Boost | Hold BOOST | Hold space |
| Slow-mo brake | Hold SLOW | Down arrow, S or right mouse |
| Take a bet | Tap the window | E |
| Pick a finishing kill | Tap it | 1, 2, 3 |
| Menus | Tap | Mouse, or arrows and space |
| Pause, back | Tap pause | Esc |

Spears throw themselves when they are charged and you are in line with the rival.

## Run it locally

There is no build step. Serve the folder with any web server, for example:

```
python -m http.server
```

## Files

- `game.js`: rules, attacks, finishing kills
- `bets.js`: live bets and payouts
- `story.js`: every word of the plot, easy to edit
- `bodies.js`: jointed body for your drone
- `brine.js`: the Weaver, the Diver and the Skipper
- `hauler.js`, `twins.js`: riders waiting for later planets
- `volunteers.js`: random volunteers who race on the stream
- `truck.js`, `tape.js`, `rig.js`: the three missions
- `arms.js`: the monitors on their arms
- `sfx.js`: every sound effect
- `riders.js`, `pfp.js`: portraits and profile pictures
- `shaders.js`: turns the 3D desert into text characters
- `show.js`: drawing, desk, garage, stream, chat, wall, race poster, runs, input
