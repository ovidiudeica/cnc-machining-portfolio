// Public title/ID projection only; no learning records.
export default {
  "version": 1,
  "sourceRevision": "5.1",
  "stages": [
    {
      "id": "STAGE-01",
      "title": {
        "en": "CNC Operator",
        "ro": "Operator CNC"
      },
      "moduleIds": [
        "intro",
        "safety",
        "anatomy",
        "drawings",
        "materials",
        "tools",
        "metrology",
        "operations",
        "quality",
        "operator-controls"
      ]
    },
    {
      "id": "STAGE-02",
      "title": {
        "en": "CNC Setter",
        "ro": "Reglor CNC"
      },
      "moduleIds": [
        "workholding",
        "coordinates",
        "parameters",
        "setter-tooling",
        "setter-proving"
      ]
    },
    {
      "id": "STAGE-03",
      "title": {
        "en": "CNC Programmer",
        "ro": "Programator CNC"
      },
      "moduleIds": [
        "program-basics",
        "program-mill",
        "program-lathe",
        "program-verify"
      ]
    },
    {
      "id": "STAGE-04",
      "title": {
        "en": "CAD/CAM & Advanced Machining",
        "ro": "CAD/CAM și prelucrare avansată"
      },
      "moduleIds": [
        "cad-model",
        "cam-mill",
        "cam-lathe",
        "cam-verify",
        "advanced-machining"
      ]
    }
  ],
  "modules": [
    {
      "id": "intro",
      "title": {
        "en": "Introduction to CNC Machining",
        "ro": "Introducere în prelucrarea CNC"
      },
      "lessons": [
        {
          "id": "intro-intro",
          "title": {
            "en": "What is CNC Machining?",
            "ro": "Ce este prelucrarea CNC?"
          }
        },
        {
          "id": "intro-02",
          "title": {
            "en": "Manufacturing workflow",
            "ro": "Fluxul de fabricație"
          }
        },
        {
          "id": "intro-03",
          "title": {
            "en": "Machine types and axes",
            "ro": "Tipuri de mașini și axe"
          }
        },
        {
          "id": "intro-04",
          "title": {
            "en": "Process planning",
            "ro": "Planificarea procesului"
          }
        },
        {
          "id": "intro-05",
          "title": {
            "en": "Production types",
            "ro": "Tipuri de producție"
          }
        },
        {
          "id": "intro-06",
          "title": {
            "en": "Digital manufacturing chain",
            "ro": "Lanțul digital de fabricație"
          }
        },
        {
          "id": "intro-07",
          "title": {
            "en": "Process capability",
            "ro": "Capabilitatea procesului"
          }
        },
        {
          "id": "intro-08",
          "title": {
            "en": "Operator and programmer roles",
            "ro": "Rolurile operatorului și programatorului"
          }
        },
        {
          "id": "intro-09",
          "title": {
            "en": "Cycle time",
            "ro": "Timp de ciclu"
          }
        },
        {
          "id": "intro-10",
          "title": {
            "en": "Manufacturing documentation",
            "ro": "Documentația fabricației"
          }
        }
      ]
    },
    {
      "id": "safety",
      "title": {
        "en": "Machine Safety",
        "ro": "Siguranța mașinilor"
      },
      "lessons": [
        {
          "id": "safety-intro",
          "title": {
            "en": "Core principles — introductory reference",
            "ro": "Principii de bază — referință introductivă"
          }
        },
        {
          "id": "safety-02",
          "title": {
            "en": "Hazards and protective measures",
            "ro": "Pericole și măsuri de protecție"
          }
        },
        {
          "id": "safety-03",
          "title": {
            "en": "Stopping and isolation",
            "ro": "Oprire și izolare"
          }
        },
        {
          "id": "safety-04",
          "title": {
            "en": "Metalworking fluids",
            "ro": "Fluide de prelucrare"
          }
        },
        {
          "id": "safety-05",
          "title": {
            "en": "Chip hazards",
            "ro": "Pericolele așchiilor"
          }
        },
        {
          "id": "safety-06",
          "title": {
            "en": "Risk assessment",
            "ro": "Evaluarea riscurilor"
          }
        },
        {
          "id": "safety-07",
          "title": {
            "en": "PUWER principles",
            "ro": "Principiile PUWER"
          }
        },
        {
          "id": "safety-08",
          "title": {
            "en": "Manual handling",
            "ro": "Manipulare manuală"
          }
        },
        {
          "id": "safety-09",
          "title": {
            "en": "Noise exposure",
            "ro": "Expunerea la zgomot"
          }
        },
        {
          "id": "safety-10",
          "title": {
            "en": "Incident reporting",
            "ro": "Raportarea incidentelor"
          }
        }
      ]
    },
    {
      "id": "anatomy",
      "title": {
        "en": "CNC Machine Anatomy",
        "ro": "Anatomia mașinilor CNC"
      },
      "lessons": [
        {
          "id": "anatomy-intro",
          "title": {
            "en": "Core principles — introductory reference",
            "ro": "Principii de bază — referință introductivă"
          }
        },
        {
          "id": "anatomy-02",
          "title": {
            "en": "Motion and feedback",
            "ro": "Mișcare și reacție"
          }
        },
        {
          "id": "anatomy-03",
          "title": {
            "en": "Spindle and auxiliary systems",
            "ro": "Arbore principal și sisteme auxiliare"
          }
        },
        {
          "id": "anatomy-04",
          "title": {
            "en": "Machine rigidity",
            "ro": "Rigiditatea mașinii"
          }
        },
        {
          "id": "anatomy-05",
          "title": {
            "en": "Tool interfaces",
            "ro": "Interfețe de scule"
          }
        },
        {
          "id": "anatomy-06",
          "title": {
            "en": "Thermal behaviour",
            "ro": "Comportament termic"
          }
        },
        {
          "id": "anatomy-07",
          "title": {
            "en": "Axis travel and limits",
            "ro": "Curse și limite ale axelor"
          }
        },
        {
          "id": "anatomy-08",
          "title": {
            "en": "Machine reference",
            "ro": "Referința mașinii"
          }
        },
        {
          "id": "anatomy-09",
          "title": {
            "en": "Positioning and repeatability",
            "ro": "Poziționare și repetabilitate"
          }
        },
        {
          "id": "anatomy-10",
          "title": {
            "en": "Control interfaces",
            "ro": "Interfețele comenzii"
          }
        }
      ]
    },
    {
      "id": "drawings",
      "title": {
        "en": "Engineering Drawings",
        "ro": "Desene tehnice"
      },
      "lessons": [
        {
          "id": "drawings-intro",
          "title": {
            "en": "Core principles — introductory reference",
            "ro": "Principii de bază — referință introductivă"
          }
        },
        {
          "id": "drawings-02",
          "title": {
            "en": "Views, dimensions and units",
            "ro": "Vederi, dimensiuni și unități"
          }
        },
        {
          "id": "drawings-03",
          "title": {
            "en": "Limits and geometric requirements",
            "ro": "Limite și cerințe geometrice"
          }
        },
        {
          "id": "drawings-04",
          "title": {
            "en": "Projection conventions",
            "ro": "Convenții de proiecție"
          }
        },
        {
          "id": "drawings-05",
          "title": {
            "en": "Surface texture symbols",
            "ro": "Simboluri de textură superficială"
          }
        },
        {
          "id": "drawings-06",
          "title": {
            "en": "Threads and holes",
            "ro": "Filete și găuri"
          }
        },
        {
          "id": "drawings-07",
          "title": {
            "en": "Dimension chains",
            "ro": "Lanțuri de cote"
          }
        },
        {
          "id": "drawings-08",
          "title": {
            "en": "Fits and clearances",
            "ro": "Ajustaje și jocuri"
          }
        },
        {
          "id": "drawings-09",
          "title": {
            "en": "Geometric form",
            "ro": "Formă geometrică"
          }
        },
        {
          "id": "drawings-10",
          "title": {
            "en": "Drawing revision review",
            "ro": "Verificarea reviziei desenului"
          }
        }
      ]
    },
    {
      "id": "materials",
      "title": {
        "en": "Engineering Materials",
        "ro": "Materiale inginerești"
      },
      "lessons": [
        {
          "id": "materials-intro",
          "title": {
            "en": "Core principles — introductory reference",
            "ro": "Principii de bază — referință introductivă"
          }
        },
        {
          "id": "materials-02",
          "title": {
            "en": "Material families",
            "ro": "Familii de materiale"
          }
        },
        {
          "id": "materials-03",
          "title": {
            "en": "Hardness and machinability",
            "ro": "Duritate și prelucrabilitate"
          }
        },
        {
          "id": "materials-04",
          "title": {
            "en": "Heat treatment",
            "ro": "Tratament termic"
          }
        },
        {
          "id": "materials-05",
          "title": {
            "en": "Work hardening",
            "ro": "Ecruisare"
          }
        },
        {
          "id": "materials-06",
          "title": {
            "en": "Material traceability",
            "ro": "Trasabilitatea materialului"
          }
        },
        {
          "id": "materials-07",
          "title": {
            "en": "Ferrous and non-ferrous alloys",
            "ro": "Aliaje feroase și neferoase"
          }
        },
        {
          "id": "materials-08",
          "title": {
            "en": "Thermal conductivity",
            "ro": "Conductivitate termică"
          }
        },
        {
          "id": "materials-09",
          "title": {
            "en": "Residual stress",
            "ro": "Tensiuni reziduale"
          }
        },
        {
          "id": "materials-10",
          "title": {
            "en": "Material allowance",
            "ro": "Adaos de prelucrare"
          }
        }
      ]
    },
    {
      "id": "metrology",
      "title": {
        "en": "Metrology & Tolerances",
        "ro": "Metrologie și toleranțe"
      },
      "lessons": [
        {
          "id": "metrology-intro",
          "title": {
            "en": "Core principles — introductory reference",
            "ro": "Principii de bază — referință introductivă"
          }
        },
        {
          "id": "metrology-02",
          "title": {
            "en": "Instrument selection",
            "ro": "Selectarea instrumentului"
          }
        },
        {
          "id": "metrology-03",
          "title": {
            "en": "Measurement decisions",
            "ro": "Decizii de măsurare"
          }
        },
        {
          "id": "metrology-04",
          "title": {
            "en": "Zero and calibration",
            "ro": "Zero și calibrare"
          }
        },
        {
          "id": "metrology-05",
          "title": {
            "en": "Thermal expansion",
            "ro": "Dilatare termică"
          }
        },
        {
          "id": "metrology-06",
          "title": {
            "en": "Measurement repeatability",
            "ro": "Repetabilitatea măsurării"
          }
        },
        {
          "id": "metrology-07",
          "title": {
            "en": "Measurement uncertainty",
            "ro": "Incertitudinea măsurării"
          }
        },
        {
          "id": "metrology-08",
          "title": {
            "en": "Gauge blocks",
            "ro": "Cale plan-paralele"
          }
        },
        {
          "id": "metrology-09",
          "title": {
            "en": "CMM fundamentals",
            "ro": "Fundamente CMM"
          }
        },
        {
          "id": "metrology-10",
          "title": {
            "en": "Measurement exercise",
            "ro": "Exercițiu de măsurare"
          }
        }
      ]
    },
    {
      "id": "tools",
      "title": {
        "en": "Cutting Tools",
        "ro": "Scule așchietoare"
      },
      "lessons": [
        {
          "id": "tools-intro",
          "title": {
            "en": "Core principles — introductory reference",
            "ro": "Principii de bază — referință introductivă"
          }
        },
        {
          "id": "tools-02",
          "title": {
            "en": "Tool geometry and materials",
            "ro": "Geometria și materialele sculelor"
          }
        },
        {
          "id": "tools-03",
          "title": {
            "en": "Wear and tool identification",
            "ro": "Uzura și identificarea sculelor"
          }
        },
        {
          "id": "tools-04",
          "title": {
            "en": "Indexable inserts",
            "ro": "Plăcuțe amovibile"
          }
        },
        {
          "id": "tools-05",
          "title": {
            "en": "Tool overhang",
            "ro": "Lungimea în consolă a sculei"
          }
        },
        {
          "id": "tools-06",
          "title": {
            "en": "Runout",
            "ro": "Bătaie radială"
          }
        },
        {
          "id": "tools-07",
          "title": {
            "en": "Tool life",
            "ro": "Durata de viață a sculei"
          }
        },
        {
          "id": "tools-08",
          "title": {
            "en": "Chip breakers",
            "ro": "Spărgătoare de așchii"
          }
        },
        {
          "id": "tools-09",
          "title": {
            "en": "Tool identification records",
            "ro": "Evidența identificării sculelor"
          }
        },
        {
          "id": "tools-10",
          "title": {
            "en": "Cutting edge radius",
            "ro": "Raza muchiei așchietoare"
          }
        }
      ]
    },
    {
      "id": "parameters",
      "title": {
        "en": "Cutting Parameters",
        "ro": "Parametri de așchiere"
      },
      "lessons": [
        {
          "id": "parameters-intro",
          "title": {
            "en": "Core principles — introductory reference",
            "ro": "Principii de bază — referință introductivă"
          }
        },
        {
          "id": "parameters-02",
          "title": {
            "en": "Spindle speed and feed calculations",
            "ro": "Calculul turației și avansului"
          }
        },
        {
          "id": "parameters-03",
          "title": {
            "en": "Engagement and process limits",
            "ro": "Angajarea sculei și limitele procesului"
          }
        },
        {
          "id": "parameters-04",
          "title": {
            "en": "Turning feed arithmetic",
            "ro": "Calculul avansului la strunjire"
          }
        },
        {
          "id": "parameters-05",
          "title": {
            "en": "Material removal rate",
            "ro": "Debit de material îndepărtat"
          }
        },
        {
          "id": "parameters-06",
          "title": {
            "en": "Cutting power concepts",
            "ro": "Concepte privind puterea de așchiere"
          }
        },
        {
          "id": "parameters-07",
          "title": {
            "en": "Unit consistency",
            "ro": "Coerența unităților"
          }
        },
        {
          "id": "parameters-08",
          "title": {
            "en": "Constant surface speed concept",
            "ro": "Conceptul vitezei de așchiere constante"
          }
        },
        {
          "id": "parameters-09",
          "title": {
            "en": "Theoretical machining time",
            "ro": "Timp teoretic de prelucrare"
          }
        },
        {
          "id": "parameters-10",
          "title": {
            "en": "Parameter sensitivity",
            "ro": "Sensibilitatea parametrilor"
          }
        }
      ]
    },
    {
      "id": "coordinates",
      "title": {
        "en": "Coordinate Systems",
        "ro": "Sisteme de coordonate"
      },
      "lessons": [
        {
          "id": "coordinates-intro",
          "title": {
            "en": "Core principles — introductory reference",
            "ro": "Principii de bază — referință introductivă"
          }
        },
        {
          "id": "coordinates-02",
          "title": {
            "en": "Absolute and incremental positions",
            "ro": "Poziții absolute și incrementale"
          }
        },
        {
          "id": "coordinates-03",
          "title": {
            "en": "Origins and offsets",
            "ro": "Origini și corecții"
          }
        },
        {
          "id": "coordinates-04",
          "title": {
            "en": "Cartesian geometry",
            "ro": "Geometrie carteziană"
          }
        },
        {
          "id": "coordinates-05",
          "title": {
            "en": "Plane selection",
            "ro": "Selectarea planului"
          }
        },
        {
          "id": "coordinates-06",
          "title": {
            "en": "Coordinate transformations",
            "ro": "Transformări de coordonate"
          }
        },
        {
          "id": "coordinates-07",
          "title": {
            "en": "Signed coordinates",
            "ro": "Coordonate cu semn"
          }
        },
        {
          "id": "coordinates-08",
          "title": {
            "en": "Circular geometry",
            "ro": "Geometrie circulară"
          }
        },
        {
          "id": "coordinates-09",
          "title": {
            "en": "Angular conventions",
            "ro": "Convenții unghiulare"
          }
        },
        {
          "id": "coordinates-10",
          "title": {
            "en": "Coordinate exercise",
            "ro": "Exercițiu de coordonate"
          }
        }
      ]
    },
    {
      "id": "workholding",
      "title": {
        "en": "Workholding & Fixtures",
        "ro": "Fixarea pieselor și dispozitive"
      },
      "lessons": [
        {
          "id": "workholding-intro",
          "title": {
            "en": "Core principles — introductory reference",
            "ro": "Principii de bază — referință introductivă"
          }
        },
        {
          "id": "workholding-02",
          "title": {
            "en": "Location and restraint",
            "ro": "Poziționare și imobilizare"
          }
        },
        {
          "id": "workholding-03",
          "title": {
            "en": "Fixture types and deformation",
            "ro": "Tipuri de dispozitive și deformare"
          }
        },
        {
          "id": "workholding-04",
          "title": {
            "en": "Degrees of freedom",
            "ro": "Grade de libertate"
          }
        },
        {
          "id": "workholding-05",
          "title": {
            "en": "Repeatable location",
            "ro": "Poziționare repetabilă"
          }
        },
        {
          "id": "workholding-06",
          "title": {
            "en": "Fixture accessibility",
            "ro": "Accesibilitatea dispozitivului"
          }
        },
        {
          "id": "workholding-07",
          "title": {
            "en": "Locating datums",
            "ro": "Referințe de poziționare"
          }
        },
        {
          "id": "workholding-08",
          "title": {
            "en": "Soft jaws concept",
            "ro": "Conceptul bacurilor moi"
          }
        },
        {
          "id": "workholding-09",
          "title": {
            "en": "Support and deflection",
            "ro": "Susținere și deformare"
          }
        },
        {
          "id": "workholding-10",
          "title": {
            "en": "Fixture documentation",
            "ro": "Documentația dispozitivului"
          }
        }
      ]
    },
    {
      "id": "operations",
      "title": {
        "en": "Milling & Turning Principles",
        "ro": "Principiile frezării și strunjirii"
      },
      "lessons": [
        {
          "id": "operations-intro",
          "title": {
            "en": "Core principles — introductory reference",
            "ro": "Principii de bază — referință introductivă"
          }
        },
        {
          "id": "operations-02",
          "title": {
            "en": "Milling operations",
            "ro": "Operații de frezare"
          }
        },
        {
          "id": "operations-03",
          "title": {
            "en": "Turning operations",
            "ro": "Operații de strunjire"
          }
        },
        {
          "id": "operations-04",
          "title": {
            "en": "Conventional and climb milling",
            "ro": "Frezare în contra avansului și în sensul avansului"
          }
        },
        {
          "id": "operations-05",
          "title": {
            "en": "Hole-making processes",
            "ro": "Procese de realizare a găurilor"
          }
        },
        {
          "id": "operations-06",
          "title": {
            "en": "Surface finish influences",
            "ro": "Factorii finisării suprafeței"
          }
        },
        {
          "id": "operations-07",
          "title": {
            "en": "Roughing and finishing allowance",
            "ro": "Adaos pentru degroșare și finisare"
          }
        },
        {
          "id": "operations-08",
          "title": {
            "en": "Thread geometry",
            "ro": "Geometria filetului"
          }
        },
        {
          "id": "operations-09",
          "title": {
            "en": "Chamfers and radii",
            "ro": "Teșituri și raze"
          }
        },
        {
          "id": "operations-10",
          "title": {
            "en": "Process selection exercise",
            "ro": "Exercițiu de selecție a procesului"
          }
        }
      ]
    },
    {
      "id": "quality",
      "title": {
        "en": "Quality Control",
        "ro": "Controlul calității"
      },
      "lessons": [
        {
          "id": "quality-intro",
          "title": {
            "en": "Core principles — introductory reference",
            "ro": "Principii de bază — referință introductivă"
          }
        },
        {
          "id": "quality-02",
          "title": {
            "en": "Inspection and traceability",
            "ro": "Inspecție și trasabilitate"
          }
        },
        {
          "id": "quality-03",
          "title": {
            "en": "Nonconformity and process variation",
            "ro": "Neconformitate și variația procesului"
          }
        },
        {
          "id": "quality-04",
          "title": {
            "en": "First-off inspection",
            "ro": "Inspecția primei piese"
          }
        },
        {
          "id": "quality-05",
          "title": {
            "en": "Statistical variation",
            "ro": "Variație statistică"
          }
        },
        {
          "id": "quality-06",
          "title": {
            "en": "Corrective action",
            "ro": "Acțiune corectivă"
          }
        },
        {
          "id": "quality-07",
          "title": {
            "en": "Control charts",
            "ro": "Diagrame de control"
          }
        },
        {
          "id": "quality-08",
          "title": {
            "en": "Capability indices",
            "ro": "Indici de capabilitate"
          }
        },
        {
          "id": "quality-09",
          "title": {
            "en": "Root cause analysis",
            "ro": "Analiza cauzei fundamentale"
          }
        },
        {
          "id": "quality-10",
          "title": {
            "en": "Inspection report exercise",
            "ro": "Exercițiu de raport de inspecție"
          }
        }
      ]
    },
    {
      "id": "operator-controls",
      "title": {
        "en": "Machine Controls & Production Operation",
        "ro": "Comenzi și operare în producție"
      },
      "lessons": [
        {
          "id": "operator-controls-01",
          "title": {
            "en": "Panel and operating modes",
            "ro": "Panou și moduri de operare"
          }
        },
        {
          "id": "operator-controls-02",
          "title": {
            "en": "Approved job and setup checks",
            "ro": "Verificarea lucrării și reglajului aprobat"
          }
        },
        {
          "id": "operator-controls-03",
          "title": {
            "en": "Machine status and alarms",
            "ro": "Starea mașinii și alarme"
          }
        },
        {
          "id": "operator-controls-04",
          "title": {
            "en": "Cycle monitoring",
            "ro": "Monitorizarea ciclului"
          }
        },
        {
          "id": "operator-controls-05",
          "title": {
            "en": "Safe loading and unloading",
            "ro": "Încărcare și descărcare în siguranță"
          }
        },
        {
          "id": "operator-controls-06",
          "title": {
            "en": "Shift handover and escalation",
            "ro": "Predarea schimbului și escaladare"
          }
        }
      ]
    },
    {
      "id": "setter-tooling",
      "title": {
        "en": "Tool Setup & Offsets",
        "ro": "Reglarea sculelor și corecții"
      },
      "lessons": [
        {
          "id": "setter-tooling-01",
          "title": {
            "en": "Toolholder compatibility",
            "ro": "Compatibilitatea portsculelor"
          }
        },
        {
          "id": "setter-tooling-02",
          "title": {
            "en": "Tool assembly and inspection",
            "ro": "Asamblarea și inspecția sculelor"
          }
        },
        {
          "id": "setter-tooling-03",
          "title": {
            "en": "Tool measurement principles",
            "ro": "Principii de măsurare a sculelor"
          }
        },
        {
          "id": "setter-tooling-04",
          "title": {
            "en": "Length and radius offsets",
            "ro": "Corecții de lungime și rază"
          }
        },
        {
          "id": "setter-tooling-05",
          "title": {
            "en": "Turning tool geometry offsets",
            "ro": "Corecții geometrice la strunjire"
          }
        },
        {
          "id": "setter-tooling-06",
          "title": {
            "en": "Wear compensation and authorisation",
            "ro": "Compensarea uzurii și autorizare"
          }
        }
      ]
    },
    {
      "id": "setter-proving",
      "title": {
        "en": "Setup Verification & First-off",
        "ro": "Verificarea reglajului și prima piesă"
      },
      "lessons": [
        {
          "id": "setter-proving-01",
          "title": {
            "en": "Setup documentation",
            "ro": "Documentația de reglaj"
          }
        },
        {
          "id": "setter-proving-02",
          "title": {
            "en": "Work origin verification",
            "ro": "Verificarea originii piesei"
          }
        },
        {
          "id": "setter-proving-03",
          "title": {
            "en": "Clearance and collision review",
            "ro": "Verificarea degajărilor și coliziunilor"
          }
        },
        {
          "id": "setter-proving-04",
          "title": {
            "en": "Supervised program proving",
            "ro": "Validarea supravegheată a programului"
          }
        },
        {
          "id": "setter-proving-05",
          "title": {
            "en": "First-off acceptance",
            "ro": "Acceptarea primei piese"
          }
        },
        {
          "id": "setter-proving-06",
          "title": {
            "en": "Fault diagnosis and escalation",
            "ro": "Diagnosticare și escaladare"
          }
        }
      ]
    },
    {
      "id": "program-basics",
      "title": {
        "en": "NC Language & Program Structure",
        "ro": "Limbaj NC și structura programului"
      },
      "lessons": [
        {
          "id": "program-basics-01",
          "title": {
            "en": "Blocks and addresses",
            "ro": "Blocuri și adrese"
          }
        },
        {
          "id": "program-basics-02",
          "title": {
            "en": "Modal groups",
            "ro": "Grupuri modale"
          }
        },
        {
          "id": "program-basics-03",
          "title": {
            "en": "Units and planes",
            "ro": "Unități și plane"
          }
        },
        {
          "id": "program-basics-04",
          "title": {
            "en": "Absolute and incremental programming",
            "ro": "Programare absolută și incrementală"
          }
        },
        {
          "id": "program-basics-05",
          "title": {
            "en": "Linear and circular interpolation",
            "ro": "Interpolare liniară și circulară"
          }
        },
        {
          "id": "program-basics-06",
          "title": {
            "en": "Controller-specific documentation",
            "ro": "Documentația specifică comenzii"
          }
        }
      ]
    },
    {
      "id": "program-mill",
      "title": {
        "en": "Manual Milling Programming",
        "ro": "Programare manuală pentru frezare"
      },
      "lessons": [
        {
          "id": "program-mill-01",
          "title": {
            "en": "Program planning",
            "ro": "Planificarea programului"
          }
        },
        {
          "id": "program-mill-02",
          "title": {
            "en": "Tool and work offset calls",
            "ro": "Apelarea corecțiilor"
          }
        },
        {
          "id": "program-mill-03",
          "title": {
            "en": "Face and contour paths",
            "ro": "Traiectorii de planare și contur"
          }
        },
        {
          "id": "program-mill-04",
          "title": {
            "en": "Hole-making cycles",
            "ro": "Cicluri de găurire"
          }
        },
        {
          "id": "program-mill-05",
          "title": {
            "en": "Cutter compensation concepts",
            "ro": "Compensarea razei sculei"
          }
        },
        {
          "id": "program-mill-06",
          "title": {
            "en": "Milling program review",
            "ro": "Verificarea programului de frezare"
          }
        }
      ]
    },
    {
      "id": "program-lathe",
      "title": {
        "en": "Manual Turning Programming",
        "ro": "Programare manuală pentru strunjire"
      },
      "lessons": [
        {
          "id": "program-lathe-01",
          "title": {
            "en": "Lathe coordinate conventions",
            "ro": "Convenții de coordonate la strung"
          }
        },
        {
          "id": "program-lathe-02",
          "title": {
            "en": "Facing and diameter paths",
            "ro": "Traiectorii de planare și diametru"
          }
        },
        {
          "id": "program-lathe-03",
          "title": {
            "en": "Roughing and finishing cycles",
            "ro": "Cicluri de degroșare și finisare"
          }
        },
        {
          "id": "program-lathe-04",
          "title": {
            "en": "Grooving and threading concepts",
            "ro": "Principii de canelare și filetare"
          }
        },
        {
          "id": "program-lathe-05",
          "title": {
            "en": "Spindle and feed modes",
            "ro": "Moduri de turație și avans"
          }
        },
        {
          "id": "program-lathe-06",
          "title": {
            "en": "Turning program review",
            "ro": "Verificarea programului de strunjire"
          }
        }
      ]
    },
    {
      "id": "program-verify",
      "title": {
        "en": "Program Verification & Simulation",
        "ro": "Verificarea și simularea programelor"
      },
      "lessons": [
        {
          "id": "program-verify-01",
          "title": {
            "en": "Subprograms and repetition",
            "ro": "Subprograme și repetare"
          }
        },
        {
          "id": "program-verify-02",
          "title": {
            "en": "Program revision control",
            "ro": "Controlul reviziilor"
          }
        },
        {
          "id": "program-verify-03",
          "title": {
            "en": "Static code review",
            "ro": "Analiza statică a codului"
          }
        },
        {
          "id": "program-verify-04",
          "title": {
            "en": "Virtual toolpath verification",
            "ro": "Verificarea virtuală a traiectoriei"
          }
        },
        {
          "id": "program-verify-05",
          "title": {
            "en": "Collision and limit checks",
            "ro": "Verificarea coliziunilor și limitelor"
          }
        },
        {
          "id": "program-verify-06",
          "title": {
            "en": "Reviewed programming assignment",
            "ro": "Lucrare de programare verificată"
          }
        }
      ]
    },
    {
      "id": "cad-model",
      "title": {
        "en": "CAD Modelling",
        "ro": "Modelare CAD"
      },
      "lessons": [
        {
          "id": "cad-model-01",
          "title": {
            "en": "Sketch constraints",
            "ro": "Constrângeri de schiță"
          }
        },
        {
          "id": "cad-model-02",
          "title": {
            "en": "Parametric features",
            "ro": "Caracteristici parametrice"
          }
        },
        {
          "id": "cad-model-03",
          "title": {
            "en": "Part modelling",
            "ro": "Modelarea pieselor"
          }
        },
        {
          "id": "cad-model-04",
          "title": {
            "en": "Drawing generation",
            "ro": "Generarea desenelor"
          }
        },
        {
          "id": "cad-model-05",
          "title": {
            "en": "Model revision management",
            "ro": "Gestionarea reviziilor"
          }
        },
        {
          "id": "cad-model-06",
          "title": {
            "en": "CAD project review",
            "ro": "Verificarea proiectului CAD"
          }
        }
      ]
    },
    {
      "id": "cam-mill",
      "title": {
        "en": "CAM Milling",
        "ro": "CAM pentru frezare"
      },
      "lessons": [
        {
          "id": "cam-mill-01",
          "title": {
            "en": "Stock and setup definition",
            "ro": "Definirea semifabricatului și reglajului"
          }
        },
        {
          "id": "cam-mill-02",
          "title": {
            "en": "Tool libraries",
            "ro": "Biblioteci de scule"
          }
        },
        {
          "id": "cam-mill-03",
          "title": {
            "en": "2D toolpaths",
            "ro": "Traiectorii 2D"
          }
        },
        {
          "id": "cam-mill-04",
          "title": {
            "en": "Pocket and contour strategies",
            "ro": "Strategii pentru cavități și contururi"
          }
        },
        {
          "id": "cam-mill-05",
          "title": {
            "en": "3D toolpath concepts",
            "ro": "Principii de traiectorii 3D"
          }
        },
        {
          "id": "cam-mill-06",
          "title": {
            "en": "Virtual milling project",
            "ro": "Proiect virtual de frezare"
          }
        }
      ]
    },
    {
      "id": "cam-lathe",
      "title": {
        "en": "CAM Turning",
        "ro": "CAM pentru strunjire"
      },
      "lessons": [
        {
          "id": "cam-lathe-01",
          "title": {
            "en": "Turning setup definition",
            "ro": "Definirea reglajului de strunjire"
          }
        },
        {
          "id": "cam-lathe-02",
          "title": {
            "en": "Tool orientation",
            "ro": "Orientarea sculelor"
          }
        },
        {
          "id": "cam-lathe-03",
          "title": {
            "en": "Roughing strategies",
            "ro": "Strategii de degroșare"
          }
        },
        {
          "id": "cam-lathe-04",
          "title": {
            "en": "Finishing strategies",
            "ro": "Strategii de finisare"
          }
        },
        {
          "id": "cam-lathe-05",
          "title": {
            "en": "Groove and thread strategies",
            "ro": "Strategii de canelare și filetare"
          }
        },
        {
          "id": "cam-lathe-06",
          "title": {
            "en": "Virtual turning project",
            "ro": "Proiect virtual de strunjire"
          }
        }
      ]
    },
    {
      "id": "cam-verify",
      "title": {
        "en": "Post-processing & Digital Verification",
        "ro": "Postprocesare și verificare digitală"
      },
      "lessons": [
        {
          "id": "cam-verify-01",
          "title": {
            "en": "Machine and post selection",
            "ro": "Selectarea mașinii și postprocesorului"
          }
        },
        {
          "id": "cam-verify-02",
          "title": {
            "en": "Postprocessed code review",
            "ro": "Verificarea codului postprocesat"
          }
        },
        {
          "id": "cam-verify-03",
          "title": {
            "en": "Stock simulation",
            "ro": "Simularea semifabricatului"
          }
        },
        {
          "id": "cam-verify-04",
          "title": {
            "en": "Collision limitations",
            "ro": "Limitările verificării coliziunilor"
          }
        },
        {
          "id": "cam-verify-05",
          "title": {
            "en": "Setup sheets and documentation",
            "ro": "Fișe de reglaj și documentație"
          }
        },
        {
          "id": "cam-verify-06",
          "title": {
            "en": "Integrated virtual assignment",
            "ro": "Lucrare virtuală integrată"
          }
        }
      ]
    },
    {
      "id": "advanced-machining",
      "title": {
        "en": "Advanced Machining & Optimisation",
        "ro": "Prelucrare avansată și optimizare"
      },
      "lessons": [
        {
          "id": "advanced-machining-01",
          "title": {
            "en": "Indexed machining concepts",
            "ro": "Principii de prelucrare indexată"
          }
        },
        {
          "id": "advanced-machining-02",
          "title": {
            "en": "Simultaneous multi-axis concepts",
            "ro": "Principii de prelucrare multiaxială simultană"
          }
        },
        {
          "id": "advanced-machining-03",
          "title": {
            "en": "Process capability review",
            "ro": "Analiza capabilității procesului"
          }
        },
        {
          "id": "advanced-machining-04",
          "title": {
            "en": "Tool life and cycle analysis",
            "ro": "Analiza duratei sculei și ciclului"
          }
        },
        {
          "id": "advanced-machining-05",
          "title": {
            "en": "Controlled process improvement",
            "ro": "Îmbunătățirea controlată a procesului"
          }
        },
        {
          "id": "advanced-machining-06",
          "title": {
            "en": "Capstone project review",
            "ro": "Evaluarea proiectului final"
          }
        }
      ]
    }
  ]
};
