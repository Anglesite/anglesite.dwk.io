# The Green Case for Static Websites

**Quantifying the Energy and Carbon Savings of Migrating from WordPress, Wix, and Squarespace to Static Hosting**

*March 2026*

---

## Executive Summary

The web has a carbon problem. Dynamic, server-rendered websites consume far more energy than their static equivalents. The three dominant small-business website platforms — WordPress, Wix, and Squarespace — collectively power more than half the websites on the internet, and all three share the same fundamental inefficiency: they serve dynamically generated pages that are heavier, slower, and more carbon-intensive than they need to be.

Anglesite migrates websites from these platforms to static HTML hosted on [Cloudflare Workers](https://blog.cloudflare.com/green-hosting-with-cloudflare-pages/) — infrastructure independently verified as 100% renewable by the [Green Web Foundation](https://www.thegreenwebfoundation.org/). The result is a reduction in per-visit carbon emissions of **85–90%**, depending on the source platform.

> **Squarespace sites are the worst performers.** At 3,323 KB median page weight with no verified renewable energy policy, they generate nearly 10× the per-visit emissions of an optimized Anglesite site.

This white paper documents two classes of claim:

1. **Per-site savings** — the carbon reduction an individual business can expect from migrating to Anglesite, by source platform
2. **Aggregate potential** — the total reduction achievable if all eligible sites on these three platforms migrated to static hosting

All calculations use **[Version 4 of the Sustainable Web Design Model (SWDM v4)](https://sustainablewebdesign.org/estimating-digital-emissions/)**, the peer-reviewed standard maintained by the [Green Web Foundation](https://www.thegreenwebfoundation.org/), [Wholegrain Digital](https://www.wholegraindigital.com/), and [Mightybytes](https://www.mightybytes.com/).

---

## 1. Context: The CMS Landscape and Its Footprint

### 1.1 Market Scale

Three platforms define the architecture of the small-business web:

<div class="table-scroll" role="region" aria-label="Market Scale" tabindex="0">

| Platform | Share of All Websites | Share of CMS Market | Active Sites (est.) | Median Page Weight |
|---|---|---|---|---|
| WordPress | 43% | 64% | ~30M | 2,252 KB |
| Wix | 5% | 7% | ~4M | 2,560 KB |
| Squarespace | 3% | 4% | ~2M | 3,323 KB |
| **Combined** | **~51%** | **~75%** | **~36M** | — |

</div>

*Sources: [W3Techs March 2026](https://w3techs.com/technologies/details/cm-wordpress); [HTTP Archive 2024 Web Almanac CMS chapter (Figure 12.19)](https://almanac.httparchive.org/en/2024/cms#fig-19), desktop medians; [BuiltWith](https://trends.builtwith.com/cms) active site estimates.*

### 1.2 Page Weight by Platform

Page weight is the primary driver of digital carbon emissions under the SWDM methodology. The platforms differ significantly:

- **WordPress** (2,252 KB) — the lightest of the three; plugin ecosystems and page builders can push real-world sites to 3–5 MB
- **Wix** (2,560 KB) — heavier than WordPress at median; the proprietary editor and closed platform add structural overhead
- **Squarespace** (3,323 KB) — the heaviest median by a wide margin; template-driven design with heavy asset loading

All three are far above the **400 KB** target achievable with a well-optimized Anglesite static site.

### 1.3 Green Hosting Status by Platform

SWDM v4 introduces a **Green Hosting Factor (GHF)** — a value from 0 to 1 representing the proportion of datacenter energy sourced from verified renewable electricity. The three platforms have materially different profiles:

<div class="table-scroll" role="region" aria-label="Green Hosting Status by Platform" tabindex="0">

| Platform | GHF Used | Hosting Infrastructure | [GWF](https://www.thegreenwebfoundation.org/green-web-check/) Verification |
|---|---|---|---|
| WordPress (shared hosting) | 0.10 | GoDaddy, Bluehost, SiteGround, etc. | ❌ Not verified. Mixed grid. |
| Wix | 0.50 | [Google Cloud](https://cloud.google.com/sustainability) | ⚠️ Not GWF-verified. Google matches 100% renewable but is not listed in GWF directory as a standalone host. |
| Squarespace | 0.10 | Proprietary / co-located | ❌ Not verified. No renewable energy policy identified. |
| **Anglesite ([Cloudflare Workers](https://blog.cloudflare.com/green-hosting-with-cloudflare-pages/))** | **1.00** | Cloudflare global edge network | ✅ [GWF-verified](https://www.thegreenwebfoundation.org/green-web-check/?url=cloudflare.com). Auto-listed in GWF global directory. Qualifies for verified green badge. |

</div>

Wix benefits from Google Cloud's renewable energy matching, which earns a higher GHF than unverified shared hosting — but stops short of GWF verification. Squarespace and typical WordPress shared hosting are treated equivalently at 0.10.

---

## 2. Methodology

### 2.1 The Sustainable Web Design Model (SWDM v4)

All calculations use [Version 4 of the Sustainable Web Design Model](https://sustainablewebdesign.org/estimating-digital-emissions/), released July 2024 and implemented in the Green Web Foundation's [CO2.js library](https://developers.thegreenwebfoundation.org/co2js/overview/). SWDM v4 uses **data transfer as a proxy** for total resource usage and models four system segments:

<div class="table-scroll" role="region" aria-label="The Sustainable Web Design Model (SWDM v4)" tabindex="0">

| Segment | Share of Total System Energy |
|---|---|
| User device (operational) | 52% |
| Datacenter (operational) | 15% |
| Network transmission | 14% |
| Embodied hardware (manufacturing) | 19% |

</div>

Carbon conversion uses the global average grid intensity of **494 gCO₂e/kWh** ([Ember annual global electricity review](https://ember-energy.org/latest-insights/global-electricity-review-2024/)).

### 2.2 Formula

<div class="math-scroll" role="region" aria-label="Carbon formula" tabindex="0">
<math display="block" xmlns="http://www.w3.org/1998/Math/MathML">
  <mrow>
    <msub><mi>CO</mi><mn>2</mn></msub><mi>e</mi>
    <mspace width="0.3em" />
    <mo stretchy="false">(</mo><mi mathvariant="normal">g</mi><mo stretchy="false">)</mo>
    <mo>=</mo>
    <msub><mi>page</mi><mi>GB</mi></msub>
    <mo>×</mo>
    <mn>0.27</mn>
    <mfrac>
      <mi>kWh</mi>
      <mi>GB</mi>
    </mfrac>
    <mo>×</mo>
    <mn>494</mn>
    <mfrac>
      <mi mathvariant="normal">g</mi>
      <mi>kWh</mi>
    </mfrac>
    <mo>×</mo>
    <mrow>
      <mo>[</mo>
      <mn>0.85</mn>
      <mo>+</mo>
      <mo stretchy="false">(</mo>
      <mn>0.15</mn>
      <mo>×</mo>
      <mo stretchy="false">(</mo>
      <mn>1</mn>
      <mo>−</mo>
      <mi>GHF</mi>
      <mo stretchy="false">)</mo>
      <mo stretchy="false">)</mo>
      <mo>]</mo>
    </mrow>
  </mrow>
</math>
</div>

Where:
- `0.27 kWh/GB` is the SWDM v4 total system energy factor
- `0.85` represents the non-datacenter segments (unaffected by hosting choice)
- `0.15` isolates the datacenter segment (scaled by GHF)

Only the datacenter segment is adjusted by the Green Hosting Factor. All other segments scale proportionally with page weight — making **page weight reduction the dominant lever**.

### 2.3 Inputs

<div class="table-scroll" role="region" aria-label="Inputs" tabindex="0">

| Variable | Value | Source |
|---|---|---|
| WordPress baseline page weight | 2,252 KB | [HTTP Archive 2024 Web Almanac, CMS chapter](https://almanac.httparchive.org/en/2024/cms#fig-19) |
| Wix baseline page weight | 2,560 KB | [HTTP Archive 2024 Web Almanac, CMS chapter](https://almanac.httparchive.org/en/2024/cms#fig-19) |
| Squarespace baseline page weight | 3,323 KB | [HTTP Archive 2024 Web Almanac, CMS chapter](https://almanac.httparchive.org/en/2024/cms#fig-19) |
| Anglesite target page weight | 400 KB | Achievable with [AVIF](https://web.dev/articles/compress-images-avif), [Brotli](https://developers.cloudflare.com/speed/optimization/content/brotli/), zero-runtime [Astro](https://astro.build/) |
| WordPress/Squarespace GHF | 0.10 | Unverified mixed-grid shared hosting |
| Wix GHF | 0.50 | [Google Cloud renewable match](https://cloud.google.com/sustainability), not GWF-listed |
| Cloudflare Workers GHF | 1.00 | [GWF-verified](https://www.thegreenwebfoundation.org/green-web-check/?url=cloudflare.com), global directory listed |
| Grid carbon intensity | 494 gCO₂e/kWh | [Ember global average](https://ember-energy.org/latest-insights/global-electricity-review-2024/), SWDM v4 default |

</div>

### 2.4 Conservative Assumptions

Every modeling choice is intentionally conservative:

- Page weight baselines use HTTP Archive desktop *medians* — many real-world sites are heavier
- Server-side compute savings (PHP execution, Wix's SSR pipeline, Squarespace's dynamic rendering) are **not modeled**
- CDN edge routing efficiency (shorter last-mile paths via Cloudflare's 300+ PoPs) is **not modeled**
- Browser caching benefits for repeat visitors are **not modeled**
- SWDM v4 is designed to overestimate at broad system boundaries; the authors consider this an acceptable conservative trade-off

Real-world savings are likely higher than the figures presented here.

---

## 3. Per-Site Savings by Platform

### 3.1 Per-Visit Emissions

<div class="table-scroll" role="region" aria-label="Per-Visit Emissions" tabindex="0">

| Scenario | Page Size | GHF | CO₂e / visit |
|---|---|---|---|
| WordPress / shared hosting | 2,252 KB | 0.10 | 0.296 g |
| Wix | 2,560 KB | 0.50 | 0.316 g |
| Squarespace | 3,323 KB | 0.10 | 0.437 g |
| **Anglesite / Cloudflare Workers** | **400 KB** | **1.00** | **0.0453 g** |

</div>

### 3.2 Annual Savings by Traffic Level

#### From WordPress

<div class="table-scroll" role="region" aria-label="From WordPress" tabindex="0">

| Monthly Visits | Before (kg/yr) | After (kg/yr) | Saved | Reduction |
|---|---|---|---|---|
| 100 | 0.36 | 0.054 | 0.30 kg | 85% |
| 500 | 1.78 | 0.272 | 1.51 kg | 85% |
| 1,000 | 3.55 | 0.544 | 3.01 kg | **85%** |
| 5,000 | 17.8 | 2.72 | 15.1 kg | 85% |
| 10,000 | 35.5 | 5.44 | 30.1 kg | 85% |

</div>

#### From Wix

<div class="table-scroll" role="region" aria-label="From Wix" tabindex="0">

| Monthly Visits | Before (kg/yr) | After (kg/yr) | Saved | Reduction |
|---|---|---|---|---|
| 100 | 0.38 | 0.054 | 0.33 kg | 86% |
| 500 | 1.90 | 0.272 | 1.63 kg | 86% |
| 1,000 | 3.79 | 0.544 | 3.25 kg | **86%** |
| 5,000 | 19.0 | 2.72 | 16.3 kg | 86% |
| 10,000 | 37.9 | 5.44 | 32.5 kg | 86% |

</div>

#### From Squarespace

<div class="table-scroll" role="region" aria-label="From Squarespace" tabindex="0">

| Monthly Visits | Before (kg/yr) | After (kg/yr) | Saved | Reduction |
|---|---|---|---|---|
| 100 | 0.52 | 0.054 | 0.47 kg | 90% |
| 500 | 2.62 | 0.272 | 2.35 kg | 90% |
| 1,000 | 5.24 | 0.544 | 4.69 kg | **90%** |
| 5,000 | 26.2 | 2.72 | 23.5 kg | 90% |
| 10,000 | 52.4 | 5.44 | 47.0 kg | 90% |

</div>

### 3.3 Platform-Specific Notes

**WordPress** is the lightest of the three but carries the same unverified hosting penalty as Squarespace. The 85% reduction is driven almost entirely by page weight. Plugin ecosystems (Elementor, WPBakery, Yoast, WooCommerce) routinely inflate real-world WordPress pages well above the 2,252 KB median; individual site savings may exceed these estimates.

**Wix** runs on Google Cloud's renewable infrastructure, earning a moderately better GHF of 0.50. This partially offsets the datacenter segment — but because the datacenter is only 15% of total system energy, the practical difference from unverified hosting is modest. The dominant saving still comes from page weight reduction. Wix's closed platform also generates extra JavaScript and proprietary rendering overhead not fully captured in page weight alone.

**Squarespace** is the most compelling migration target. The combination of the heaviest page weight (3,323 KB) and an unverified hosting factor produces per-visit emissions nearly 10× the Anglesite baseline. A 1,000 visits/month Squarespace site avoids 4.69 kg CO₂e per year — more than any other platform at the same traffic level. Squarespace's locked platform and no published sustainability commitments make it the clearest case for migration.

---

## 4. What Drives the Savings

The 85–90% reduction comes from two compounding factors:

**1. Page weight reduction (~80% of total savings)**
Serving pre-built static HTML, CSS, and JS in place of server-rendered content reduces bytes transferred across every system segment simultaneously. Device energy (52%), network energy (14%), and embodied hardware (19%) all scale with data transfer — totaling 85% of system emissions affected by page weight alone.

**2. Green hosting verification (~5–10% of total savings)**
Moving from GHF 0.10 → 1.00 eliminates the datacenter segment (15% of total). This is real and meaningful, but secondary to page weight. Green hosting marketing that leads with hosting rather than page weight is overstating the most controllable lever.

**3. Unmodeled savings (additional)**
- PHP/MySQL compute elimination: static hosting has near-zero server compute
- CDN edge routing: Cloudflare's 300+ PoPs materially shorten average network paths
- Browser caching: repeat visitors may transfer zero bytes for cached resources

---

## 5. Aggregate Potential

### 5.1 Addressable Market

Not all sites on these platforms can migrate to static hosting. E-commerce, membership, and heavily dynamic sites require server-side capabilities. The conservative migratable fractions:

<div class="table-scroll" role="region" aria-label="Addressable Market" tabindex="0">

| Platform | Active Sites | Migratable Fraction | Migratable Sites |
|---|---|---|---|
| WordPress | ~30M | ~70% (brochure + blog) | ~21M |
| Wix | ~4M | ~75% (mostly brochure) | ~3M |
| Squarespace | ~2M | ~90% (portfolio + brochure-heavy) | ~1.8M |
| **Total** | **~36M** | | **~25.8M** |

</div>

### 5.2 Conservative Aggregate Estimate

Using a median of **300 visits/month** (reflecting the low-traffic long tail of the SMB web):

<div class="table-scroll" role="region" aria-label="Conservative Aggregate Estimate" tabindex="0">

| Platform | Migratable Sites | CO₂e saved/site/yr | **Annual Total** |
|---|---|---|---|
| WordPress | 21M | 1.07 kg | **~22,500 t** |
| Wix | 3M | 1.17 kg | **~3,500 t** |
| Squarespace | 1.8M | 1.69 kg | **~3,000 t** |
| **Combined** | **25.8M** | | **~29,000 t CO₂e/yr** |

</div>

### 5.3 Moderate Estimate (1,000 visits/month median)

<div class="table-scroll" role="region" aria-label="Moderate Estimate (1,000 visits/month median)" tabindex="0">

| Platform | Migratable Sites | CO₂e saved/site/yr | **Annual Total** |
|---|---|---|---|
| WordPress | 21M | 3.01 kg | **~63,000 t** |
| Wix | 3M | 3.25 kg | **~9,700 t** |
| Squarespace | 1.8M | 4.69 kg | **~8,400 t** |
| **Combined** | **25.8M** | | **~81,000 t CO₂e/yr** |

</div>

### 5.4 Context

The credible mid-range: **29,000 to 81,000 tonnes CO₂e per year** across all three platforms.

<div class="table-scroll" role="region" aria-label="Context" tabindex="0">

| Reference Point | Equivalent |
|---|---|
| Cars removed from road | 6,000–18,000 permanently |
| Transatlantic flights avoided | ~4,000–11,000 |
| US homes' annual electricity use | ~3,700–10,400 |
| Share of global internet emissions (~1B t/yr) | 0.003–0.008% |

</div>

These numbers are honest and appropriately scoped. They should not be overstated. If server-side compute elimination were modeled, estimates would likely double.

---

## 6. How Anglesite Delivers These Savings

The migration friction — not the technology — is why millions of migratable sites remain on dynamic platforms. Anglesite removes that barrier.

**Static output by default.** Astro-generated HTML, CSS, and JS. No runtime, no database, no PHP, no Wix rendering engine, no Squarespace template pipeline. Pages are files.

**Built-in optimization.** AVIF image generation, Brotli compression, semantic HTML, and minimal JavaScript are build-step defaults — not advanced configuration options.

**Cloudflare Workers hosting.** Static assets served from Cloudflare's GWF-verified, globally distributed edge network. Free tier covers virtually all SMB traffic levels. Every Anglesite site is automatically listed in the GWF global directory and qualifies for the verified green badge.

**Platform import.** `/anglesite:import` migrates content from WordPress, Squarespace, Wix, and 20+ other platforms. Posts, images, and redirects come with you.

**The 400 KB target is structural.** Anglesite sites don't reach 400 KB through discipline — they reach it because there's no page builder runtime, no WordPress plugin stack, no Wix JS framework to ship. The architecture makes bloat opt-in rather than opt-out.

---

## 7. Methodology Notes and Limitations

### Methodology landscape and model selection

Four established models exist for estimating website carbon emissions. We selected SWDM v4 as the primary methodology; the others are documented here for transparency.

<div class="table-scroll" role="region" aria-label="Methodology landscape and model selection" tabindex="0">

| Model | Approach | System scope | Role in this paper |
|---|---|---|---|
| **[SWDM v4](https://sustainablewebdesign.org/estimating-digital-emissions/)** ✓ | Data transfer proxy | Full: datacenter + network + device + embodied hardware | **Primary — GWF standard, peer-reviewed, most cited** |
| [OneByte](https://theshiftproject.org/en/article/lean-ict-our-new-report/) | Data transfer proxy | Narrow: datacenter + network only | Cross-validation (see below) |
| [GreenFrame](https://greenframe.io/) | Actual CPU/memory/network measurement | Partial: client + network; server optional | Not applicable — requires scripted test environment per site |
| [DIMPACT](https://dimpact.org/) | Organization-level annual inputs | Full | Not applicable — requires operational data, not per-page |

</div>

#### Cross-validation: OneByte model

As a secondary check, we ran all calculations through the OneByte model ([The Shift Project / Lean ICT](https://theshiftproject.org/en/article/lean-ict-our-new-report/)), which applies narrower system boundaries (datacenter and network only) and does not model green hosting. Because it excludes user devices and embodied hardware — which represent 71% of SWDM's total system energy — its absolute per-visit figures are roughly 75% lower. However, because those segments scale proportionally with page weight in both models, the *relative* savings are almost identical:

<div class="table-scroll" role="region" aria-label="Cross-validation: OneByte model" tabindex="0">

| Platform | SWDM v4 reduction | OneByte reduction | Difference |
|---|---|---|---|
| WordPress | 85% | 82% | 3 pp |
| Wix | 86% | 84% | 2 pp |
| Squarespace | 90% | 88% | 2 pp |

</div>

The 2–3 percentage point gap is explained by the green hosting factor: SWDM v4 credits Cloudflare's GWF-verified renewable energy, which OneByte does not model. The savings claim of 82–90% holds across both methodologies. Notably, under OneByte, Wix loses the partial credit from Google Cloud's renewable matching, converging toward the same reduction profile as the others — reinforcing that hosting choice, while meaningful, is secondary to page weight.

#### Model fidelity

**SWDM is a model, not a measurement.** Data transfer is a proxy for total resource consumption — a known simplification acknowledged by the model's authors. Real-world energy use can only be measured with instrumentation at each system boundary.

**The model overestimates by design.** SWDM v4 applies broad system boundaries, which the Green Web Foundation expects to produce conservative (high) emissions estimates. Our numbers are likely overstating baseline emissions, which means the proportional savings are understated.

#### What is not modeled

- Server-side compute (PHP, Wix SSR, Squarespace dynamic rendering) — the most significant omission
- CDN routing efficiency — shorter paths via Cloudflare PoPs
- Browser caching — repeat visitors, zero additional transfer
- Embodied carbon differences between single-tenant shared hosting and Cloudflare's massively multi-tenant edge

#### The Wix GHF caveat

Assigning Wix a GHF of 0.50 is a modeling judgment. Google Cloud purchases renewable energy to match 100% of consumption, but this is not verified through the GWF's independent process. A conservative reader could argue for 0.10 (same as unverified hosts). A generous reader could argue for 0.80 (near-verified). We use 0.50 as a reasonable midpoint. This does not materially affect the headline savings figures, since hosting is only 15% of total system energy.

#### Why other platforms are excluded

[Drupal](https://www.drupal.org/) (1,903 KB median, per [HTTP Archive 2024](https://almanac.httparchive.org/en/2024/cms#fig-19)) is lighter than WordPress but serves a developer audience outside Anglesite's target market, and its market share is declining. [Shopify](https://www.shopify.com/) runs on a Cloudflare-powered CDN and carries a meaningfully better green hosting profile than typical shared hosting — but e-commerce functionality is not replicable in a static architecture, so migration is not a viable option for the vast majority of Shopify sites. [Webflow](https://webflow.com/) generates relatively lean output and targets designers rather than SMB owners; its market share is under 0.5%. [Duda](https://www.duda.co/) is primarily an agency/reseller platform with strong performance optimization baked in, making it an outlier in the CMS dataset rather than a representative SMB deployment. GoDaddy Website Builder page weight data is not cleanly separable from self-hosted WordPress on GoDaddy infrastructure in the HTTP Archive dataset, making it unreliable as a standalone figure. None of these exclusions affect the conclusions of this paper.

#### The ⅔ / 43% distinction

The frequently cited claim that "⅔ of websites run on WordPress" refers to WordPress's share of websites using a detectable CMS (64%). Its share of *all* websites is 43%. This paper uses 43% and the 30M active site baseline for aggregate calculations — the more conservative and defensible foundation.

---

## 8. Supported Marketing Claims

### Per-Site Claims

> "Migrating from WordPress to Anglesite reduces your website's carbon footprint by 85% — avoiding 1.5 to 30 kg CO₂e per year depending on your traffic."

> "Migrating from Wix to Anglesite reduces your website's carbon footprint by 86% — avoiding 1.6 to 33 kg CO₂e per year depending on your traffic."

> "Migrating from Squarespace to Anglesite reduces your website's carbon footprint by 90% — avoiding 2.3 to 47 kg CO₂e per year depending on your traffic."

> "Squarespace sites emit nearly 10× more carbon per visit than an equivalent Anglesite site."

### Aggregate Claims

> "If every migratable small business site on WordPress, Wix, and Squarespace switched to static hosting, the web could eliminate 30,000–80,000 tonnes of CO₂e per year — equivalent to taking up to 18,000 cars off the road."

### What to Avoid

- Do not claim exact figures without citing traffic assumptions
- Do not lead with green hosting as the primary benefit — page weight is the dominant driver
- Do not cite the "⅔" figure without clarifying it refers to the CMS market, not all websites
- Do not apply the 90% Squarespace figure to WordPress migrations or vice versa

---

## 9. Sources and References

1. [**Sustainable Web Design Model v4**](https://sustainablewebdesign.org/estimating-digital-emissions/) — sustainablewebdesign.org
2. [**Green Web Foundation: Understanding SWDM v4**](https://www.thegreenwebfoundation.org/news/understanding-the-latest-sustainable-web-design-model-update/) — thegreenwebfoundation.org
3. [**CO2.js Methodology Documentation**](https://developers.thegreenwebfoundation.org/co2js/explainer/methodologies-for-calculating-website-carbon/) — developers.thegreenwebfoundation.org
4. [**Cloudflare: Green Hosting with Cloudflare Pages**](https://blog.cloudflare.com/green-hosting-with-cloudflare-pages/) — blog.cloudflare.com
5. [**HTTP Archive 2024 Web Almanac: CMS Chapter (Figure 12.19)**](https://almanac.httparchive.org/en/2024/cms#fig-19) — almanac.httparchive.org
6. [**HTTP Archive 2024 Web Almanac: Page Weight Chapter**](https://almanac.httparchive.org/en/2024/page-weight) — almanac.httparchive.org
7. [**W3Techs: WordPress Market Share**](https://w3techs.com/technologies/details/cm-wordpress) — w3techs.com
8. [**Ember: Global Electricity Review**](https://ember-energy.org/latest-insights/global-electricity-review-2024/) — ember-energy.org
9. [**Website Carbon Calculator (SWDM v4 implementation)**](https://www.websitecarbon.com/how-does-it-work/) — websitecarbon.com
10. [**The Shift Project: Lean ICT Report (OneByte model source)**](https://theshiftproject.org/en/article/lean-ict-our-new-report/) — theshiftproject.org
11. [**BuiltWith: CMS Usage Statistics**](https://trends.builtwith.com/cms) — trends.builtwith.com
12. [**Green Web Foundation: Green Web Check**](https://www.thegreenwebfoundation.org/green-web-check/) — thegreenwebfoundation.org
