'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "br-mei-das",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "BR",
    "jurisdiction": "BR-National",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Receita Federal / Simples Nacional (LC 123/2006, Decreto 12.797/2025, Decreto 12.342/2024)",
    "officialUrl": "https://www8.receita.fazenda.gov.br/SIMPLESNACIONAL/noticias/NoticiaCompleta.aspx?id=c3b2044c-ff97-432a-b33c-ecf2a3df6dc3",
    "checkedAt": "2026-12-31",
    "timeZone": "America/Sao_Paulo",
    "sources": [
      "Receita Federal / Simples Nacional — DAS-MEI 2026 (https://www8.receita.fazenda.gov.br/SIMPLESNACIONAL/noticias/NoticiaCompleta.aspx?id=c3b2044c-ff97-432a-b33c-ecf2a3df6dc3)",
      "Simples Nacional — Manual de Desenquadramento SIMEI §4.1–4.2 (https://www8.receita.fazenda.gov.br/SimplesNacional/Arquivos/manual/MANUAL_DESENQUADRAMENTO_SIMEI.pdf#page=12)",
      "Planalto — Lei Complementar nº 123/2006 Art. 18-A (https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp123.htm)",
      "Gov.br — Portal do Empreendedor MEI (https://www.gov.br/empresas-e-negocios/pt-br/empreendedor)",
      "Decreto nº 12.342/2024 (Salário Mínimo 2025 = R$ 1.518,00) & Decreto nº 12.797/2025 (Salário Mínimo 2026 = R$ 1.621,00)"
    ],
    "exclusions": [
      "MEI Caminhoneiro (12% INSS, R$ 251,600 annual revenue cap) is excluded and noted in Help",
      "Excludes Selic interest, fines, and Simples Nacional Annex recalculation after desenquadramento"
    ],
    "assumptions": [
      "Standard MEI annual cap R$ 81,000.00 (R$ 6,750.00/month prorated from CNPJ opening month inclusive)",
      "2026 rule set is active by default; 2025 rule set is selectable in Help for prior-year verification"
    ]
  },
  "ruleSets": [
    {
      "id": "br-mei-2025",
      "from": "2025-01-01",
      "toExclusive": "2026-01-01",
      "paramsRef": "br2025"
    },
    {
      "id": "br-mei-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "br2026"
    }
  ],
  "format": {
    "currency": "BRL",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "activity",
      "type": "enum",
      "options": [
        "commerce",
        "services",
        "both"
      ],
      "default": "services",
      "privacy": "public",
      "required": true
    },
    {
      "id": "openingMonth",
      "type": "enum",
      "options": [
        "0",
        "1",
        "2",
        "3",
        "4",
        "5",
        "6",
        "7",
        "8",
        "9",
        "10",
        "11",
        "12"
      ],
      "default": "0",
      "privacy": "public",
      "required": true
    },
    {
      "id": "ytdRevenue",
      "type": "money",
      "min": "0",
      "max": "30000000",
      "default": "52000.00",
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "default-2026-services",
      "kind": "synthetic",
      "values": {
        "activity": "services",
        "openingMonth": "0",
        "ytdRevenue": "52000.00"
      }
    },
    {
      "id": "midyear-excess-check",
      "kind": "synthetic",
      "values": {
        "activity": "both",
        "openingMonth": "7",
        "ytdRevenue": "45000.00"
      }
    }
  ],
  "params": {
    "br2025": {
      "taxYear": "2025",
      "minWageMinor": "151800",
      "inssRateBps": "500",
      "icmsMinor": "100",
      "issMinor": "500",
      "monthlyCapMinor": "675000",
      "annualCapMinor": "8100000",
      "excessRatioPct": "120",
      "nearRatioPct": "85",
      "maxYtdMinor": "30000000",
      "openingMonths": {
        "0": {
          "months": "12"
        },
        "1": {
          "months": "12"
        },
        "2": {
          "months": "11"
        },
        "3": {
          "months": "10"
        },
        "4": {
          "months": "9"
        },
        "5": {
          "months": "8"
        },
        "6": {
          "months": "7"
        },
        "7": {
          "months": "6"
        },
        "8": {
          "months": "5"
        },
        "9": {
          "months": "4"
        },
        "10": {
          "months": "3"
        },
        "11": {
          "months": "2"
        },
        "12": {
          "months": "1"
        }
      },
      "activities": {
        "commerce": {
          "hasIcms": true,
          "hasIss": false
        },
        "services": {
          "hasIcms": false,
          "hasIss": true
        },
        "both": {
          "hasIcms": true,
          "hasIss": true
        }
      }
    },
    "br2026": {
      "taxYear": "2026",
      "minWageMinor": "162100",
      "inssRateBps": "500",
      "icmsMinor": "100",
      "issMinor": "500",
      "monthlyCapMinor": "675000",
      "annualCapMinor": "8100000",
      "excessRatioPct": "120",
      "nearRatioPct": "85",
      "maxYtdMinor": "30000000",
      "openingMonths": {
        "0": {
          "months": "12"
        },
        "1": {
          "months": "12"
        },
        "2": {
          "months": "11"
        },
        "3": {
          "months": "10"
        },
        "4": {
          "months": "9"
        },
        "5": {
          "months": "8"
        },
        "6": {
          "months": "7"
        },
        "7": {
          "months": "6"
        },
        "8": {
          "months": "5"
        },
        "9": {
          "months": "4"
        },
        "10": {
          "months": "3"
        },
        "11": {
          "months": "2"
        },
        "12": {
          "months": "1"
        }
      },
      "activities": {
        "commerce": {
          "hasIcms": true,
          "hasIss": false
        },
        "services": {
          "hasIcms": false,
          "hasIss": true
        },
        "both": {
          "hasIcms": true,
          "hasIss": true
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedYtdMinor",
      "op": "round.clamp",
      "args": [
        "$in.ytdRevenue"
      ],
      "hardMin": {
        "minor": "0"
      },
      "hardMax": "$p.maxYtdMinor",
      "errorField": "ytdRevenue"
    },
    {
      "id": "activeMonthsRaw",
      "op": "lookup.exact",
      "args": [
        "$p.openingMonths",
        "$in.openingMonth"
      ],
      "field": "months",
      "errorField": "openingMonth"
    },
    {
      "id": "activeMonths",
      "op": "math.add",
      "args": [
        "$n.activeMonthsRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "proportionalCap",
      "op": "math.mul",
      "args": [
        "$p.monthlyCapMinor",
        "$n.activeMonths"
      ]
    },
    {
      "id": "retroactiveTrigger",
      "op": "math.mulDivRound",
      "args": [
        "$n.proportionalCap",
        "$p.excessRatioPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "nearThreshold",
      "op": "math.mulDivRound",
      "args": [
        "$n.proportionalCap",
        "$p.nearRatioPct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "headroom",
      "op": "math.sub",
      "args": [
        "$n.proportionalCap",
        "$n.checkedYtdMinor"
      ]
    },
    {
      "id": "excessAmountRaw",
      "op": "math.sub",
      "args": [
        "$n.checkedYtdMinor",
        "$n.proportionalCap"
      ]
    },
    {
      "id": "excessAmount",
      "op": "math.max",
      "args": [
        {
          "minor": "0"
        },
        "$n.excessAmountRaw"
      ]
    },
    {
      "id": "bufferTo20",
      "op": "math.sub",
      "args": [
        "$n.retroactiveTrigger",
        "$n.checkedYtdMinor"
      ]
    },
    {
      "id": "withinMeiCap",
      "op": "logic.lte",
      "args": [
        "$n.checkedYtdMinor",
        "$n.proportionalCap"
      ]
    },
    {
      "id": "isRetroactive",
      "op": "logic.gt",
      "args": [
        "$n.checkedYtdMinor",
        "$n.retroactiveTrigger"
      ]
    },
    {
      "id": "isExcess20",
      "op": "logic.gt",
      "args": [
        "$n.checkedYtdMinor",
        "$n.proportionalCap"
      ]
    },
    {
      "id": "isNear",
      "op": "logic.gte",
      "args": [
        "$n.checkedYtdMinor",
        "$n.nearThreshold"
      ]
    },
    {
      "id": "statusBase",
      "op": "logic.if",
      "args": [
        "$n.isNear",
        {
          "literal": "near"
        },
        {
          "literal": "safe"
        }
      ]
    },
    {
      "id": "statusNonRetro",
      "op": "logic.if",
      "args": [
        "$n.isExcess20",
        {
          "literal": "excess20"
        },
        "$n.statusBase"
      ]
    },
    {
      "id": "status",
      "op": "logic.if",
      "args": [
        "$n.isRetroactive",
        {
          "literal": "retroactive"
        },
        "$n.statusNonRetro"
      ]
    },
    {
      "id": "monthlyPaceAvg",
      "op": "math.divRound",
      "args": [
        "$n.proportionalCap",
        "$n.activeMonths"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "taxYear",
      "op": "const",
      "value": "$p.taxYear"
    },
    {
      "id": "minWage",
      "op": "math.add",
      "args": [
        "$p.minWageMinor",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "inss",
      "op": "math.mulDivRound",
      "args": [
        "$p.minWageMinor",
        "$p.inssRateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hasIcms",
      "op": "lookup.exact",
      "args": [
        "$p.activities",
        "$in.activity"
      ],
      "field": "hasIcms",
      "errorField": "activity"
    },
    {
      "id": "hasIss",
      "op": "lookup.exact",
      "args": [
        "$p.activities",
        "$in.activity"
      ],
      "field": "hasIss",
      "errorField": "activity"
    },
    {
      "id": "icmsRaw",
      "op": "logic.if",
      "args": [
        "$n.hasIcms",
        "$p.icmsMinor",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "issRaw",
      "op": "logic.if",
      "args": [
        "$n.hasIss",
        "$p.issMinor",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "icms",
      "op": "math.add",
      "args": [
        "$n.icmsRaw",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "iss",
      "op": "math.add",
      "args": [
        "$n.issRaw",
        {
          "minor": "0"
        }
      ]
    },
    {
      "id": "dasSubtotal",
      "op": "math.add",
      "args": [
        "$n.inss",
        "$n.icms"
      ]
    },
    {
      "id": "dasTotal",
      "op": "math.add",
      "args": [
        "$n.dasSubtotal",
        "$n.iss"
      ]
    }
  ],
  "outputs": [
    {
      "id": "activeMonths",
      "ref": "$n.activeMonths",
      "type": "integer"
    },
    {
      "id": "proportionalCap",
      "ref": "$n.proportionalCap",
      "type": "money"
    },
    {
      "id": "retroactiveTrigger",
      "ref": "$n.retroactiveTrigger",
      "type": "money"
    },
    {
      "id": "headroom",
      "ref": "$n.headroom",
      "type": "money"
    },
    {
      "id": "excessAmount",
      "ref": "$n.excessAmount",
      "type": "money"
    },
    {
      "id": "bufferTo20",
      "ref": "$n.bufferTo20",
      "type": "money"
    },
    {
      "id": "monthlyPaceAvg",
      "ref": "$n.monthlyPaceAvg",
      "type": "money"
    },
    {
      "id": "withinMeiCap",
      "ref": "$n.withinMeiCap",
      "type": "boolean"
    },
    {
      "id": "status",
      "ref": "$n.status",
      "type": "string"
    },
    {
      "id": "taxYear",
      "ref": "$n.taxYear",
      "type": "string"
    },
    {
      "id": "minWage",
      "ref": "$n.minWage",
      "type": "money"
    },
    {
      "id": "inss",
      "ref": "$n.inss",
      "type": "money"
    },
    {
      "id": "icms",
      "ref": "$n.icms",
      "type": "money"
    },
    {
      "id": "iss",
      "ref": "$n.iss",
      "type": "money"
    },
    {
      "id": "dasTotal",
      "ref": "$n.dasTotal",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "headroom",
          "dasTotal"
        ]
      },
      {
        "type": "chart"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "input",
      "result",
      "detail"
    ]
  },
  "privacy": {
    "storage": "local",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "BR-2026-COMMERCE-60K",
      "BR-2026-SERVICES-60K",
      "BR-2026-BOTH-60K",
      "BR-2026-CAP-EXACT-81K",
      "BR-2026-CAP-OVER-90K",
      "BR-2025-COMMERCE",
      "BR-2025-SERVICES",
      "BR-2025-BOTH",
      "BR-2026-TRIGGER-EXACT-97200",
      "BR-2026-TRIGGER-OVER-97200-01",
      "BR-2026-OPEN-JUL-45K",
      "BR-2026-OPEN-DEC-8200"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
