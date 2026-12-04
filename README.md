# Block Course

A free course in simple English for teenagers: build a block game in the browser, step by step, in 7 lessons. Every lesson has a live 3D world, code you can change, challenges, a quiz, a bit of history and new English words. It works on computers and phones.

Open the course: https://mrnr1983.github.io/block-course/

| # | Lesson | You learn |
|---|--------|-----------|
| 1 | One block | 3D, coordinates, triangles and the game loop |
| 2 | A floor | Loops, grids and patterns |
| 3 | Terrain | Noise, seeds and what a world costs your computer |
| 4 | Walk | Physics, gravity and collisions |
| 5 | Build | Raycasting and your own block |
| 6 | Save | Data, JSON, bytes and sharing worlds |
| 7 | Multiplayer | Networks, servers, latency and a real server |

## Play together on your own computer (free)

Lesson 7 includes a small server. It needs only Node.js, no other installs.

1. Download the server kit: https://github.com/MRNR1983/block-course/archive/refs/heads/main.zip and unzip it.
2. Double-click `start-server.command` (Mac) or `start-server.bat` (Windows). If Node.js is missing, the download page opens: install the LTS version and double-click again.
3. Lesson 7 opens in your browser. Friends on the same Wi-Fi open the address shown in the window and press Connect.

Phones and tablets can join as players but cannot run the server.

## How it is built

- Plain HTML, CSS and JavaScript. No build step.
- `assets/engine.js` is the shared engine: textures, 3D world, code panel, challenges, quiz.
- `lessons/N/lesson.js` holds the content of each lesson.
- 3D with [three.js](https://threejs.org) r128 (MIT), included in `assets/`.

License: MIT
