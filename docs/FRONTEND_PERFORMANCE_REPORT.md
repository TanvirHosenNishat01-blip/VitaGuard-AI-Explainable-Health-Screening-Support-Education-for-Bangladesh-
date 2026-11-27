# Frontend release performance

The pre-change Vite 5.4.21 build eagerly included every route in one JavaScript entry. The updated router defers page modules with React.lazy, keeps the shell and authorization guard in place, and announces loading inside the existing main landmark. Visiting a research page or a role workspace loads its route on demand. No dependency was installed and the chunk warning threshold was unchanged.

| Measurement | Before | After |
| --- | ---: | ---: |
| Vite-reported entry size | 979.56 kB | 240.47 kB |
| Vite-reported entry gzip | 313.34 kB | about 78.7 kB |
| Chunks above Vite's default 500 kB warning | 1 | 0 |
| English home route observed JavaScript | Eager entry plus any runtime overhead | 15 resources, 317,717 decoded bytes |

The entry gzip estimate fell by about 75%. The home route also loads its page and shared components. Its observed resource set would occupy approximately 99,141 bytes when compressed individually with gzip level 6. This is a compression estimate; the loopback preview's network transport may serve uncompressed bytes. Vite's printed minified size and exact UTF-8 file length are recorded separately because the build contains Bengali strings.

**What was deferred.** HealthDevices, Competition, the educational hub, dashboards and model evaluation are separate chunks. The device catalog alone accounts for about 106 kB on Vite's scale. The home resource list contained none of these heavy route modules. The dependency manifest contains React, React DOM, React Router, Axios and Lucide. The checked presentation and evaluation charts are application components; no separate charting-library dependency was found. Shared components remain available through generated shared chunks. There was no evidence to justify removing a runtime dependency or increasing the warning threshold.

**Measurement scope.** Builds used the existing local npm lockfile and production configuration. A separate production preview used an explicitly configured loopback API and an isolated synthetic database. On one English home navigation the browser recorded DOMContentLoaded at 78.5 ms. This is a local observation, not a controlled before/after timing or an estimate for venue Wi-Fi. Deferred navigation trades smaller initial loading for additional requests on the first visit to each route. Across all routes the release emits 67 JS assets; reading every asset would not measure first-load cost.

Reproduce the size report with `npm.cmd --prefix frontend run build`. Route/language, viewport, keyboard and browser resource checks are recorded in [the release verification file](FINAL_RELEASE_VERIFICATION.json).
