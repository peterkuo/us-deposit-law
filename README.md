# 50-State Deposit Return Law (US)

A 100% local, offline-ready lookup tool and formal Demand Letter generator for United States residential security deposit return deadlines and statutory 2×–3× penalties across all 50 states + D.C.

- Live app: <https://peterkuo.github.io/us-deposit-law/>
- Public directory: <https://peterkuo.github.io/webApps/>

> **Disclaimer:** For local informational and estimation purposes only — not formal legal advice. State codes are summarized through 2025/2026 legislative sessions; local city or county ordinances may impose stricter timelines and penalties.

## Features

- **51 US Jurisdictions (50 States + DC):** Covers calendar-day and business-day (e.g., AZ) return deadlines, split itemization rules (e.g., FL 15/30, MT 10/30, IL 30/45, DC 45+30), and statutory forfeiture or 1.5×–3× penalty multipliers.
- **Instant Statutory Estimator:** Computes your exact statutory return deadline, days overdue or remaining, unreturned deposit balance, and potential statutory recovery.
- **State-Cited Demand Letter:** Generates a print-ready US Letter formal Demand Letter citing the exact state code, move-out date, statutory deadline, forwarding-address status, and penalty provisions. Copy, print/save as PDF, or download as `.txt`.
- **100% Local & Private:** Zero server uploads, zero runtime CDN dependencies, and zero personal data in URLs or analytics.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/us-deposit-law/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and letter contents. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy; use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works without internet access.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
