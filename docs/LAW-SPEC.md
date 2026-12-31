# LAW-SPEC: US State Security Deposit Caps & Return Deadlines (CA, NY, TX) (`us-deposit-law`)

## 1. Metadata & Effective Window
- **App Slug**: `us-deposit-law`
- **Jurisdiction**: United States (US — California, New York, Texas State Statutes)
- **Statute / Scheme**: CA Civ. Code § 1950.5 (AB 12: 1-Month Cap / 2-Month Small Landlord, 21 Days), NY HSTPA GOL § 7-108 (1-Month Cap, 14 Days), & TX Prop. Code Ch. 92 (No Cap, 30 Days)
- **Active Law Window**: `2024-07-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: USD ($); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | California Courts / Legislature | CA Civil Code § 1950.5 (AB 12 Effective July 1, 2024 — 1-Month Deposit Cap, Small Landlord 2-Month Exception, 21-Day Return) | https://selfhelp.courts.ca.gov/guide-security-deposits-california |
| S2 | New York State Attorney General | Residential Tenants' Rights Guide (1-Month Deposit Cap & 14-Day Itemized Return) | https://ag.ny.gov/resources/individuals/tenants-homeowners/tenants |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `state` | enum | `CA` \| `NY` \| `TX` | `CA` | State governing deposit cap and return window. |
| `monthlyRentUsd` | number | `> 0` | `3000` | Monthly contractual rent in USD. |
| `isCaSmallLandlord` | boolean | `true` \| `false` | `false` | CA AB 12 exception: natural person/LLC owning `<= 2` properties and `<= 4` total units (`2 months` cap). |
| `requestedDepositUsd` | number | `>= 0` | `3000` | Security deposit requested or held by landlord. |

### 3.2 Core Statutory Constants (2026, S1, S2)
- **CA**: Cap = **`1 × monthlyRentUsd`** (`2 ×` if `isCaSmallLandlord`); Return deadline = **`21` calendar days**.
- **NY**: Cap = **`1 × monthlyRentUsd`**; Return deadline = **`14` calendar days**.
- **TX**: No statutory cap (`null`); Return deadline = **`30` calendar days** (after forwarding address provided).

### 3.3 Exact Calculation Algorithm
```text
maxDepositUsd = (state == 'TX') ? null : round2(monthlyRentUsd * ((state == 'CA' and isCaSmallLandlord) ? 2 : 1))
returnDeadlineDays = (state == 'CA') ? 21 : ((state == 'NY') ? 14 : 30)
unlawfulExcessUsd = (maxDepositUsd == null) ? 0 : round2(max(0, requestedDepositUsd - maxDepositUsd))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (CA standard, $3,000/mo -> AB 12 1-month cap $3,000, 21-day return)**: `state=CA, monthlyRentUsd=3000, isCaSmallLandlord=false, maxDepositUsd=3000, returnDeadlineDays=21` (S1).
2. **Case 2 (CA small landlord, $3,000/mo -> 2-month cap $6,000, 21-day return)**: `state=CA, monthlyRentUsd=3000, isCaSmallLandlord=true, maxDepositUsd=6000, returnDeadlineDays=21` (S1).
3. **Case 3 (NY, $2,500/mo -> 1-month cap $2,500, 14-day return)**: `state=NY, monthlyRentUsd=2500, maxDepositUsd=2500, returnDeadlineDays=14` (S2).
4. **Case 4 (TX, $2,000/mo -> no statutory cap, 30-day return)**: `state=TX, monthlyRentUsd=2000, maxDepositUsd=null, returnDeadlineDays=30` (S2).
5. **Case 5 (CA standard, $3,000/mo, requested $6,000 -> unlawful excess $3,000)**: `state=CA, monthlyRentUsd=3000, isCaSmallLandlord=false, requestedDepositUsd=6000, unlawfulExcessUsd=3000` (S1).

## 5. Uncertainties & Open Questions
- Runtime audit (`MISMATCH`, `HIGH`): `states-law.js` (lines 44, 294, 386) matches CA 21d, NY 14d, and TX 30d return deadlines, but `app.js` (lines 98-140, `computeLawOutcome`) omits deposit cap inputs/formulas (CA 1× `$3,000` / 2× `$6,000` AB 12, NY `$2,500`, TX null, and `$3,000` unlawful excess).

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified US state security deposit caps and return deadlines for CA (AB 12: 1m/2m, 21d), NY (1m, 14d), and TX (no cap, 30d) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (HIGH): states-law.js matches CA/NY/TX return deadlines (21d/14d/30d) but app.js omits deposit cap calculations and unlawful excess checks (Cases 1-5). | S1, S2 |
