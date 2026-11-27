# VitaGuard AI usability and health ethics review

**27 November 2026 · Frontend implementation and verification**

The four screening pathways can now be compared by inputs, output, interpretation and eligibility. A visitor choosing the WHO chart arrives at that form. People reading a screening result see follow-up guidance before inspecting technical weights. The new disclosure controls keep numerical evidence available and leave clinical warnings visible. The production build succeeded before editing. This review covers the existing application and its synthetic workflows. It does not establish clinical validity or accessibility certification.

## Repository and working baseline

The router in `frontend/src/App.jsx` defines 38 patterns, including two named redirects and a fallback. Five patterns require a signed-in role. Eleven public briefing paths use one page with path-specific content. `/awareness` mounts `components/AwarenessSection.jsx`. `pages/Awareness.jsx` and `pages/CardioAssessment.jsx` are outside this router. The devices catalog and its data already existed as untracked work. No applicable AGENTS.md was found.

The initial status included 29 modified tracked files, including backend API and test changes, navigation, language strings, the patient and clinician workspaces, screening pages and research interfaces. Untracked research, device assets and a presentation launcher were also present. The working copy was used as the source of truth. No commit or push was made.

The app uses Vite, React Router, Tailwind, the shared clinical controls, an Axios client, and a language context that persists the selected locale and sets the document language. The existing layout has a desktop header, a drawer below 1024 px and a five-item quick bar below 768 px. The application already offered educational search, a graph inspector, role-specific views, consent controls, technical evidence and reduced-motion styling. The work builds on those features.

## Baseline problems and implemented decisions

| Finding | Implementation and rationale |
|---|---|
| Two pathway choices opened the top of the same long page. | The WHO action targets its named form and gives it focus. Four section links let a visitor jump straight to cohort and eligibility information on the assessment page. |
| A newly opened five-step research form displayed step two. | Both callers now pass the index expected by the shared progress component. Invalid navigation focuses an invalid field. The existing bilingual help text for 33 inputs and selects was being forwarded as an unused DOM attribute. The four forms now render those instructions and associate hints, units and validation feedback with their fields. |
| A percentage sign made the DiaBD index look like probability. | The result presents the same value on its documented 0–100 scale. The cutoff, positive flag, provenance and calibration warnings remain available. |
| A signed bar could imply personal disease risk regardless of the explanation method. | Only the DiaBD caller enables local direction labels. Global weights retain their values. A zero has no directional arrow, missing weights do not become zero, and the numeric table is available to sighted and screen-reader users. |
| Long education pages made people scroll through unrelated content to find sources or questions. | Home, Awareness and Knowledge Hub have section links with stable targets. The graph inspector supports keyboard node selection and keeps its selected concept consistent with the active filter. |
| Technical metadata competed with interpretation. | The explainability center leads with the type of explanation. Method identifiers, file paths and hashes are available in a native disclosure. The evaluation view keeps operating metrics and limitations visible with an expandable confusion matrix. |
| Small screens clipped navigation labels and the mobile admin switcher omitted AI governance. | Quick links wrap, the drawer scrolls within the viewport and Escape restores trigger focus. Mobile administrators can reach the same governance panel and use the existing authorized request. |
| Loading and failed reads could resemble an empty clinical history or notice feed. | Notices, notifications, care journey and appointment lists distinguish pending, failed and successful reads. Retry uses the original endpoint. Notification write failures receive feedback. |
| Directory detail pages treated failed requests as missing records. Clipboard actions could report success on failure. | Hospital and knowledge details distinguish an unavailable request from a 404. Hospital contact copy waits for the clipboard operation. The hospital filter ignores superseded responses. |
| Screen readers encountered nested main landmarks and unrelated form labels. | The shell owns the main landmark. Selected route titles use page-level headings. Sign-in, registration and device measurement fields have label associations. Shared modal keyboard behavior includes focus containment and restoration. |

## Clinical, scientific and privacy boundaries

- **DiaBD.** A high index can be a false positive. The evaluation JSON records precision 0.1158536585 and recall 0.5846153846 at cutoff 0.51 in 1,024 locked-test records. The false-positive implication is visible on the chooser. The existing locked-test precision, false positives, misses, cutoff and training out-of-fold subgroup qualification remain in the pathway card. The model receives its existing non-invasive inputs. Local contribution direction is expressed relative to the model index. No baseline magnitude or personal disease probability was inferred.
- **Pima.** The historical female cohort, eight-input form, consent step, invalidated 87.66% claim and leakage-free research metrics remain separate from Bangladesh screening.
- **Cleveland.** Its historical catheterization cohort, 60-row locked test and model-level coefficient interpretation remain visible. The technical table receives the existing backend values.
- **WHO.** This is a published ten-year chart lookup. The chooser surfaces the 40–74 age range and prior heart attack or stroke exclusion. Chart consistency and clinical prediction accuracy retain their distinct meanings.
- **Governance.** The final-round readiness record states **NOT SUBMITTED — NOT APPROVED — NO RECRUITMENT AUTHORIZED**. The briefing header expresses this in both languages. Blood coordination remains a simulation. Hospital contacts retain their verification caveats.
- **Access.** The frontend uses the existing API, role checks, consent flags, guest boundaries and admin authenticator flow. No new data collection, tracking endpoint, health-data URL parameter, browser health-data store or backend change was introduced. Section fragments identify page sections only. Protected workflows were tested with synthetic accounts and a fresh SQLite database. The saved screenshot contains only a public page.
- **Review item.** The shared historical-result component contains inherited wording about a 50% cutoff. Confirm that interpretation for each historical service and every legacy saved record before revising the wording. Several legacy normalRange props mix research cohort bounds with clinical reference values. They are not used as displayed definitions of a healthy range. A clinical reviewer should assess these and inherited urgency language before assigning a common clinical meaning. No new treatment plan or clinical threshold was supplied.

## Route-level information preservation matrix

The source column identifies the component under `frontend/src/pages` unless otherwise specified. The router keeps existing endpoints and destinations. “Opened” records a rendered route in Edge with English and Bengali selected. It is a route-level witness, not a certification of every possible record or state. For access-controlled routes, the evidence also includes a guest redirect and a sign-in using the intended synthetic role. The default column describes how a person reaches the original information.

| Route | Original source | Original information and sensitivity | Presentation and default visibility | Access | Preservation evidence |
|---|---|---|---|---|---|
| / | Home | Screening choices, how it works, safety, privacy and FAQs | Original sections plus jump links | Public | Opened and section targets checked |
| /login | Login | Credentials, role choice and admin authenticator | Role-specific sign-in form and associated labels | Public | All three roles signed in |
| /register | Register | Profile, credential rules, declaration and optional donor choice | Original registration flow with associated credential labels | Public | Opened; registration submission outside this browser run |
| /awareness | components/AwarenessSection | Videos, practical guides, reference ranges, portals and FAQ | Section links after the education disclaimer | Public | Opened and section targets checked |
| /bangladesh | BangladeshScreen | Independent DiaBD and WHO forms, consent, exclusions, calibration and result evidence | Both forms visible; local weights table opens on demand | Public | WHO focus and synthetic submissions checked |
| /bangladesh-screen | App | Legacy Bangladesh entry | Redirect to /bangladesh | Public | Redirect observed |
| /blood | BloodNetwork | Synthetic donor records, request simulation and blood education | Simulation caveat visible; selected view announced | Public with existing action gates | Opened |
| /notices | HealthNotice | Clinician publications, replies, reporting and public-reply warning | Published feed or distinct loading, empty and retry states | Public; writes role-gated | Empty feed, interrupted request and retry exercised |
| /evaluation | ModelEvaluation | Separate model metrics, intervals, denominators, errors, calibration and research sources | Metrics and caveats visible; matrix under a named disclosure | Public | Opened; cutoff display regression exercised separately |
| /knowledge | KnowledgeHub | Search, citations, topic filters, articles, bookmarks and FAQ | Existing sections and filters with section links | Public | Opened and section targets checked |
| /knowledge/articles/:articleId | KnowledgeArticle | Article, sources, language content, bookmarks and related reading | Original reader; distinct missing and unavailable states | Public | Opened screening-not-diagnosis |
| /hospitals | Hospitals | Directory search, filters, networks, contact guidance and verification | Original directory; superseded filter responses ignored | Public | Opened |
| /hospitals/:hospitalId | HospitalDetail | Branch address, phone, specialty, related branches and caveats | Profile and contact actions; recoverable error on unavailability | Public | Opened square-hospitals; missing example visited during earlier run |
| /devices | HealthDevices + data/healthDevices | Device uses, guides, measurement units and education | Existing catalog and tools with associated measurement labels | Public | Opened |
| /health-devices | App | Alternate device catalog entry | Redirect to /devices | Public | Redirect observed |
| /knowledge/graph | KnowledgeGraph | Concepts, edges, sources, licensing and relationship inspector | Graph and inspector visible; keyboard activation supported | Public | Node selected by keyboard |
| /explain | ExplainCenter | Method, model meaning, SHAP policy, artifact lineage, access and governance | Method and caveats visible; file and hash disclosure per pathway | Public | Opened |
| /fairness | FairnessDashboard | Suppressed measures, reasons, subgroup evidence and limitations | Warnings and research evidence visible when loaded | Public | Opened |
| /assessment | Assessment | Four sets of inputs, population limits, evidence and separate actions | Visible pathway cards; optional six-column comparison | Public | Four comparison rows opened in both languages |
| /predict/diabetes | DiabetesPredict + ResultCard | Historical measurements, ranges, cohort limits, consent, output and review | Five-step research form and original follow-up actions | Public; save and review governed by existing service | Invalid field focus, consent and synthetic request checked |
| /predict/cardio | CardioPredict + ResultCard | Cleveland inputs, cohort limits, consent, global weights and referral actions | Five-step research form with guidance above technical weights | Public; save and review governed by existing service | Invalid field focus, consent and synthetic request checked |
| /messages | Messages | Care relationship, authorized thread bodies, composition and privacy notice | Original inbox and relationship-specific controls | Patient or doctor | Opened with both roles and guest gate observed |
| /doctors | DoctorDirectory | Reviewed accounts, credential limits and appointment request links | Original directory and visible review caveat | Patient | Opened with patient and guest gate observed |
| /dashboard | Dashboard + Appointments, JourneyTimeline, NotificationCenter, StoryModal | History, guidelines, appointments, journey, notifications and deletion request | Original patient sections, filter state, modal and request feedback | Patient | Opened with patient; empty synthetic account |
| /doctor/dashboard | DoctorDashboard + Appointments | Review queue, eligible records, guidelines, appointments and article authoring | Original workspace; selected section announced | Doctor; existing verification gates | Opened with approved synthetic doctor |
| /admin/dashboard | AdminDashboard + CoordinationPanel | Review, moderation, audit, privacy, coordination and governance | Desktop sidebar and mobile switcher; same API gates | Administrator with TOTP | Signed in with authenticator; overview, audit, privacy and governance opened |
| * | App | Unknown URL fallback | Redirect to home | Public | Redirect observed |
| /presentation | Competition | Briefing overview | Original path-specific briefing; governance status visible | Public demonstration | Opened |
| /architecture | Competition | Application architecture and information flow | Original path-specific briefing; governance status visible | Public demonstration | Opened |
| /security | Competition | Public security posture and controls | Original path-specific briefing; governance status visible | Public demonstration | Opened |
| /data | Competition | Dataset inventory, provenance and restrictions | Original path-specific briefing; governance status visible | Public demonstration | Opened |
| /governance | Competition | Submission status and recruitment restrictions | Original path-specific briefing; governance status visible | Public demonstration | Opened |
| /audit | Competition | Public audit evidence | Original path-specific briefing; governance status visible | Public demonstration | Opened |
| /pitchdeck | Competition | Slide deck and presentation controls | Original path-specific briefing; governance status visible | Public demonstration | Opened |
| /app | Competition | Workflow demonstration index | Original path-specific briefing; governance status visible | Public demonstration | Opened |
| /demo-user | Competition | Illustrative patient workflow | Original path-specific briefing; governance status visible | Public demonstration | Opened |
| /demo-doctor | Competition | Illustrative clinician workflow | Original path-specific briefing; governance status visible | Public demonstration | Opened |
| /demo-admin | Competition | Illustrative administrative workflow | Original path-specific briefing; governance status visible | Public demonstration | Opened |

## Verification

The browser harness used the installed Microsoft Edge in headless mode, a local Vite server, a separate local FastAPI port and a newly created SQLite database. The harness disabled external HTTPS requests. The three synthetic accounts signed in through the application's normal login forms. The administrator supplied a current authenticator code. No tokens were inserted into the browser. No private record or credential is included in the screenshot or report.

| Check | Result | Observed outcome |
|---|---|---|
| Baseline and final production builds | PASS | `npm.cmd run build` succeeded in `frontend` both times. Vite reported the existing chunk-size advisory. The final entry bundle was 991.74 kB before gzip. |
| Public routes, fallback, aliases and guest gates | PASS | 38 route patterns × two languages. All produced content in the shell with exactly one main landmark. Both aliases and the fallback reached their intended pages. All five protected patterns sent guests to sign-in. |
| Responsive layout | PASS | The harness compared document scroll width with viewport width at 320, 360, 390, 414, 768, 1024, 1280, 1440 and 1920 px for each route/language combination. No document-level overflow was observed. Another 18 authenticated route/language combinations passed the same width check. One final Bengali privacy-panel sample initially read the page before it mounted. A separate TOTP sign-in rerun waited for localized content and verified all eight admin view/language combinations. Internal table and drawer scrolling are intentional. |
| Clinical workflows | PASS | Using each form's built-in synthetic preset, consent remained unchecked and submission disabled until explicitly selected. The four distinct endpoints returned HTTP 200. DiaBD rendered eight SHAP rows, WHO rendered its chart result and both historical forms rendered their result region. Invalid input in both historical forms focused the invalid field. The first research step showed 20% progress. Selecting a prior cardiovascular event disabled WHO submission even after consent. The WHO age field referenced its rendered eligibility hint and unit. |
| Information controls | PASS | The comparison contained four rows when expanded in either language. Space activated its native summary. Escape closed the mobile drawer and returned focus to the opener. Keyboard input changed the selected graph node. All rendered section links on Home, Knowledge and Awareness resolved. The WHO fragment focused the chart form in both languages. |
| Data states | PASS | The empty local notices database produced the empty message in both languages. Blocking the request produced the failure message and Retry. Restoring the connection and using Retry restored the empty feed. |
| Role navigation and permissions | PASS | The synthetic patient opened the dashboard, inbox and directory. The approved doctor opened the workspace and inbox. The TOTP administrator opened overview, governance, privacy and audit. Additional tests covered doctor access gates, care coordination and privacy workflows. |
| Runtime exception monitoring | PASS | The final Edge sweep captured zero uncaught JavaScript exceptions. Network failures were deliberately induced for error-state checks. This measurement does not count every browser network or console warning. |
| Localization keys | PASS | The two active language dictionaries each have 270 keys. No one-sided keys were found. Every literal single-quoted `t('key')` reference scanned in JSX had an entry. The separate legacy JSON files also match at 13 keys each. |
| Backend phase suites A–G | FAIL | 48 of 49 tests passed on isolated databases. Phase A had 13/14. B had 6/6, C 8/8, D 5/5, E 8/8, F 4/4 and G 4/4. The failing `test_production_config_fails_closed` expects a production setting with absent origins to raise. The existing origin configuration supplies defaults. The test and configuration are outside these frontend edits. |
| Final-round DiaBD cutoff and neutral admin placeholder tests | PASS | The existing cutoff-display test, including missing-threshold behavior, and the neutral admin loading placeholder test both passed. |
| Historical database snapshot assertion | FAIL | The final-blocker test expects a previous database digest beginning `172efed4`. The current database already had a different digest before implementation. See integrity results below. |
| Frontend lint | BLOCKED | The existing `npm.cmd run lint` script invokes ESLint. The executable was unavailable in the installed frontend dependencies at baseline. No package was installed. |
| Full presentation launcher and live-service scripts | NOT RUN | Some explicitly address the existing presentation database, production path refusal code, or a fixed server port. The running UX checks used disposable databases and independent ports. |
| Assistive-technology and human-language review | NOT RUN | Document-width, focus and language checks do not establish screen-reader pronunciation, translation fluency for every research record, high-zoom legibility of every dense chart, or formal WCAG 2.2 AA compliance. |

The [390 px assessment screenshot](ux-verification/assessment-mobile.png) shows the page hierarchy, section links, eligibility information and wrapped bottom navigation in the final design. No before screenshot was retained.

The synthetic patient dashboard also passed the modal focus-entry, Tab-wrap, Escape and return-to-trigger checks. The dialog was cancelled without submitting a deletion. Independently blocking the notifications, appointment-history and care-journey reads produced three Retry controls. Restoring access and using them cleared all three errors.

## Integrity, access and information withheld

- The six production model artifacts and three research artifacts matched the published checksums in the README and `ML_Research/Competition_Readiness/ML_ARTIFACT_BASELINE.json`. The research-only v1 and v2 models, Phase 14 freeze manifest and verification document also matched their final-blocker reference hashes when checked independently of the database assertion.
- Fourteen of the fifteen entries in `phase06b_baseline_hashes.txt` matched on initial inspection. The exception was `backend/app/services/model_service.py`. Its before and after digest was `febbcd50a4c62f22f58733b863e1f5dbb01e35041859b0396d17b7138eeb3dfe`. Treat the old source-file baseline discrepancy separately from the passing model artifact verification.
- The production database's SHA-256 was `14b7d540d7097146907265724924b88839e1ed0f75703dfb189429ca463b9cb8` at baseline and after testing. Historical snapshot assertions should be reconciled with the database owner and repository history. This equivalence verifies the file bytes over the implementation interval.
- Patient identifiers, record bodies, device activity, private audit entries and credentials were excluded from documentation. Their authorized interfaces were retained. A fresh account cannot demonstrate every populated record state. No screenshots were taken inside role workspaces.

## Files changed by this implementation

These paths identify this implementation even where a file also contained pre-existing user edits. All frontend paths below are relative to `frontend/src`.

| Area | Files |
|---|---|
| Shell and navigation | `App.jsx`, `index.css`, `components/Navbar.jsx`, `components/Footer.jsx` |
| Shared UI | `components/ui/AccessibleModal.jsx`, `ClinicalCard.jsx`, `ClinicalInput.jsx`, `ClinicalSelect.jsx`, `MedicalButton.jsx`, `PageContainer.jsx`, `StepProgress.jsx`, and new sibling components `EvidenceDetails.jsx`, `SectionLinks.jsx`, `LoadFeedback.jsx` |
| Assessment and research | `pages/Assessment.jsx`, `BangladeshScreen.jsx`, `DiabetesPredict.jsx`, `CardioPredict.jsx`, `ExplainCenter.jsx`, `ModelEvaluation.jsx`, `FairnessDashboard.jsx`, `components/ResultCard.jsx`, `components/ShapChart.jsx` |
| Education and directories | `pages/Home.jsx`, `KnowledgeHub.jsx`, `KnowledgeArticle.jsx`, `KnowledgeGraph.jsx`, `HealthDevices.jsx`, `Hospitals.jsx`, `HospitalDetail.jsx`, `BloodNetwork.jsx`, `HealthNotice.jsx`, `components/AwarenessSection.jsx` |
| Accounts and role workspaces | `pages/Login.jsx`, `Register.jsx`, `Dashboard.jsx`, `DoctorDashboard.jsx`, `AdminDashboard.jsx`, `DoctorDirectory.jsx`, `Messages.jsx`, `components/Appointments.jsx`, `components/JourneyTimeline.jsx`, `components/NotificationCenter.jsx`, `components/StoryModal.jsx` |
| Briefing and evidence | `pages/Competition.jsx`, this report and the public mobile screenshot |

## Phase checklist and remaining work

| Phase | Status | Verification or follow-up |
|---|---|---|
| 0 · Inventory and baseline | Reviewed | Router, mounted pages, role gates, API services, dictionaries, governance sources, working tree, build and named artifacts inspected. |
| 1 · Shared design system | Implemented | Shared forms, disclosure, landmarks, primary button contrast, status feedback and modal keyboard behavior updated. |
| 2 · Device navigation | Implemented | Preserved breakpoints. Corrected labels, drawer height, focus return and mobile governance access. |
| 3 · Screening | Implemented | Four independent submissions and output regions verified. No inference or eligibility rule changed. |
| 4 · Scientific and educational views | Implemented | Local and global explanations separated. Quantitative evidence remains discoverable. Pages have relevant section-level navigation. |
| 5 · Role workspaces | Implemented and sampled | Normal role sign-in and representative routes verified. A populated case-by-case comparison of every appointment status, prior saved record, authoring and notification action remains open. |
| 6 · Supporting and public technical views | Implemented and sampled | Directory states, simulation controls, device labels, public governance and briefing navigation reviewed. |
| 7 · Regression and acceptance | Partial | Build, responsive and functional browser checks completed. Baseline failures, lint availability and the human review items below remain open. |

**Continuation checklist**

1. Reconcile the existing production CORS test expectation with security policy. Any backend change requires separate authorization.
2. Reconcile the historic database and service-file manifests with their owners. Preserve the current database and record approved provenance before changing any historical record.
3. Exercise populated synthetic care histories, long doctor guidelines, moderation, populated audits and all administrative actions at high browser zoom. Perform a screen-reader walkthrough in both languages and review Bengali wording with a fluent healthcare reviewer. Some pre-existing dashboard labels and scientific API text remain English in Bengali mode.
4. Restore the project's intended ESLint tooling through its dependency workflow and run the existing lint script.
5. Review existing clinical copy and older saved-result semantics against pathway-specific evaluation records. Conduct patient readability testing before making stronger claims about usability, clinical suitability, or regulatory readiness.
