# Workout Planner

Tap pictures of the machines in your gym and the equipment you have at home, say which days you can train, and get a weekly workout plan you can screenshot or save as an image.

It is a static site: no build step, no server, no accounts. Your choices stay in your browser. The only outside request is for the Archivo font from Google Fonts, and the site falls back to a system font without it.

## Host it on GitHub Pages

1. In the GitHub repository, open **Settings > Pages**.
2. Under **Build and deployment**, set the source to **GitHub Actions**.
3. Push to `main`.

Each push to `main` runs the tests and updates the site only if they pass (`.github/workflows/deploy.yml`). Pull requests run the tests without deploying.

You can also open `index.html` directly from disk.

## How it is put together

| File | What it does |
| --- | --- |
| `index.html` | Page shell and all styles |
| `js/art.js` | The tappable body map |
| `img/iso`, `img/flat` | Pictures: isometric for equipment and exercise details, flat for the plan. `img/flat.js` repeats the flat ones for image export |
| `tools/pictures` | Makes the pictures from small 3D scenes. Only needed to change them: edit `scenes.js` or `poses.js`, then run `node tools/pictures/build.js` (add ids to redo just some) |
| `js/data.js` | Equipment, exercises with their instructions, and the research sources |
| `js/plan.js` | Builds the plan. No page code, so it can be tested on its own |
| `js/app.js` | The five steps, swapping, sharing and image export |

Run the tests with `node --test "tests/*.test.js"`.

### Add an exercise

Add an `ex(...)` line in `js/data.js`. `need` lists equipment: `db+bench|db+chair` means dumbbells with a bench, or dumbbells with a chair. `q` (1 to 5) is how good a default it is, and `d` (1 to 3) is how much skill it takes.

## How a plan is decided

Nothing is random: the same answers always give the same plan.

1. The week is split into session types (or uses the split you chose).
2. Each muscle gets a weekly set target. "Extra focus" raises it by half, "just maintain" lowers it to 4.
3. Each session starts with big lifts, priority muscles first. The remaining time goes to whichever muscle is furthest from its target.
4. For each job, the highest rated exercise your equipment allows is used. Anything rated within 0.3 of it is offered as an equally good alternative.

The "Worth buying next" list tries each item you do not own and ranks it by how much it improves your best available exercises for its price band.

## Where the training rules come from

The plan page lists the sources behind each plan with links. In short: every major muscle at least twice a week, sets stopped 2 to 3 reps short of failure, big multi-joint lifts first, about 10 sets per muscle per week for size, more than a minute of rest, and paired exercises when time is short. The exercise ratings (`q`), rep ranges and time estimates are judgement calls informed by those sources, not numbers copied from a study.

This is general guidance, not medical advice.
