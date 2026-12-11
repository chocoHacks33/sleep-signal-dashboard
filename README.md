# Sleep Signal Dashboard

A small, dependency-free dashboard for reviewing sleep duration, bedtime consistency, and morning energy across a recent week.

The dashboard measures average bedtime drift across midnight and explains whether the week's rhythm was steady or variable.

## Run locally

```bash
npm start
```

Open `http://localhost:4173`. The app uses representative local seed data and needs no account or build step.

## Checks

```bash
npm run check
```

The test suite covers the sleep-summary calculations and the page's essential rendering hooks.

## Possible next steps

- Filter nights by routines or sleep quality
- Visualize duration across the week
- Add a configurable sleep-duration target
- Export the current sleep log
- Compare the impact of evening routines

