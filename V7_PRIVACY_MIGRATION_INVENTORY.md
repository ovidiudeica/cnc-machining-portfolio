# 12.10.1 Privacy Migration Inventory & Schema Reconciliation
Baseline main docs/data/portfolio.json; inventory contains counts and field names only, no owner values.
```json
{
  "roots": [
    "certificates",
    "courses",
    "curriculum",
    "exercisePlans",
    "exercises",
    "glossary",
    "journal",
    "modules",
    "programs",
    "projectPlans",
    "projects",
    "sections",
    "skillCategories",
    "skills",
    "skillsUpdated",
    "sourceReview",
    "trainingPhase",
    "trainingStages",
    "transferableSkills"
  ],
  "privateRoots": {
    "journal": 6,
    "projects": 0,
    "certificates": 0,
    "exercises": 0,
    "transferableSkills": 5,
    "skillsUpdated": "string",
    "trainingPhase": "object"
  },
  "modules": {
    "body": 12,
    "id": 24,
    "lessons": 24,
    "links": 24,
    "skillIds": 24,
    "stageIds": 24,
    "status": 24,
    "title": 24
  },
  "lessons": {
    "adaptive": 3,
    "assessment": 3,
    "assessmentAttempts": 1,
    "body": 192,
    "contentStandard": 3,
    "diagram": 12,
    "examples": 3,
    "exercises": 3,
    "id": 192,
    "illustrations": 3,
    "interactiveTools": 2,
    "objectives": 3,
    "recordedAnswers": 1,
    "referenceValidation": 3,
    "references": 3,
    "reviewQuestions": 3,
    "revisionQuiz": 3,
    "simulations": 3,
    "status": 192,
    "studySections": 3,
    "studyVersion": 3,
    "title": 192,
    "vocabulary": 3
  },
  "skills": {
    "assessmentDate": 22,
    "category": 22,
    "certified": 22,
    "evidence": 22,
    "id": 22,
    "level": 22,
    "status": 22,
    "title": 22
  },
  "courses": {
    "body": 6,
    "id": 6,
    "issuer": 6,
    "links": 6,
    "skillIds": 6,
    "status": 6,
    "title": 6
  },
  "stages": {
    "assessmentGate": 4,
    "body": 4,
    "courseIds": 4,
    "id": 4,
    "links": 4,
    "moduleIds": 4,
    "prerequisiteStageIds": 4,
    "referenceModuleIds": 4,
    "status": 4,
    "title": 4
  },
  "plans": {
    "body": 44,
    "category": 40,
    "difficulty": 46,
    "id": 50,
    "links": 42,
    "mode": 50,
    "solution": 50,
    "status": 50,
    "title": 50
  },
  "projectPlans": {
    "body": 10,
    "difficulty": 10,
    "id": 10,
    "links": 8,
    "mode": 10,
    "objective": 10,
    "status": 10,
    "title": 10
  }
}
```
Existing migration v1 splits known roots and fields into publicCandidate and v2 legacyEvidence paths; encrypted migration backup v2 seals both halves and restores original JSON. Operational v5 bundle requires exactly evidence,records,reviews,skills,version; v4 records require versioned criteria and outcomes. Neither v2 envelope nor arbitrary legacy evidence is accepted by v5. Do not fabricate criteria or mastery or discard legacy data to fit v5.
Classification: journal, actual projects/certificates/exercises, transferableSkills, skillsUpdated, trainingPhase private; module/stage/course status, skill level/status/certified/evidence/assessmentDate, lesson status/assessment/recordedAnswers/assessmentAttempts private. Public definitions require nested content review; plan status must be excluded from public projection. Existing migration passes plan roots wholesale and is not a publication sanitizer. Public free text and URLs require review. Unknown fields fail closed. Browser schema1 backups are a separate source, not included in this inventory.
Proposed next rehearsal: synthetic source covering all observed roots/fields, encrypted v2 roundtrip, tamper/wrong password/unknown fields, source unchanged; separate operational v5 empty validated records, no inferred mastery. Design explicit encrypted archival compatibility before owner migration; retain original backup, verify restoration before any deletion. No real owner backup created or migrated. No public history remediation yet. No production changes. Conditional inventory only. Next 12.10.2 synthetic reversible migration and backup rehearsal.
