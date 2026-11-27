# FARMYARD BREAKOUT — a turkey stealth-runner

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/JACKETAGENT-ID/turkey-run-game-01-nurz/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/JACKETAGENT-ID/turkey-run-game-01-nurz/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A complete, original turkey escape game for the make.fun **turkey run game** bounty. You are the turkey, and Thanksgiving dinner is tonight — sneak through the farmyard at dusk, slip past the farmer's lantern, and get out the back door before you become the main course. No network, no build step, just static files under `game/`.

## The game

- **Stage 1 — The Farmyard:** run, jump the fences, and hide behind the hay bales while the farmer patrols with his lantern. Cross his light and his suspicion climbs; fill it and he chases you down.
- **Stage 2 — The Kitchen:** the oven door glows hot in cycles — cross it while it cools. A carving knife swings from a hook over the floor. Time both, reach the back door, and you are free.
- **Caught or escaped:** three lives, checkpoints, a score from distance and corn, and an end screen either way with a restart.

## Systems that make an escape a decision

- **Lantern vision:** the farmer only sees what his lantern cone touches — stay out of it, or stay hidden.
- **Hiding:** crouch behind a hay bale or a flour crate and you vanish from his sight, even in the light.
- **Suspicion:** a meter that rises in the light and falls in the dark; at full, the farmer chases.
- **Sprint:** faster than the farmer, but it kicks up dust and he hears you coming — suspicion rises faster.
- **Oven heat cycle:** the door is hot half the time; wait for the cool half, then dash through.
- **Swinging knife:** a pendulum blade over the kitchen floor; pass under it at the top of its swing.
- **Fences:** jump them cleanly or stumble and lose precious seconds.

## Controls

| Key | Action |
| --- | --- |
| ← / → or A / D | Run left / right |
| Space / ↑ / W | Jump |
| ↓ / S | Crouch and hide |
| Shift | Sprint |
| Click | Jump (or start / restart on the menus) |
| Enter | Start |
| R | Run again after an ending |
| M | Mute |

## How to play

Serve `game/` with any static server (`node serve.ts`, then open http://localhost:8080) and play in desktop Chrome. All art is drawn on canvas, all sound is synthesised WebAudio — no files are fetched from the network.
