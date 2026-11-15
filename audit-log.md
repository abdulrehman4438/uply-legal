# Website audit log

## 2026-11-16 — Search discovery and consented measurement

Synced the clean checkout from deployed main before editing. Added Bing ownership meta verification, canonical internal home links, and a lightweight explicit PostHog ingestion adapter gated by optional consent and GPC/DNT. Added equal-choice consent controls, footer revocation, query/referrer minimization, 30-minute tab identifiers, disabled person profiles/GeoIP, and updated website privacy disclosure. No app flows or pricing changed. Added privacy/attribution regression checks and deployment/measurement documentation. Host-root robots and developer landing routing are managed separately.

Validation: JS syntax; ten privacy/attribution checks; local HTML links, JSON-LD and ten-URL sitemap; browser preview of consent controls. External receipt and search processing are verified separately after deployment.

Production validation: PostHog received the live browser QA pageview, FAQ event and outbound App Store click. QA sessions are marked separately. Added occurrence timestamps to preserve event order despite asynchronous delivery. Created a website-only three-chart dashboard with QA exclusions; all queries run successfully, with no real-visitor history claimed. Bing ownership is verified and its sitemap is Submitted / Processing. Google sitemap resubmission was accepted; fresh fetch and index inclusion remain external processing states.
