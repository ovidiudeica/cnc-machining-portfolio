# Learning Experience v6.2

Development branch: learning-experience-v62. Preserve historical assessments, bilingual UI, static GitHub Pages and local-only personal learning data.

## Delivery stages
1. Learning dashboard: derive progress and next lesson from curriculum; distinguish theory from practical competence.
2. Revision centre: use the existing due-based scheduler; distinguish unreviewed, due and upcoming.
3. Mistake notebook: stable question IDs, local-only records, backup compatibility and explicit deletion.
4. Retention tracking: separate local revision evidence from official historical assessments.
5. Lesson navigation: accessible section controls, full reading and print modes, preserve state.
6. Responsive and accessibility checks; bilingual regression tests, backup migration, deployed-file checks.
7. Controlled merge and published QA.
8. Documentation and branch cleanup.

No private learning records are committed. No practical qualification or certification is inferred from theory scores. Release requires successful local and published QA. Independent technical validation remains pending.

## Stage 05 — Lesson Navigation & Study Modes
- Full reading remains the default; section-by-section mode offers a labelled selector, previous/next controls and a live section count. The full contents and existing topic anchors remain available.
- View mode and section are stored per lesson under the existing private local study prefix and accepted in schema-1 backups. Existing notes, quizzes, recorded assessments and revision history are not rewritten by changing modes.
- Printing opens the full lesson independently of the selected screen section; personal inputs and navigation controls are excluded. After printing, the selected screen section is restored. Collapsed model answers are not automatically opened.
- QA: integrity/backup checks and browser regression covering focus, navigation, language switching, reload, print and notes. No production publication in this stage.

## Stage 06 — Responsive & Accessibility QA
- Fix dashboard reflow, labelled delete actions, concise live status announcements and focus after deletion. Keep the current training navigation group open and return focus on drawer close.
- Preserve the quiz panel and heading across retries so lesson navigation remains valid. Include interactive panels as section choices.
- Add responsive tests for 320, 390, 768 and 1440 CSS pixels, EN/RO, keyboard controls, section selection, and screenshots. Use deterministic incorrect answers rather than depending on randomized option order.
- Exercise legacy and v6.2 schema-1 backups together, with historical scores unchanged. Include dashboard HTML/JS in the published-file comparison before browser QA.
- Published checks are prepared here, but run against production only at stage 07. Automated structural and keyboard checks are not a full WCAG conformance audit.

## Stage 07 — Controlled merge and publication

Released on 2026-12-20. PR [#4](https://github.com/ovidiudeica/cnc-machining-portfolio/pull/4) merged development head `eac9534d7774b2e92ec34ca6f86bd8861fa0d502` into main as `2e78fae616bda302e61a461dc678962c09ea473f` with identical Git tree `0d76fd7880d87c9f2dc739f8821ec6a8be9d94cf`.

| Evidence | Result |
| --- | --- |
| [Pre-merge integrity QA](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50630002855) | PASS |
| [Pre-merge browser QA](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50630002842) | PASS |
| [Main integrity QA](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50630547148) | PASS |
| [Main browser QA](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50630547231) — local Chromium | 19 passed |
| Main browser QA — published Chromium | 19 passed |
| Published asset byte equality (including dashboard) | PASS |
| [GitHub Pages deployment](https://github.com/ovidiudeica/cnc-machining-portfolio/actions/runs/50630545952) | PASS |

## Stage 08 — Documentation and repository cleanup

- README, changelog, maintenance guide and this record updated to identify v6.2 as the validated functional release. Corrected the obsolete README link to the missing learning content standard by linking to the existing adaptive learning standard.
- Curriculum data was not changed by the release: 192 lessons, 3 completed theory lessons and 26/26 historical theory points. Personal learning records remain local.
- The development branch had zero commits unmerged into main and no file differences at the release merge. It is eligible for deletion after documentation QA. Branch deletion is left to the repository owner; no history rewrite.
- Documentation-only closeout changes do not change published website assets. Recheck workflows for the closeout commit.
- Independent technical validation, hands-on competence and comprehensive accessibility conformance are not claimed.
