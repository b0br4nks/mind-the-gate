# Next Stop: Prod

*Prochain arrêt : Prod*

A free, interactive course on CI/CD pipelines and DevSecOps, drawn as a metro map.
Every commit is a train; every pipeline stage is a station; security checks are gates that can stop the train.

- Runs entirely in the browser, no backend, no tracking.
- French and English (switch in the header, language kept in the URL).
- Light and dark themes (follows the OS by default, choice remembered).

## Curriculum

| Line | Part | Chapters |
| --- | --- | --- |
| 1 | The basics | 6 |
| 2 | Security enters | 8 |
| 3 | Supply chain attacks | 4 |
| 4 | Defending the chain | 4 |
| 5 | Final challenge | 1 |

Chapter 1.2 "What is a pipeline" is the first one built.

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint
npm run build    # outputs to dist/
```

## Project layout

```
src/
  App.tsx                 routing between the map and chapters
  components/MetroMap.tsx the network map (home page)
  components/Header.tsx   brand, FR/EN switch, theme switch
  chapters/               one component per chapter
  data/network.ts         lines and chapters (single source of truth)
  i18n/strings.ts         UI strings in FR and EN
  lib/router.ts           hash routes: #/<lang>/<chapter>/<step>
  lib/theme.ts            light/dark theme hook
  index.css               design tokens for both themes
```

## Deploy

Push to `main` on GitHub, then in **Settings > Pages** set the source to **GitHub Actions**.
The workflow in `.github/workflows/deploy.yml` lints, audits, builds and publishes the site.

## License

To be decided.
