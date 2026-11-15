# Uply website

Canonical deployment: https://abdulrehman4438.github.io/uply-legal/ . GitHub Pages publishes the `main` branch of `abdulrehman4438/uply-legal`.

Always fetch and fast-forward a clean checkout before editing. The host root is a separate repository, `abdulrehman4438/abdulrehman4438.github.io`, which owns `/robots.txt` and the developer-link landing page. Keep both `app-ads.txt` files unchanged.

## Search and analytics

- `sitemap.xml` lists ten canonical HTML pages. Root robots points to it.
- Google/Bing verification tags are public ownership markers, not private API credentials. Preserve them.
- `analytics.js` sends only explicitly defined events to the same US PostHog project as the app using its public ingestion token. It uses the [documented capture API](https://posthog.com/docs/api/capture#single-event), without loading the full SDK.
- Analytics requires opt-in. GPC/DNT override approval. No cookies, replay, autocapture, person profiles, geolocation enrichment or app identity matching. Footer settings revoke consent. The privacy page describes collection.
- Events: `$pageview`, `app_store_click`, `routine_screen`, `faq_open`. Always filter `surface = website`; the project also contains iOS events. Filter out `is_test = true` when present.
- Shared properties: `page`, `$pathname`, clean `$current_url`, `surface`, `analytics_schema_version`, `source`, `landing_page`, and allowlisted campaign labels (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`). Referrer uses domain only. Query strings and fragments are never sent.
- A random tab-session ID rotates after 30 minutes. Consent persists in localStorage; attribution and ID use sessionStorage. Counts are consented measurement sessions, not all visitors or unique people. No measurement runs on localhost.
- Website → App Store clicks do not establish installs, trials or subscriptions. Those need separately validated attribution. Country search performance is available in Search Console; website GeoIP is disabled.
- To review: PostHog project 679430, events filtered by `surface = website`; count `$pageview` by page/source and `app_store_click` by page/placement/source. For a funnel, use `$pageview` → `app_store_click` within the same anonymous measurement session. Do not merge these with RevenueCat identities.

## Checks

```
node --check analytics.js
node tests/analytics.test.cjs
python3 -m http.server 8766 --bind 127.0.0.1
```

Verify live assets after pushing and wait for GitHub Pages publication before clicking Bing verification or Google's live URL test. Sitemap submission success means accepted for processing, not indexed. A basic Lighthouse SEO score does not measure keyword rankings.

A private website conversion dashboard is configured in the existing Uply project. Customer charts exclude `is_test=true`. QA links use `utm_source=uply_qa`, which explicitly marks those measurement sessions as test traffic. No historical data is backfilled.
