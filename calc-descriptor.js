'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "us-deposit-law",
  "revision": "2.0.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "US",
    "jurisdiction": "United States (CA, NY, TX)",
    "taxYear": 2026,
    "effectiveFrom": "2024-07-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "CA Civil Code § 1950.5 (AB 12), NY GOL § 7-108 (HSTPA), TX Prop. Code Ch. 92",
    "officialUrl": "https://selfhelp.courts.ca.gov/guide-security-deposits-california",
    "checkedAt": "2026-12-31",
    "timeZone": "America/Los_Angeles",
    "sources": [
      "California Courts — Security Deposits in California (CA Civ. Code § 1950.5, AB 12: 1-Month Cap / 2-Month Small Landlord Exception, 21-Day Return): https://selfhelp.courts.ca.gov/guide-security-deposits-california",
      "New York State Attorney General — Residential Tenants' Rights Guide (NY GOL § 7-108 HSTPA: 1-Month Deposit Cap, 14-Day Itemized Return): https://ag.ny.gov/resources/individuals/tenants-homeowners/tenants",
      "Texas Legislature — Texas Property Code Ch. 92 Subchapter C (§§ 92.103, 92.107, 92.109: No Statutory Cap, 30-Day Return, $100 + 3× Bad-Faith Penalty): https://statutes.capitol.texas.gov/Docs/PR/htm/PR.92.htm"
    ],
    "exclusions": [
      "Covers California (CA), New York (NY), and Texas (TX) state-level residential security deposit caps and return deadlines; other states and municipal rent-control ordinances (e.g., SF, LA, NYC rent-stabilized) are excluded.",
      "Does not provide formal legal advice or calculate local deposit interest accruals or itemized repair deductions."
    ],
    "assumptions": [
      "CA AB 12 (effective 2024-07-01) caps residential security deposits at 1 month's rent, or 2 months' rent for qualifying small landlords (natural person/LLC owning <= 2 properties and <= 4 total units); return deadline is 21 calendar days.",
      "NY HSTPA (GOL § 7-108) caps non-rent-stabilized residential deposits at 1 month's rent with a 14-calendar-day itemized return deadline.",
      "TX Property Code Ch. 92 sets no statutory deposit cap and requires return/itemization within 30 calendar days after surrender and receipt of a written forwarding address."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "us-deposit-law-2024-2026",
      "from": "2024-07-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "us2026"
    }
  ],
  "format": {
    "currency": "USD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "state",
      "type": "enum",
      "options": [
        "CA",
        "NY",
        "TX"
      ],
      "default": "CA",
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthlyRentUsd",
      "type": "money",
      "min": "1",
      "max": "100000000",
      "default": "3000",
      "allowGrouping": true,
      "allowSpaceGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "isCaSmallLandlord",
      "type": "enum",
      "options": [
        "false",
        "true"
      ],
      "default": "false",
      "privacy": "private",
      "required": true
    },
    {
      "id": "requestedDepositUsd",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "3000",
      "allowGrouping": true,
      "allowSpaceGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "moveOutDate",
      "type": "date",
      "default": "2026-06-01",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "us2026": {
      "zero": "0",
      "one": "1",
      "two": "2",
      "three": "3",
      "minRentCents": "1",
      "maxRentCents": "100000000",
      "maxDepositInputCents": "1000000000",
      "txFlatPenaltyCents": "10000",
      "epochBaseDate": "1900-01-01",
      "validStateTable": {
        "CA": "1",
        "NY": "1",
        "TX": "1"
      },
      "stateCodeTable": {
        "CA": "1",
        "NY": "2",
        "TX": "3"
      },
      "returnDaysTable": {
        "CA": "21",
        "NY": "14",
        "TX": "30"
      },
      "validBoolTable": {
        "false": "1",
        "true": "1"
      },
      "boolFlagTable": {
        "false": "0",
        "true": "1"
      }
    }
  },
  "nodes": [
    {
      "id": "stateValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validStateTable",
        "$in.state"
      ]
    },
    {
      "id": "guardState",
      "op": "round.clamp",
      "args": [
        "$n.stateValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "state"
    },
    {
      "id": "checkedRentCents",
      "op": "round.clamp",
      "args": [
        "$in.monthlyRentUsd"
      ],
      "hardMin": "$p.minRentCents",
      "hardMax": "$p.maxRentCents",
      "errorField": "monthlyRentUsd"
    },
    {
      "id": "smallValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validBoolTable",
        "$in.isCaSmallLandlord"
      ]
    },
    {
      "id": "guardSmallLandlord",
      "op": "round.clamp",
      "args": [
        "$n.smallValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "isCaSmallLandlord"
    },
    {
      "id": "checkedDepositCents",
      "op": "round.clamp",
      "args": [
        "$in.requestedDepositUsd"
      ],
      "hardMin": "$p.zero",
      "hardMax": "$p.maxDepositInputCents",
      "errorField": "requestedDepositUsd"
    },
    {
      "id": "moveOutSpan",
      "op": "date.days",
      "includeStart": true,
      "includeEnd": true,
      "args": [
        "$p.epochBaseDate",
        "$in.moveOutDate"
      ],
      "errorField": "moveOutDate"
    },
    {
      "id": "stateCode",
      "op": "lookup.exact",
      "args": [
        "$p.stateCodeTable",
        "$in.state"
      ],
      "requires": [
        "$n.guardState",
        "$n.moveOutSpan"
      ]
    },
    {
      "id": "isCa",
      "op": "logic.eq",
      "args": [
        "$n.stateCode",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "isNy",
      "op": "logic.eq",
      "args": [
        "$n.stateCode",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "isTx",
      "op": "logic.eq",
      "args": [
        "$n.stateCode",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "hasStatutoryCap",
      "op": "logic.not",
      "args": [
        "$n.isTx"
      ]
    },
    {
      "id": "smallFlag",
      "op": "lookup.exact",
      "args": [
        "$p.boolFlagTable",
        "$in.isCaSmallLandlord"
      ],
      "requires": [
        "$n.guardSmallLandlord"
      ]
    },
    {
      "id": "isSmallTrue",
      "op": "logic.eq",
      "args": [
        "$n.smallFlag",
        "$p.one"
      ]
    },
    {
      "id": "isCaSmall",
      "op": "logic.and",
      "args": [
        "$n.isCa",
        "$n.isSmallTrue"
      ]
    },
    {
      "id": "cappedMultiplier",
      "op": "logic.if",
      "args": [
        "$n.isCaSmall",
        {
          "int": "2"
        },
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "capMultiplierMonths",
      "op": "logic.if",
      "args": [
        "$n.hasStatutoryCap",
        "$n.cappedMultiplier",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawMaxDepositCents",
      "op": "math.mul",
      "args": [
        "$n.checkedRentCents",
        "$n.cappedMultiplier"
      ]
    },
    {
      "id": "maxDepositCents",
      "op": "logic.if",
      "args": [
        "$n.hasStatutoryCap",
        "$n.rawMaxDepositCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawExcessCents",
      "op": "math.sub",
      "args": [
        "$n.checkedDepositCents",
        "$n.maxDepositCents"
      ]
    },
    {
      "id": "clampedExcessCents",
      "op": "agg.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawExcessCents"
      ]
    },
    {
      "id": "unlawfulExcessCents",
      "op": "logic.if",
      "args": [
        "$n.hasStatutoryCap",
        "$n.clampedExcessCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isDepositCompliant",
      "op": "logic.eq",
      "args": [
        "$n.unlawfulExcessCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "nyOrTxReturnDays",
      "op": "logic.if",
      "args": [
        "$n.isNy",
        {
          "int": "14"
        },
        {
          "int": "30"
        }
      ]
    },
    {
      "id": "returnDeadlineDays",
      "op": "logic.if",
      "args": [
        "$n.isCa",
        {
          "int": "21"
        },
        "$n.nyOrTxReturnDays"
      ],
      "requires": [
        "$n.guardState"
      ]
    },
    {
      "id": "hasDeposit",
      "op": "logic.gt",
      "args": [
        "$n.checkedDepositCents",
        "$p.zero"
      ]
    },
    {
      "id": "tripleDepositCents",
      "op": "math.mul",
      "args": [
        "$n.checkedDepositCents",
        "$p.three"
      ]
    },
    {
      "id": "txPenaltyClaimCents",
      "op": "math.add",
      "args": [
        "$n.tripleDepositCents",
        "$p.txFlatPenaltyCents"
      ]
    },
    {
      "id": "nonzeroClaimCents",
      "op": "logic.if",
      "args": [
        "$n.isTx",
        "$n.txPenaltyClaimCents",
        "$n.tripleDepositCents"
      ]
    },
    {
      "id": "maxStatutoryClaimCents",
      "op": "logic.if",
      "args": [
        "$n.hasDeposit",
        "$n.nonzeroClaimCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "cappedStatusCode",
      "op": "logic.if",
      "args": [
        "$n.isDepositCompliant",
        {
          "literal": "compliant_capped"
        },
        {
          "literal": "unlawful_excess"
        }
      ]
    },
    {
      "id": "statusCode",
      "op": "logic.if",
      "args": [
        "$n.hasStatutoryCap",
        "$n.cappedStatusCode",
        {
          "literal": "no_statutory_cap"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "hasStatutoryCap",
      "ref": "$n.hasStatutoryCap",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "capMultiplierMonths",
      "ref": "$n.capMultiplierMonths",
      "type": "integer",
      "unit": "months",
      "primary": false
    },
    {
      "id": "maxDepositCents",
      "ref": "$n.maxDepositCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "unlawfulExcessCents",
      "ref": "$n.unlawfulExcessCents",
      "type": "money",
      "primary": true
    },
    {
      "id": "isDepositCompliant",
      "ref": "$n.isDepositCompliant",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "returnDeadlineDays",
      "ref": "$n.returnDeadlineDays",
      "type": "integer",
      "unit": "days",
      "primary": false
    },
    {
      "id": "maxStatutoryClaimCents",
      "ref": "$n.maxStatutoryClaimCents",
      "type": "money",
      "primary": false
    },
    {
      "id": "statusCode",
      "ref": "$n.statusCode",
      "type": "text",
      "primary": false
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
        "type": "advanced"
      },
      {
        "type": "kpi"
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
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
