'use strict';

// 50 US States + District of Columbia residential security deposit return statutes.
// Verified against state statutory codes through 2025/2026 legislative sessions.
// Local municipal ordinances (e.g., Chicago, Seattle, NYC, SF, LA) may impose stricter rules.

const STATES_LAW = [
  {
    code: 'AL', name: 'Alabama', days: 60, dayType: 'calendar',
    deadlineRule: '60 calendar days after termination and delivery of possession',
    statute: 'Ala. Code § 35-9A-201',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: 'Up to 2× amount wrongfully withheld',
    penaltySummary: 'Failure to return the deposit or an itemized list within 60 days entitles the tenant to double the amount wrongfully withheld.',
    forwardingRequired: true,
    notes: 'Tenant must provide a valid forwarding address; if mail is returned undeliverable and unclaimed for 90 days, the landlord may keep it.'
  },
  {
    code: 'AK', name: 'Alaska', days: 14, altDays: 30, dayType: 'calendar',
    deadlineRule: '14 days (with proper termination notice) or 30 days (otherwise)',
    statute: 'Alaska Stat. §§ 34.03.070, 34.03.120',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: 'Up to 2× amount wrongfully withheld',
    penaltySummary: 'Willful failure to return or itemize within the deadline makes the landlord liable for up to twice the amount wrongfully withheld.',
    forwardingRequired: true,
    notes: '14-day clock applies when the tenant gave proper notice to terminate; 30 days applies if tenant left without proper notice.'
  },
  {
    code: 'AZ', name: 'Arizona', days: 14, dayType: 'business',
    deadlineRule: '14 business days (excluding Saturdays, Sundays, and legal holidays)',
    statute: 'Ariz. Rev. Stat. § 33-1321(D)',
    totalMultiplier: 3, flatBonus: 0, extraMultiplier: 2,
    penaltyLabel: 'Balance due + up to 2× wrongfully withheld',
    penaltySummary: 'If the landlord fails to comply within 14 business days, the tenant may recover the property/money due plus damages equal to twice the amount wrongfully withheld.',
    forwardingRequired: true,
    notes: 'Tenant must make a demand and provide a forwarding address; deadline is counted in business days, not calendar days.'
  },
  {
    code: 'AR', name: 'Arkansas', days: 60, dayType: 'calendar',
    deadlineRule: '60 calendar days after termination of tenancy and delivery of possession',
    statute: 'Ark. Code Ann. §§ 18-16-305, 18-16-306',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: 'Up to 2× amount wrongfully withheld + fees',
    penaltySummary: 'If the landlord fails to comply within 60 days, the tenant may recover up to twice the withheld deposit, plus court costs and reasonable attorney fees.',
    forwardingRequired: true,
    notes: 'Applies to landlords owning 6 or more dwelling units (or managing properties for others).'
  },
  {
    code: 'CA', name: 'California', days: 21, dayType: 'calendar',
    deadlineRule: '21 calendar days after tenant vacates',
    statute: 'Cal. Civ. Code § 1950.5',
    totalMultiplier: 3, flatBonus: 0, extraMultiplier: 2,
    penaltyLabel: 'Actual balance + up to 2× deposit (bad faith)',
    penaltySummary: 'Bad-faith retention subjects the landlord to statutory damages of up to twice the total security deposit, in addition to actual damages.',
    forwardingRequired: false,
    notes: 'For deductions over $125, landlord must include itemized receipts/invoices; AB 2801 also governs move-out photo documentation.'
  },
  {
    code: 'CO', name: 'Colorado', days: 30, altDays: 60, dayType: 'calendar',
    deadlineRule: '30 days (up to 60 days only if expressly stated in the lease)',
    statute: 'Colo. Rev. Stat. § 38-12-103 (incl. HB25-1249)',
    totalMultiplier: 3, flatBonus: 0,
    penaltyLabel: '3× amount wrongfully withheld + attorney fees',
    penaltySummary: 'Willful or wrongful retention makes the landlord liable for treble (3×) the withheld portion, plus reasonable attorney fees and court costs.',
    forwardingRequired: false,
    notes: 'Under HB25-1249, deposits are held in trust; retaining ≥125% of actual damages creates a presumption of bad faith. Send a 7-day notice before suing.'
  },
  {
    code: 'CT', name: 'Connecticut', days: 21, dayType: 'calendar',
    deadlineRule: '21 days after termination (or 15 days after forwarding address, whichever is later)',
    statute: 'Conn. Gen. Stat. § 47a-21',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: '2× deposit + accrued statutory interest',
    penaltySummary: 'Failure to return the deposit and accrued interest (or itemized statement) within the statutory deadline exposes the landlord to double damages.',
    forwardingRequired: true,
    notes: 'Deadline was shortened from 30 days to 21 days in Oct 2023. Landlords must also pay annual statutory interest.'
  },
  {
    code: 'DE', name: 'Delaware', days: 20, dayType: 'calendar',
    deadlineRule: '20 calendar days after termination of the rental agreement',
    statute: '25 Del. C. § 5514',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: '2× amount wrongfully withheld',
    penaltySummary: 'Failure to remit the deposit or itemized list within 20 days entitles the tenant to double the amount wrongfully withheld.',
    forwardingRequired: true,
    notes: 'Tenant must provide a forwarding address; failure to provide one relieves the landlord of the 2× penalty if notice is sent to the last known address.'
  },
  {
    code: 'DC', name: 'District of Columbia', days: 45, altDays: 75, dayType: 'calendar',
    deadlineRule: '45 days to refund or give intent-to-withhold notice (+30 days to itemize)',
    statute: '14 DCMR § 309; D.C. Code § 42-3502.17',
    totalMultiplier: 3, flatBonus: 0,
    penaltyLabel: 'Forfeiture + up to 3× withheld (bad faith)',
    penaltySummary: 'Missing the 45-day notice forfeits all withholding rights; bad-faith retention triggers treble (3×) damages plus accrued interest.',
    forwardingRequired: false,
    notes: 'Tenancies lasting 12+ months accrue annual interest. Notice must be delivered personally or by certified mail.'
  },
  {
    code: 'FL', name: 'Florida', days: 15, altDays: 30, dayType: 'calendar',
    deadlineRule: '15 days (no deductions) or 30 days (certified-mail notice of claim)',
    statute: 'Fla. Stat. § 83.49(3)',
    totalMultiplier: 1, flatBonus: 0,
    penaltyLabel: 'Forfeiture of claim + court costs & attorney fees',
    penaltySummary: 'Failure to send the 30-day certified-mail notice forfeits the landlord’s right to impose any claim on the deposit; prevailing party recovers attorney fees.',
    forwardingRequired: true,
    notes: 'If landlord sends a 30-day notice, tenant has 15 days from receipt to object in writing. No cash multiplier, but 100% forfeiture applies.'
  },
  {
    code: 'GA', name: 'Georgia', days: 30, dayType: 'calendar',
    deadlineRule: '30 calendar days after termination and surrender of premises',
    statute: 'O.C.G.A. §§ 44-7-34, 44-7-35',
    totalMultiplier: 3, flatBonus: 0,
    penaltyLabel: 'Forfeiture + up to 3× withheld + attorney fees',
    penaltySummary: 'Failure to follow move-out inspection and 30-day statement rules forfeits withholding rights; bad-faith failure triggers treble damages plus attorney fees.',
    forwardingRequired: true,
    notes: 'Landlords with 10+ units (or using a management agent) must follow strict move-in/move-out inspection list procedures.'
  },
  {
    code: 'HI', name: 'Hawaii', days: 14, dayType: 'calendar',
    deadlineRule: '14 calendar days after termination of the rental agreement',
    statute: 'Haw. Rev. Stat. § 521-44',
    totalMultiplier: 3, flatBonus: 0,
    penaltyLabel: 'Forfeiture + up to 3× wrongfully retained (willful)',
    penaltySummary: 'Missing the 14-day deadline forfeits all retention rights; willful wrongful retention allows up to treble (3×) damages plus court costs.',
    forwardingRequired: false,
    notes: 'Landlord must attach copies of repair receipts or written estimates for any deductions.'
  },
  {
    code: 'ID', name: 'Idaho', days: 21, altDays: 30, dayType: 'calendar',
    deadlineRule: '21 days (up to 30 days if specified in the lease)',
    statute: 'Idaho Code § 6-321',
    totalMultiplier: 3, flatBonus: 0,
    penaltyLabel: 'Up to 3× wrongfully withheld (after 3-day notice)',
    penaltySummary: 'Under Idaho Code § 6-321 / § 6-320, failure to refund or itemize allows treble damages in court if landlord fails to cure after written notice.',
    forwardingRequired: false,
    notes: 'Tenants are advised to send a formal written demand giving 3 days to cure before filing in small claims court.'
  },
  {
    code: 'IL', name: 'Illinois', days: 30, altDays: 45, dayType: 'calendar',
    deadlineRule: '30 days to send itemized damages; 45 days max to refund',
    statute: '765 ILCS 710/1',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: '2× security deposit + court costs & attorney fees',
    penaltySummary: 'For covered properties (5+ units), refusing to supply the itemized statement or refund in bad faith triggers 2× the deposit plus fees.',
    forwardingRequired: false,
    notes: 'Statewide statute applies to buildings with 5+ units; Chicago (RLTO) and Evanston have stricter local ordinances covering smaller buildings too.'
  },
  {
    code: 'IN', name: 'Indiana', days: 45, dayType: 'calendar',
    deadlineRule: '45 days after termination and delivery of forwarding address',
    statute: 'Ind. Code §§ 32-31-3-12 to 32-31-3-16',
    totalMultiplier: 1, flatBonus: 0,
    penaltyLabel: 'Full deposit + court costs & attorney fees',
    penaltySummary: 'Missing the 45-day deadline constitutes an agreement that no damages are due; tenant recovers the full deposit plus reasonable attorney fees.',
    forwardingRequired: true,
    notes: 'The 45-day clock does not start until the tenant supplies a written forwarding address.'
  },
  {
    code: 'IA', name: 'Iowa', days: 30, dayType: 'calendar',
    deadlineRule: '30 days after termination and receipt of mailing address',
    statute: 'Iowa Code § 562A.12',
    totalMultiplier: 1, flatBonus: 200,
    penaltyLabel: 'Forfeiture + up to $200 punitive (bad faith) + fees',
    penaltySummary: 'Missing the 30-day deadline forfeits all right to withhold; bad-faith retention adds up to $200 in punitive damages plus attorney fees.',
    forwardingRequired: true,
    notes: 'Tenant must provide a mailing address or delivery instructions within 1 year of lease termination.'
  },
  {
    code: 'KS', name: 'Kansas', days: 30, dayType: 'calendar',
    deadlineRule: '30 days after termination and demand (14 days to determine deductions)',
    statute: 'Kan. Stat. Ann. § 58-2550',
    totalMultiplier: 2.5, flatBonus: 0, extraMultiplier: 1.5,
    penaltyLabel: 'Balance due + 1.5× amount wrongfully withheld',
    penaltySummary: 'Failure to comply allows the tenant to recover the deposit due plus damages equal to 1.5 times the amount wrongfully withheld.',
    forwardingRequired: false,
    notes: 'Landlord has 14 days to calculate deductions and must mail the balance/itemization within 30 days after termination and demand.'
  },
  {
    code: 'KY', name: 'Kentucky', days: 30, altDays: 60, dayType: 'calendar',
    deadlineRule: '30 days to give notice of deductions; 60 days if unclaimed after notice',
    statute: 'Ky. Rev. Stat. Ann. § 383.580',
    totalMultiplier: 1, flatBonus: 0,
    penaltyLabel: 'Forfeiture of right to withhold any portion',
    penaltySummary: 'If the landlord fails to provide a proper move-in/move-out list and separate escrow notice, they forfeit the right to retain any part of the deposit.',
    forwardingRequired: true,
    notes: 'URLTA applies in adopting counties/cities (including Louisville/Lexington); landlord must notify tenant of last-known balance and wait 60 days if unclaimed.'
  },
  {
    code: 'LA', name: 'Louisiana', days: 30, dayType: 'calendar',
    deadlineRule: '1 month (30 days) after lease termination and forwarding address',
    statute: 'La. Rev. Stat. §§ 9:3251–9:3253',
    totalMultiplier: 2, flatBonus: 300,
    penaltyLabel: 'Up to $300 or 2× wrongfully withheld (whichever is greater) + fees',
    penaltySummary: 'Willful failure to return or itemize within 30 days after written demand makes the landlord liable for actual damages plus $300 or 2× the withheld amount.',
    forwardingRequired: true,
    notes: 'Tenant must provide a forwarding address; attorney fees and court costs are recoverable.'
  },
  {
    code: 'ME', name: 'Maine', days: 30, altDays: 21, dayType: 'calendar',
    deadlineRule: '30 days (written lease) or 21 days (tenancy at will)',
    statute: '14 M.R.S. §§ 6033, 6034',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: 'Forfeiture + 2× wrongfully withheld + attorney fees',
    penaltySummary: 'Missing the deadline forfeits the landlord’s right to retain any deposit; wrongful retention after a 7-day notice triggers double damages plus attorney fees.',
    forwardingRequired: false,
    notes: 'Send a written 7-day notice of intent to file suit to unlock the mandatory double-damages presumption.'
  },
  {
    code: 'MD', name: 'Maryland', days: 45, dayType: 'calendar',
    deadlineRule: '45 days after end of tenancy',
    statute: 'Md. Code, Real Prop. § 8-203',
    totalMultiplier: 3, flatBonus: 0,
    penaltyLabel: 'Up to 3× amount wrongfully withheld + attorney fees',
    penaltySummary: 'Withholding any portion without a reasonable basis makes the landlord liable for up to threefold (3×) the withheld amount plus reasonable attorney fees.',
    forwardingRequired: true,
    notes: 'Deposits accrue statutory interest (1.5% or US Treasury rate per statute) on tenancies over 6 months; list must be sent by first-class mail.'
  },
  {
    code: 'MA', name: 'Massachusetts', days: 30, dayType: 'calendar',
    deadlineRule: '30 days after termination of tenancy or occupancy',
    statute: 'Mass. Gen. Laws ch. 186, § 15B',
    totalMultiplier: 3, flatBonus: 0,
    penaltyLabel: 'Mandatory 3× deposit + 5% interest + attorney fees',
    penaltySummary: 'Failure to return the deposit or sworn itemized list (with receipts) within 30 days triggers mandatory treble (3×) damages, 5% interest, and legal fees.',
    forwardingRequired: false,
    notes: 'One of the strictest tenant-protection statutes in the US; itemized deductions must be signed under the pains and penalties of perjury.'
  },
  {
    code: 'MI', name: 'Michigan', days: 30, dayType: 'calendar',
    deadlineRule: '30 days after termination of occupancy',
    statute: 'Mich. Comp. Laws §§ 554.609, 554.613',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: 'Forfeiture + 2× amount wrongfully retained',
    penaltySummary: 'Failure to mail an itemized list within 30 days waives all claims to damages; failing to sue or refund within 45 days triggers double damages.',
    forwardingRequired: true,
    notes: 'Tenant must provide forwarding address within 4 days of move-out and respond to any itemized list within 7 days of receipt.'
  },
  {
    code: 'MN', name: 'Minnesota', days: 21, dayType: 'calendar',
    deadlineRule: '21 days (3 weeks) after end of tenancy and receipt of forwarding address',
    statute: 'Minn. Stat. § 504B.178',
    totalMultiplier: 2, flatBonus: 500,
    penaltyLabel: '2× amount wrongfully withheld + up to $500 bad-faith penalty',
    penaltySummary: 'Failure to return or explain deductions within 21 days triggers double the withheld amount plus interest, and up to $500 for bad faith.',
    forwardingRequired: true,
    notes: 'Deposits earn 1% simple annual interest. Bad faith is presumed if the landlord fails to return the deposit or send reasons within 2 weeks after suit is filed.'
  },
  {
    code: 'MS', name: 'Mississippi', days: 45, dayType: 'calendar',
    deadlineRule: '45 days after termination of tenancy, surrender, and demand',
    statute: 'Miss. Code Ann. § 89-8-21',
    totalMultiplier: 1, flatBonus: 200,
    penaltyLabel: 'Actual balance + up to $200 statutory damages',
    penaltySummary: 'Willful failure to comply with the 45-day deadline entitles the tenant to the refund due plus up to $200 in statutory damages.',
    forwardingRequired: true,
    notes: 'Tenant should make a written demand and supply a forwarding address upon move-out.'
  },
  {
    code: 'MO', name: 'Missouri', days: 30, dayType: 'calendar',
    deadlineRule: '30 days after termination of tenancy',
    statute: 'Mo. Rev. Stat. § 535.300',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: 'Up to 2× amount wrongfully withheld',
    penaltySummary: 'Wrongful withholding entitles the tenant to recover up to twice the amount wrongfully withheld.',
    forwardingRequired: false,
    notes: 'Landlord must provide reasonable notice of the move-out inspection time and allow the tenant to attend.'
  },
  {
    code: 'MT', name: 'Montana', days: 30, altDays: 10, dayType: 'calendar',
    deadlineRule: '10 days (no deductions) or 30 days (with itemized deductions)',
    statute: 'Mont. Code Ann. §§ 70-25-202, 70-25-204',
    totalMultiplier: 1, flatBonus: 0,
    penaltyLabel: 'Forfeiture of deduction rights + attorney fees',
    penaltySummary: 'Failure to provide a written list within 30 days forfeits the landlord’s right to deduct any damages; prevailing party may recover attorney fees.',
    forwardingRequired: true,
    notes: 'If deductions are solely for cleaning, landlord must give 24-hour notice and allow the tenant to complete the cleaning first.'
  },
  {
    code: 'NE', name: 'Nebraska', days: 14, dayType: 'calendar',
    deadlineRule: '14 days after termination of tenancy and demand',
    statute: 'Neb. Rev. Stat. § 76-1416',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: 'Balance due + lesser of 1 month rent or 2× deposit (willful) + fees',
    penaltySummary: 'If failure is willful and not in good faith, tenant recovers the deposit plus liquidated damages (lesser of 1 month’s rent or 2× deposit) and attorney fees.',
    forwardingRequired: true,
    notes: 'Tenant should make written demand and supply a forwarding address.'
  },
  {
    code: 'NV', name: 'Nevada', days: 30, dayType: 'calendar',
    deadlineRule: '30 days after termination of tenancy and surrender',
    statute: 'Nev. Rev. Stat. § 118A.242',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: 'Balance due + up to 1× deposit additional (2× total)',
    penaltySummary: 'Failure or refusal to return or itemize within 30 days makes the landlord liable for the principal plus up to an equal amount in statutory damages.',
    forwardingRequired: true,
    notes: 'Landlord must mail the itemized accounting to the tenant’s forwarding address (or last known address if none provided).'
  },
  {
    code: 'NH', name: 'New Hampshire', days: 30, dayType: 'calendar',
    deadlineRule: '30 days after termination of tenancy',
    statute: 'N.H. Rev. Stat. Ann. §§ 540-A:7, 540-A:8',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: '2× security deposit + interest + court costs',
    penaltySummary: 'Failure to return the deposit or itemized list within 30 days makes the landlord liable for twice the deposit amount plus interest and costs.',
    forwardingRequired: true,
    notes: 'Applies to landlords renting 6+ units (or using an agent). Tenancies ≥1 year accrue interest.'
  },
  {
    code: 'NJ', name: 'New Jersey', days: 30, dayType: 'calendar',
    deadlineRule: '30 days after termination of the lease',
    statute: 'N.J. Stat. Ann. § 46:8-21.1',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: '2× net amount wrongfully withheld + attorney fees',
    penaltySummary: 'Failure to return the deposit with accrued interest and itemized deductions within 30 days triggers mandatory double damages plus full court costs and attorney fees.',
    forwardingRequired: true,
    notes: 'Owner-occupied buildings with 2 or fewer rental units are exempt unless the tenant serves a 30-day written notice invoking the Act.'
  },
  {
    code: 'NM', name: 'New Mexico', days: 30, dayType: 'calendar',
    deadlineRule: '30 days after termination of residency or departure',
    statute: 'N.M. Stat. Ann. § 47-8-18',
    totalMultiplier: 1, flatBonus: 250,
    penaltyLabel: 'Forfeiture + $250 civil penalty + attorney fees',
    penaltySummary: 'Missing the 30-day deadline forfeits all withholding rights; bad-faith retention triggers a $250 statutory penalty plus court costs and attorney fees.',
    forwardingRequired: false,
    notes: 'Deposits exceeding 1 month’s rent on a 1+ year lease accrue annual interest.'
  },
  {
    code: 'NY', name: 'New York', days: 14, dayType: 'calendar',
    deadlineRule: '14 calendar days after tenant vacates',
    statute: 'N.Y. Gen. Oblig. Law § 7-108(1-a)',
    totalMultiplier: 3, flatBonus: 0, extraMultiplier: 2,
    penaltyLabel: 'Forfeiture + up to 2× deposit punitive (willful)',
    penaltySummary: 'Failure to provide an itemized statement and refund within 14 days forfeits any right to retain the deposit; willful violations allow punitive damages up to 2× the deposit.',
    forwardingRequired: false,
    notes: 'Enacted under HSTPA 2019 for non-rent-stabilized units; tenant also has the right to a pre-move-out walkthrough inspection.'
  },
  {
    code: 'NC', name: 'North Carolina', days: 30, altDays: 60, dayType: 'calendar',
    deadlineRule: '30 days (may send interim notice extending up to 60 days max)',
    statute: 'N.C. Gen. Stat. §§ 42-52, 42-55',
    totalMultiplier: 1, flatBonus: 0,
    penaltyLabel: 'Forfeiture of retention rights + attorney fees (willful)',
    penaltySummary: 'Failure to provide an accounting within 30 days (or 60 with interim notice) forfeits all right to withhold; willful failure triggers attorney fees.',
    forwardingRequired: true,
    notes: 'If tenant fails to provide a forwarding address, landlord holds the balance for 6 months.'
  },
  {
    code: 'ND', name: 'North Dakota', days: 30, dayType: 'calendar',
    deadlineRule: '30 days after termination of lease and delivery of possession',
    statute: 'N.D. Cent. Code § 47-16-07.1',
    totalMultiplier: 3, flatBonus: 0,
    penaltyLabel: 'Up to 3× withheld without reasonable justification',
    penaltySummary: 'Withholding any security deposit money without reasonable justification makes the landlord liable for treble (3×) damages.',
    forwardingRequired: true,
    notes: 'Deposits held ≥9 months must be placed in an interest-bearing account.'
  },
  {
    code: 'OH', name: 'Ohio', days: 30, dayType: 'calendar',
    deadlineRule: '30 days after termination of rental agreement and delivery of possession',
    statute: 'Ohio Rev. Code § 5321.16',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: '2× amount wrongfully withheld + attorney fees',
    penaltySummary: 'If the tenant provided a forwarding address in writing, failure to comply within 30 days triggers double the wrongfully withheld amount plus reasonable attorney fees.',
    forwardingRequired: true,
    notes: 'Providing a written forwarding address is strictly required to unlock double damages and attorney fees.'
  },
  {
    code: 'OK', name: 'Oklahoma', days: 45, dayType: 'calendar',
    deadlineRule: '45 days after termination, possession, and written demand',
    statute: '41 Okla. Stat. § 115',
    totalMultiplier: 1, flatBonus: 0,
    penaltyLabel: 'Actual deposit due + court costs',
    penaltySummary: 'Landlord must itemize and return the balance within 45 days after written demand; wrongful escrow misappropriation is also a statutory misdemeanor.',
    forwardingRequired: true,
    notes: 'Tenant must make written demand within 6 months of termination, or unclaimed deposits may be forfeited.'
  },
  {
    code: 'OR', name: 'Oregon', days: 31, dayType: 'calendar',
    deadlineRule: '31 calendar days after tenancy terminates and possession is delivered',
    statute: 'Or. Rev. Stat. § 90.300(13)–(16)',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: '2× amount wrongfully withheld',
    penaltySummary: 'Failure to provide a written accounting or return the balance within 31 days entitles the tenant to recover twice the amount wrongfully withheld.',
    forwardingRequired: false,
    notes: 'Oregon uses an unusually specific 31-day statutory period.'
  },
  {
    code: 'PA', name: 'Pennsylvania', days: 30, dayType: 'calendar',
    deadlineRule: '30 days after lease termination or surrender and acceptance',
    statute: '68 P.S. § 250.512',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: 'Forfeiture + 2× difference wrongfully withheld',
    penaltySummary: 'Failure to provide a written damage list within 30 days forfeits all withholding and lawsuit rights; failure to refund triggers double damages.',
    forwardingRequired: true,
    notes: 'Tenant must provide a forwarding address in writing upon termination to preserve the double-damages claim.'
  },
  {
    code: 'RI', name: 'Rhode Island', days: 20, dayType: 'calendar',
    deadlineRule: '20 days after termination, delivery of possession, or forwarding address',
    statute: 'R.I. Gen. Laws § 34-18-19',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: 'Balance due + 2× wrongfully withheld + attorney fees',
    penaltySummary: 'Failure to comply within 20 days entitles the tenant to the amount due plus damages equal to twice the amount wrongfully withheld and attorney fees.',
    forwardingRequired: true,
    notes: '20-day clock runs from the latest of termination, possession delivery, or receipt of forwarding address.'
  },
  {
    code: 'SC', name: 'South Carolina', days: 30, dayType: 'calendar',
    deadlineRule: '30 days after termination and delivery of possession and demand',
    statute: 'S.C. Code Ann. § 27-40-410',
    totalMultiplier: 3, flatBonus: 0,
    penaltyLabel: '3× amount wrongfully withheld + attorney fees',
    penaltySummary: 'Failure to return or itemize within 30 days makes the landlord liable for three times the amount wrongfully withheld plus reasonable attorney fees.',
    forwardingRequired: true,
    notes: 'Tenant must provide a forwarding address in writing to receive the itemized notice.'
  },
  {
    code: 'SD', name: 'South Dakota', days: 14, altDays: 45, dayType: 'calendar',
    deadlineRule: '14 days (2 weeks) to return; +45 days to itemize if tenant requests',
    statute: 'S.D. Codified Laws § 43-32-24',
    totalMultiplier: 1, flatBonus: 200,
    penaltyLabel: 'Forfeiture + up to $200 punitive damages (bad faith)',
    penaltySummary: 'Failure to return or explain deductions within 14 days forfeits withholding rights; bad-faith retention allows up to $200 in punitive damages.',
    forwardingRequired: true,
    notes: 'Tenant must provide a mailing address or delivery instructions.'
  },
  {
    code: 'TN', name: 'Tennessee', days: 30, altDays: 60, dayType: 'calendar',
    deadlineRule: '30 days for damage inspection/notice; 60 days unclaimed forfeiture window',
    statute: 'Tenn. Code Ann. § 66-28-301',
    totalMultiplier: 1, flatBonus: 0,
    penaltyLabel: 'Forfeiture of right to retain any portion',
    penaltySummary: 'Failure to hold the deposit in a separate account or comply with move-out damage listing rules forfeits the landlord’s right to keep any deposit.',
    forwardingRequired: true,
    notes: 'Under URLTA counties, tenant has the right to attend a mutual move-out inspection; standard accounting window is 30 days.'
  },
  {
    code: 'TX', name: 'Texas', days: 30, dayType: 'calendar',
    deadlineRule: '30 days after surrender AND written forwarding address',
    statute: 'Tex. Prop. Code §§ 92.103, 92.107, 92.109',
    totalMultiplier: 3, flatBonus: 100,
    penaltyLabel: '$100 + 3× amount wrongfully withheld + attorney fees',
    penaltySummary: 'Bad-faith retention makes the landlord liable for $100, three times (3×) the portion wrongfully withheld, and reasonable attorney fees.',
    forwardingRequired: true,
    notes: 'Bad faith is presumed if the landlord fails to refund or itemize within 30 days. Written forwarding address is a strict statutory prerequisite (§ 92.107).'
  },
  {
    code: 'UT', name: 'Utah', days: 30, dayType: 'calendar',
    deadlineRule: '30 days after vacating and returning possession',
    statute: 'Utah Code Ann. § 57-17-3',
    totalMultiplier: 1, flatBonus: 100,
    penaltyLabel: 'Full deposit + $100 civil penalty + attorney fees',
    penaltySummary: 'Failure to return or itemize within 30 days (and 5 business days after a tenant notice) triggers full deposit recovery plus $100 and court costs/fees.',
    forwardingRequired: true,
    notes: 'Before suing for the $100 penalty, tenant must serve a Tenant’s Notice to Provide Deposit Disposition giving 5 business days to cure.'
  },
  {
    code: 'VT', name: 'Vermont', days: 14, dayType: 'calendar',
    deadlineRule: '14 days from date tenant vacates (60 days for seasonal rentals)',
    statute: '9 V.S.A. § 4461',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: 'Forfeiture + 2× wrongfully withheld (willful) + fees',
    penaltySummary: 'Missing the 14-day window forfeits all withholding rights; willful failure triggers double the amount wrongfully withheld plus attorney fees.',
    forwardingRequired: true,
    notes: 'Statement and refund must be hand-delivered or mailed to the tenant’s last known address.'
  },
  {
    code: 'VA', name: 'Virginia', days: 45, dayType: 'calendar',
    deadlineRule: '45 days after termination of tenancy and delivery of possession',
    statute: 'Va. Code Ann. § 55.1-1226',
    totalMultiplier: 1, flatBonus: 0,
    penaltyLabel: 'Full refund + actual damages + attorney fees',
    penaltySummary: 'Willful failure to return or itemize within 45 days entitles the tenant to the deposit due, actual damages, and reasonable attorney fees.',
    forwardingRequired: true,
    notes: 'If repairs exceed 45 days, landlord must notify tenant within 45 days and provide final accounting within an additional 15 days (60 days max).'
  },
  {
    code: 'WA', name: 'Washington', days: 30, dayType: 'calendar',
    deadlineRule: '30 days after termination and vacation of premises',
    statute: 'Wash. Rev. Code § 59.18.280',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: 'Full refund + up to 2× deposit (intentional) + fees',
    penaltySummary: 'Missing the 30-day window forfeits retention rights; intentional refusal makes the landlord liable for up to twice the deposit plus attorney fees.',
    forwardingRequired: false,
    notes: 'Updated from 21 to 30 days in July 2023. Landlord must include copies of estimates, bills, or invoices for deductions.'
  },
  {
    code: 'WV', name: 'West Virginia', days: 60, altDays: 45, dayType: 'calendar',
    deadlineRule: '60 days after termination (or 45 days after a new tenant moves in)',
    statute: 'W. Va. Code §§ 37-6A-2, 37-6A-5',
    totalMultiplier: 1.5, flatBonus: 0,
    penaltyLabel: 'Up to 1.5× amount wrongfully withheld + fees',
    penaltySummary: 'Failure to comply with the itemized notice window exposes the landlord to actual damages plus statutory damages of 1.5× the withheld amount and attorney fees.',
    forwardingRequired: true,
    notes: 'Whichever deadline occurs first (60 days post-move-out or 45 days post-re-rental) governs.'
  },
  {
    code: 'WI', name: 'Wisconsin', days: 21, dayType: 'calendar',
    deadlineRule: '21 days after surrender of premises (or re-rental if vacated early)',
    statute: 'Wis. Stat. § 704.28; Wis. Admin. Code § ATCP 134.06',
    totalMultiplier: 2, flatBonus: 0,
    penaltyLabel: 'Forfeiture + 2× pecuniary loss + attorney fees',
    penaltySummary: 'Missing the 21-day deadline forfeits all withholding rights; improper withholding under ATCP 134 triggers mandatory double damages plus attorney fees.',
    forwardingRequired: false,
    notes: 'One of the strongest administrative rules in the US; routine carpet cleaning cannot be deducted without extraordinary damage.'
  },
  {
    code: 'WY', name: 'Wyoming', days: 30, altDays: 15, dayType: 'calendar',
    deadlineRule: '30 days after termination (or 15 days after forwarding address, whichever is later)',
    statute: 'Wyo. Stat. Ann. § 1-21-1208',
    totalMultiplier: 1, flatBonus: 0,
    penaltyLabel: 'Full refund + court costs',
    penaltySummary: 'Landlord forfeits the right to withhold if they fail to provide an itemized list within 30 days (extended +30 days only for physical property damage).',
    forwardingRequired: true,
    notes: 'If physical damage exists, landlord gets an extra 30 days (60 days total) to return the balance.'
  }
];

if (typeof module !== 'undefined') module.exports = { STATES_LAW };
