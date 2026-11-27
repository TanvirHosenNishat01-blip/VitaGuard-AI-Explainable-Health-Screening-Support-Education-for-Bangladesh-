# Configuration, privacy and integrity review

A pre-existing production configuration defect allowed startup without an explicit CORS allowlist. The app now rejects missing, blank and separators-only production origins. The middleware also previously accepted a broad Vercel hostname pattern outside the configured list. Deployments must name each approved frontend origin. The existing local development defaults remain available.

Appointment reads stay scoped to the selected doctor or requesting patient and project timing fields for availability calculations. The client receives availability flags. No record-level research exports or credentials are included in the experiment results. Research, browser and benchmark workflows ran locally. Test fixtures used separate databases. Scope includes role-based access, security and privacy regression suites and the browser workflow checks documented in [the testing report](AUTOMATED_TESTING_REPORT.md).

The protected database SHA-256 was `14b7d540d7097146907265724924b88839e1ed0f75703dfb189429ca463b9cb8` before and after. Baseline integrity also covers deployed artifacts and historical research. [Verification](../ML_Research/ML_Engineering_Optimization/verification.json)

A dependency consistency check passed. A version-specific vulnerability scan, external infrastructure assessment and production secret rotation were outside the executed checks. Approval for research on identifiable patient records or new recruitment is outstanding.
