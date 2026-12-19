# Living Portfolio — maintenance / Întreținere

The public site reads `docs/data/portfolio.json`. Update this file after each approved milestone; do not edit the homepage to add routine records. Keep English and Romanian text together as `{ "en": "...", "ro": "..." }`. Use stable unique IDs for courses and projects. Journal dates use ISO YYYY-MM-DD. Status values: identified, planned, in-progress, completed, certified, on-hold, under-consideration, archived, not-assessed. Never mark completion without the learner's confirmation. Distinguish theoretical learning, simulation and supervised practical work. Store original technical files in existing repository folders; do not publish confidential employer information or copyrighted course materials. Update the private Google Drive master plan separately. GitHub Pages deploys from main/docs.

## Română

Actualizează fișierul JSON după fiecare etapă aprobată. Păstrează identificatorii unici și istoricul schimbărilor de direcție; arhivează modulele abandonate, fără a șterge progresul. Nu declara competențe sau certificări neconfirmate. Separă teoria, simularea și practica supravegheată. Documentele private rămân în Google Drive.

## Current implementation

Static HTML/CSS/JavaScript with JSON data, no build dependency. Jekyll migration and individual detail pages are optional future work. Browser and deployment checks are required after changes.
