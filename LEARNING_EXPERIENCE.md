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
