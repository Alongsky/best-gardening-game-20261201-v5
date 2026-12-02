# Sunny Patch — a gardening game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Alongsky/best-gardening-game-20261201-v5/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Alongsky/best-gardening-game-20261201-v5/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Grow a garden through 28 days of seasons in **Sunny Patch**, a complete
gardening game that runs from static files — no build step, no network.

## How to play

- **Plant**: click a seed packet, then click an empty bed. Keys 1–8 pick seeds.
- **Water**: take the watering can (W) and click beds. Soil moisture carries
  between days — dry beds stall, so water every day.
- **Harvest**: click a ripe bed (gold glow). Harvests fill your basket and
  make compost. Rich soil, long watering streaks and compost grow **Gold**
  (×2) and **Perfect** (×3) crops.
- **Sell**: the market reprices every morning and one crop pays double —
  click a basket row or SELL ALL when the price is right.
- **Rotate**: planting the same crop family twice in a row drains a bed's
  fertility stars; rotating crops (and fertiliser) restores them.
- **Tools**: upgrade the watering can — Brass waters 3 beds at once, Golden
  waters 5. A sprinkler (150 coins) waters every bed each morning by itself.
- **Compost**: harvests fill the compost bin; 3 compost becomes fertiliser
  (F) — feed a bed +1 fertility star and +20 growth.
- **Quests**: a neighbour asks for a job every day — harvests, watering,
  planting or earnings — with a coin reward.
- **Level up**: harvests earn XP. Corn unlocks at level 2, blueberry at 3.
- **Pests & visitors**: bugs eat growth until clicked away; bees pollinate,
  ladybugs eat pests, birds steal ripe crops — unless your scarecrow stands guard.
- **Streaks**: watering at least one bed a day builds a growth streak.
- **Seasons**: 28 days — Spring, Summer, Autumn, Winter. Crops grow 1.5×
  in season and yield +1; only hardy crops (carrot, pumpkin) grow in winter.
- **End the day**: Space or the END DAY button. Rain waters free, storms
  soak everything and blow in compost.

## Run it

Serve `game/` with any static server and open `game/index.html`
(for example `python3 -m http.server` inside `game/`, then
http://localhost:8000). No network requests, no build step.
