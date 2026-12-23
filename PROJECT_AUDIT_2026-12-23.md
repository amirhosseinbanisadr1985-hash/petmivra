# Petmivra — audit and roadmap, 23 Dec 2026

## Vision and goals (Spanish first, Europe later)
- Primary: affiliate-led comparison and discovery site for dog/cat food, litter, care products and travel accessories.
- Secondary: original informational guides, practical calculators, moderated community.
- Later: clearly identified AI Q&A for informational questions with safety safeguards.
- Business target: €5,000/month of revenue, aspirational and **not forecast/guaranteed**; software budget initially €0.

## Current working pieces
- Cloudflare Pages published from GitHub main branch (account owner confirms).
- Main page, editorial shop, 10 product **categories** (not 10 verified listings).
- Category/search browser filters and external Amazon.es / eBay.es searches.
- Three indexable guides: cat litter, wet vs dry cat food and travel with pets.
- Monthly pet food/litter cost calculators, dry-matter comparison, travel checklist.
- Supabase forum: email sign-in, moderation, approved topics and replies; manual moderator dashboard.
- SEO: sitemap.xml, robots.txt, canonical URLs for main and article pages.

## Critical distinctions
1. The Amazon Associates registration process and active tracking are separate. **No official tracking ID or affiliate link has been supplied or configured.** The site is not currently earning commissions from generic search links.
2. eBay Partner Network has not been connected. Existing eBay buttons are non-affiliate search URLs.
3. No live product prices, stock, customer reviews or ratings; adding fabricated data would mislead users and may violate partner terms.
4. Supabase default auth email is rate-limited. Forum is not ready for unrestricted public launch.
5. The AI in the home-page demo is hard-coded FAQs, not connected to a model.
6. Legal notice is provisional; full privacy, operator identity, cookies and affiliate disclosures require completion.
7. Actual fiscal/immigration permission for commercial revenue must be checked independently.

## Implementation and priorities
**P0 — monetize properly and legally**
- Complete Amazon Associates onboarding, document exact approved ID, confirm tax and payment settings and activity permission.
- Create compliant tracked URLs in Amazon SiteStripe or Associates link builder. Insert exact approved links in `affiliate-links.js`: `AFFILIATE_LINKS.amazon['arena'] = 'https://www.amazon.es/...'`.
- Add required Amazon site-wide statement in `legal.html` and visible affiliate disclosures before launching tracked links.
- Prepare 10 specific product review pages with only independently verified specifications, permitted visual assets, and comparison criteria.

**P1 — eBay**
- Apply to EPN. Once accepted, use complete generated EPN URLs, not handmade tracking parameters.
- Add exact approved URLs to `AFFILIATE_LINKS.ebay`; confirm channel/campaign attribution in EPN dashboard.
- No auto-redirect, hidden forwarding or misleading merchant claims.

**P2 — SEO and user growth**
- Register property in Google Search Console; submit `https://petmivra3.pages.dev/sitemap.xml`.
- Publish original Spanish FAQs targeting specific problems: "mejor arena sin polvo", "pienso seco o húmedo para gatos", "fuente de agua fácil de limpiar", "transportín para viajar en avión".
- Test mobile UX, site speed, content accuracy, and organic search performance.
- Never fabricate star ratings, customer reviews, usage experience, price or inventory.

**P3 — community and AI**
- Add anti-spam, reporting, privacy policy, and review workflow before scaling registration.
- Add AI via a secured edge/server endpoint using an API permitted by the provider, with quotas and human review for veterinary topics; never expose keys in front-end.
- n8n should generate **review queues** and drafts, not automatically publish health claims or partner prices.

## n8n planned automation
- Daily editorial research: scheduled workflow → RSS or permitted supplier API → metadata & URL → deduplicate → write a draft record → human editorial review → publish only approved article.
- Product research: monthly permitted catalog API/feed → validate attributes & merchant license → compare changes → human check → update specific product page.
- Link health check: daily HTTP status for own URLs (limited rate) → report failed links; avoid scraping marketplaces.
- Weekly performance report: approved aggregate Search Console + official affiliate dashboards → CTR and conversion funnel, not fabricated revenue.

## Site assets and structure
- `index.html`: storefront-first landing, guide links and community preview.
- `tienda.html`, `catalogo.js`, `tienda.js`: shopping guides and retailer navigation.
- `affiliate-links.js`: blank approved URLs only, automatic compliant text on linked card; does not magically activate Amazon.
- `guia-*.html`: indexable original guide pages.
- `sitemap.xml`, `robots.txt`: discovery / avoid admin indexing.
- `comunidad.html`, `moderacion.html`: moderated community.
- `herramientas.html`: on-device calculators.

## Official references
Amazon policy: https://afiliados.amazon.es/help/operating/policies
Amazon linking and price rules: https://afiliados.amazon.es/help/operating/linking
Amazon disclosure: https://afiliados.amazon.es/help/node/topic/GHQNZAU6669EZS98
eBay EPN: https://partnernetwork.ebay.es/
eBay link building: https://ebaypartnernetwork.ebay.com/resources/create-your-affiliate-link
Google ecommerce SEO: https://developers.google.com/search/docs/specialty/ecommerce/
