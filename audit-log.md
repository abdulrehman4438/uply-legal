# Website audit log

## 2026-11-16 — Search discovery and consented measurement

Synced the clean checkout from deployed main before editing. Added Bing ownership meta verification, canonical internal home links, and a lightweight explicit PostHog ingestion adapter gated by optional consent and GPC/DNT. Added equal-choice consent controls, footer revocation, query/referrer minimization, 30-minute tab identifiers, disabled person profiles/GeoIP, and updated website privacy disclosure. No app flows or pricing changed. Added privacy/attribution regression checks and deployment/measurement documentation. Host-root robots and developer landing routing are managed separately.

Validation: JS syntax; ten privacy/attribution checks; local HTML links, JSON-LD and ten-URL sitemap; browser preview of consent controls. External receipt and search processing are verified separately after deployment.
