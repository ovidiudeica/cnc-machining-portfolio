// Explicit identities; never derive IDs from current sorting or language.
const rows=[
  {
    "id": "DOC-haas-lathe-setup",
    "legacyId": "DOC-001",
    "url": "https://haascnc.com/service/online-operator-s-manuals/lathe-operator-s-manual/lathe---part-setup.html",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "Lathe chapter 8; machine revision not established",
      "scope": "Haas Lathe only; verify control and authorized procedure.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-haas-mill-programming",
    "legacyId": "DOC-002",
    "url": "https://haascnc.com/service/online-operator-s-manuals/mill-operator-s-manual/mill---basic-programming.html",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "Mill chapter 12; machine revision not established",
      "scope": "Haas Mill only; verify control version and options.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-haas-mill-g-codes",
    "legacyId": "DOC-003",
    "url": "https://haascnc.com/service/online-operator-s-manuals/mill-operator-s-manual/mill---g-codes.html",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "Mill chapter 17; machine revision not established",
      "scope": "Haas Mill dialect; code-by-code execution not validated.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-haas-mill-setup",
    "legacyId": "DOC-004",
    "url": "https://haascnc.com/service/online-operator-s-manuals/mill-operator-s-manual/mill---part-setup.html",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "Mill chapter 8; machine revision not established",
      "scope": "Haas Mill only; verify machine-specific procedure.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-fusion-milling-workflow",
    "legacyId": "DOC-005",
    "url": "https://help.autodesk.com/cloudhelp/ENU/Fusion-CAM/files/MFG-OVERVIEW-MILLING-WORKFLOW.htm",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "Online Fusion help; version not pinned",
      "scope": "CAM workflow, not validated shop-floor program.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-fusion-post-processing",
    "legacyId": "DOC-006",
    "url": "https://help.autodesk.com/cloudhelp/ENU/Fusion-CAM/files/MFG-POST-PROCESSING-OVERVIEW.htm",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "Online Fusion help; version not pinned",
      "scope": "Post configuration must match actual controller.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-iaqg-9102-fai",
    "legacyId": "DOC-007",
    "url": "https://iaqg.org/standard/9102-first-article-inspection-requirement/",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "9102 overview; governing revision/full text not verified",
      "scope": "Formal aerospace FAI when applicable; distinct from ordinary first-off inspection.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-ilac-g8",
    "legacyId": "DOC-008",
    "url": "https://ilac.org/publications-and-resources/ilac-guidance-series/",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "indexed-only",
      "edition": "G8:09/2019 indexed; current edition not established",
      "scope": "Laboratory decision-rule guidance; direct index retrieval failed.",
      "alternate": null,
      "evidence": "https://ilac.org/latest_ilac_news/revised-ilac-g8-published/"
    }
  },
  {
    "id": "DOC-vim-accuracy",
    "legacyId": "DOC-009",
    "url": "https://jcgm.bipm.org/vim/en/2.13.html",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "VIM3, 2.13",
      "scope": "Metrology terminology; not a tolerance acceptance rule.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-vim-trueness",
    "legacyId": "DOC-010",
    "url": "https://jcgm.bipm.org/vim/en/2.14.html",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "VIM3, 2.14",
      "scope": "Distinguish trueness from accuracy.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-vim-precision",
    "legacyId": "DOC-011",
    "url": "https://jcgm.bipm.org/vim/en/2.15.html",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "VIM3, 2.15",
      "scope": "Precision under specified measurement conditions.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-vim-repeatability-conditions",
    "legacyId": "DOC-012",
    "url": "https://jcgm.bipm.org/vim/en/2.20.html",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "VIM3, 2.20",
      "scope": "Specified repeatability conditions.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-vim-repeatability",
    "legacyId": "DOC-013",
    "url": "https://jcgm.bipm.org/vim/en/2.21.html",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "VIM3, 2.21",
      "scope": "Terminology, not evidence of practical competence.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-haas-mill-m-codes-ro",
    "legacyId": "DOC-014",
    "url": "https://legacy-aem.haascnc.com/ro/service/online-operator-s-manuals/mill-operator-s-manual/mill---m-codes.html",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "alternate-retrieved",
      "edition": "Romanian Mill chapter 18 on alternate URL",
      "scope": "Original not retrieved; official alternate checked, not universal M-code behavior.",
      "alternate": "https://www.haascnc.com/ro/service/online-operator-s-manuals/mill-operator-s-manual/mill---m-codes.html",
      "evidence": null
    }
  },
  {
    "id": "DOC-skills-england-machining-technician",
    "legacyId": "DOC-015",
    "url": "https://occupational-maps.skillsengland.education.gov.uk/maps/occupation/OCC1305",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "OCC1305; ST1305 Level 3",
      "scope": "Occupational reference, not qualification verification.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-autodesk-three-five-axis",
    "legacyId": "DOC-016",
    "url": "https://www.autodesk.com/products/fusion-360/blog/3-axis-vs-5-axis-machining/",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "Article dated 2026-10-09 as retrieved",
      "scope": "Vendor explanatory article, not standard or cost guarantee.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-hse-puwer",
    "legacyId": "DOC-017",
    "url": "https://www.hse.gov.uk/work-equipment-machinery/puwer-overview.htm",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "PUWER 1998 overview",
      "scope": "GB guidance; not employer risk assessment.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-hse-training-competence",
    "legacyId": "DOC-018",
    "url": "https://www.hse.gov.uk/work-equipment-machinery/training-competence.htm",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "HSE web guidance; edition not identified",
      "scope": "Training context, not authorization to operate.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-linuxcnc-machine-overview",
    "legacyId": "DOC-019",
    "url": "https://www.linuxcnc.org/docs/html/gcode/machining-center.html",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "Online interpreter docs; version not pinned",
      "scope": "LinuxCNC perspective; other kinematics/controllers differ.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-linuxcnc-g7-g8",
    "legacyId": "DOC-020",
    "url": "https://www.linuxcnc.org/docs/stable/html/gcode/g-code.html",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "Stable online docs; exact release not pinned",
      "scope": "G7/G8 radius and diameter modes in LinuxCNC, not universal.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-polimill-machining-centres",
    "legacyId": "DOC-021",
    "url": "https://www.polimill.polimi.it/en/digital-machining/l1-001/",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "Machining Centers course; edition not identified",
      "scope": "Educational classification, not competence proof.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-sandvik-boring",
    "legacyId": "DOC-022",
    "url": "https://www.sandvik.coromant.com/en-gb/knowledge/boring",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "Web article; edition not identified",
      "scope": "Vendor guidance, not specific setup approval.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-sandvik-milling",
    "legacyId": "DOC-023",
    "url": "https://www.sandvik.coromant.com/en-gb/knowledge/milling",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "Web article; edition not identified",
      "scope": "Vendor guidance, not machine-specific cutting parameters.",
      "alternate": null,
      "evidence": null
    }
  },
  {
    "id": "DOC-sandvik-external-turning",
    "legacyId": "DOC-024",
    "url": "https://www.sandvik.coromant.com/en-us/knowledge/general-turning/external-turning",
    "review": {
      "checkedAt": "2026-12-24",
      "availability": "retrieved",
      "edition": "Web article; edition not identified",
      "scope": "Verify material, tool and setup locally.",
      "alternate": null,
      "evidence": null
    }
  }
];
const byURL=new Map(rows.map(x=>[x.url,x]));
const byId=new Map(rows.flatMap(x=>[[x.id,x],[x.legacyId,x]]));
export function documentIdentity(url){const r=byURL.get(url);if(!r)throw Error('Unregistered documentation source');return structuredClone(r);}
export function documentAnchor(id){return byId.get(id)?.id??null;}
export function documentRegistry(){return structuredClone(rows);}
