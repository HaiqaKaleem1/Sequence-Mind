# SequenceMind

A paint-themed sequence memory game built with plain HTML, CSS and JavaScript. No frameworks, no build step, no dependencies.

Paint pops up out of numbered holes in a random order. Repeat the order by slamming the brush into the same holes. Each round adds one more step, until you make a mistake.

## Features

- Random sequence generated in code each run (nothing is predetermined)
- Difficulty rises every successful round: flashes get faster, and the grid grows from 4 holes to 9 at sequence length 5
- Each step is animated; input is blocked while the sequence plays
- Every press is validated immediately
- Tracks current level, longest sequence completed and mistakes (slips)
- Personal best saved locally with `localStorage` (this device only)
- Restart / play again at any time
- Mouse, touch and keyboard controls (keys 1 to 9, Enter or Space to restart)
- Responsive, mobile-first layout with light and dark mode
- Optional sound cues (off by default); the game is fully playable without sound
- Paint splashes and brush slams drawn with the Canvas API and the Web Animations API

This is a game, not an IQ test or a medical or cognitive assessment.

## Run it

Open `index.html` in any modern browser. No install needed.

To serve it locally instead:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Controls

| Action | Input |
| --- | --- |
| Start | Play button, Enter or Space |
| Pick a hole | Tap, click, or number keys 1 to 9 |
| Restart | Restart button, Enter or Space |
| Sound | Toggle in the top-right corner |

## Project structure

```
sequencemind/
├── index.html
├── css/style.css
├── js/game.js
└── README.md
```

## Deploy with GitHub Pages

1. Push the repo to GitHub.
2. Go to Settings, then Pages.
3. Under "Build and deployment", pick "Deploy from a branch", then `main` and `/ (root)`.
4. Your game will be live at `https://<your-username>.github.io/<repo-name>/`.

## Credits

Powered by Codyza
