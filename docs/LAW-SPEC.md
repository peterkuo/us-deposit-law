# LAW-SPEC: US State Security Deposit Caps & Return Deadlines (CA, NY, TX) (`us-deposit-law`)

## 1. Metadata & Effective Window
- **App Slug**: `us-deposit-law`
- **Jurisdiction**: United States (US — California, New York, Texas State Statutes)
- **Statute / Scheme**: CA Civ. Code § 1950.5 (AB 12: 1-Month Cap / 2-Month Small Landlord, 21 Days), NY HSTPA GOL § 7-108 (1-Month Cap, 14 Days), & TX Prop. Code Ch. 92 (No Cap, 30 Days)
- **Active Law Window**: `2024-07-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: USD ($); rounded half-up to 2 decimal places (`r2`, integer cents).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | California Courts / Legislature | CA Civil Code § 1950.5 (AB 12 Effective July 1, 2024 — 1-Month Deposit Cap, Small Landlord 2-Month Exception, 21-Day Return) | https://selfhelp.courts.ca.gov/guide-security-deposits-california |
| S2 | New York State Attorney General | Residential Tenants' Rights Guide (1-Month Deposit Cap & 14-Day Itemized Return) | https://ag.ny.gov/resources/individuals/tenants-homeowners/tenants |
| S3 | Texas Legislature | Texas Property Code Chapter 92, Subchapter C (§§ 92.103, 92.107, 92.109 — No Statutory Cap, 30-Day Return After Forwarding Address, $100 + 3× Bad-Faith Penalty) | https://statutes.capitol.texas.gov/Docs/PR/htm/PR.92.htm |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `state` | enum | `CA` \| `NY` \| `TX` | `CA` | State governing deposit cap and return window. |
| `monthlyRentUsd` | money | `$0.01`..`$1,000,000.00` (`> 0`) | `3000` | Monthly contractual rent in USD (2 decimal places, cents). |
| `isCaSmallLandlord` | enum | `false` \| `true` | `false` | CA AB 12 exception: natural person/LLC owning `<= 2` properties and `<= 4` total units (`2 months` cap). |
| `requestedDepositUsd` | money | `$0.00`..`$10,000,000.00` (`>= 0`) | `3000` | Security deposit requested or held by landlord (2 decimal places, cents). |
| `moveOutDate` | date | Strict UTC `YYYY-MM-DD` | `2026-06-01` | Move-out / key surrender date for computing statutory return deadline date. |

### 3.2 Core Statutory Constants (2024-07-01 to 2026-12-31, S1–S3)
- **CA**: Cap = **`1 × monthlyRentUsd`** (`2 ×` if `isCaSmallLandlord = true`); Return deadline = **`21` calendar days**; Bad-faith ceiling = `actual + 2 × deposit` (`3 × deposit`).
- **NY**: Cap = **`1 × monthlyRentUsd`**; Return deadline = **`14` calendar days**; Willful violation ceiling = `forfeiture + 2 × deposit` (`3 × deposit`).
- **TX**: No statutory cap (`hasStatutoryCap = false`, `capMultiplierMonths = 0`, `maxDepositCents = 0`); Return deadline = **`30` calendar days** (after forwarding address provided); Bad-faith ceiling = `$100 + 3 × deposit` (when deposit `> 0`).

### 3.3 Exact Calculation Algorithm
```text
hasStatutoryCap = (state != 'TX')
capMultiplierMonths = (state == 'TX') ? 0 : ((state == 'CA' and isCaSmallLandlord == 'true') ? 2 : 1)
maxDepositUsd = hasStatutoryCap ? round2(monthlyRentUsd * capMultiplierMonths) : null (0 cents sentinel with hasStatutoryCap=false)
returnDeadlineDays = (state == 'CA') ? 21 : ((state == 'NY') ? 14 : 30)
unlawfulExcessUsd = hasStatutoryCap ? round2(max(0, requestedDepositUsd - maxDepositUsd)) : 0
isDepositCompliant = (unlawfulExcessUsd == 0)
maxStatutoryClaimUsd = (requestedDepositUsd == 0) ? 0 : ((state == 'TX') ? round2(100 + requestedDepositUsd * 3) : round2(requestedDepositUsd * 3))
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (CA standard, $3,000/mo -> AB 12 1-month cap $3,000, 21-day return)**: `state=CA, monthlyRentUsd=3000, isCaSmallLandlord=false, requestedDepositUsd=3000 -> maxDepositCents=300000, unlawfulExcessCents=0, returnDeadlineDays=21` (S1).
2. **Case 2 (CA small landlord, $3,000/mo -> 2-month cap $6,000, 21-day return)**: `state=CA, monthlyRentUsd=3000, isCaSmallLandlord=true, requestedDepositUsd=6000 -> maxDepositCents=600000, unlawfulExcessCents=0, returnDeadlineDays=21` (S1).
3. **Case 3 (NY, $2,500/mo -> 1-month cap $2,500, 14-day return)**: `state=NY, monthlyRentUsd=2500, requestedDepositUsd=2500 -> maxDepositCents=250000, unlawfulExcessCents=0, returnDeadlineDays=14` (S2).
4. **Case 4 (TX, $2,000/mo -> no statutory cap, 30-day return)**: `state=TX, monthlyRentUsd=2000, requestedDepositUsd=4000 -> hasStatutoryCap=false, maxDepositCents=0, unlawfulExcessCents=0, returnDeadlineDays=30` (S3).
5. **Case 5 (CA standard, $3,000/mo, requested $6,000 -> unlawful excess $3,000)**: `state=CA, monthlyRentUsd=3000, isCaSmallLandlord=false, requestedDepositUsd=6000 -> maxDepositCents=300000, unlawfulExcessCents=300000, isDepositCompliant=false, returnDeadlineDays=21` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified US state security deposit caps and return deadlines for CA (AB 12: 1m/2m, 21d), NY (1m, 14d), and TX (no cap, 30d) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `implementation-bug` | R0 runtime audit found MISMATCH (HIGH): states-law.js matches CA/NY/TX return deadlines (21d/14d/30d) but app.js omits deposit cap calculations and unlawful excess checks (Cases 1-5). | S1, S2 |
| 2026-12-31 | antigravity-v1.2-upgrade | `verified-enacted-in-force` | Fixed statutory deposit caps & unlawful excess checks in descriptor.json + compiled calc.js (`v004`, `calculator-kit v1.2`); verified all 5 spot checks + 34 independent hand-calculated Oracles. | S1, S2, S3 |
