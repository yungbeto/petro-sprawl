# Petro Sprawl: Prototype Spec v0.1

Owner: Roby Saavedra · Date: 2026-10-28 · Status: ready to build
Product brief: [`docs/product-brief.md`](docs/product-brief.md) (living version: https://claude.ai/artifact/ST7c3oPER2WRix9pCS2Qkn)
Research: [`docs/research/`](docs/research/)

## 1. What we're building

A personal, desktop-first, map-first terminal for understanding world events through the movement of energy. The thesis: energy flows explain a lot about why international decisions get made, alliances form, and ruptures happen.

This first prototype proves two things:

1. **The default screen works:** a full-bleed map with one summary panel, where anything on the map can be selected to see its details and evidence.
2. **The core idea works:** showing the gap between what energy infrastructure *could* carry (capacity) and what it *actually* carries (flow), with the *status* of each asset backed by dated, sourced evidence.

Scope is one theater: the oil and gas corridor connecting **Europe, Russia, the Caspian, North Africa and the Middle East**, plus the world's seven major oil chokepoints.

Basins and GEM pipelines are imported worldwide (`IMPORT_BOUNDS` in `src/lib/config.ts`, decided 2026-10-28) so the map holds context everywhere. The theater is still where the camera opens and where the research goes: curated corridor pipelines, measured flows (ENTSOG), storage (AGSI+) and LNG send-out (ALSI) cover it only, so pipelines elsewhere carry GEM's dataset status alone.

## 2. Principles (apply to every decision)

- **Map first.** Every item lands on the map before it becomes text. The map is an antidote to abstraction: events are real happenings in real places.
- **Capacity, status and flow are three separate things.** Never collapse them into one badge.
- **Show evidence, not opinions.** Status is a dated, sourced claim. The interface shows the claim, its source and its date. Interpretation stays with the user.
- **Claims age symmetrically.** Positive and negative claims lose authority at the same rate. An "operating" claim from April is exactly as stale as an "offline" claim from April.
- **Data age is always visible.** Every number shows when it was fetched.
- **Never invent data.** If a value isn't sourced, it is `unknown`. Unknown is an honest, acceptable state.
- **Me first.** One user, no accounts, no onboarding. Keep personal lists (companies) as swappable data files so the tool can open up later.

## 3. Scope

**In v0.1**

- Default screen: map plus summary panel, with drill-down to detail views
- Layers: basin outlines, pipelines, chokepoints, gas storage by country, country borders and labels
- Scheduled data jobs that fetch, normalize and store data as static JSON, with freshness metadata
- Evidence model for pipeline status, with a curated set of corridor pipelines researched and cited
- Flow-versus-capacity for (a) chokepoints via tanker transit counts and (b) EU gas entry points via ENTSOG physical flows
- Light and dark themes via design tokens, following the system setting

**Out of v0.1 (later)**

- News event layer and story placement (M9 reads the news only to keep disruptions current, placed on assets; a layer of stories stays later)
- Company layer (the follow list is included as data but not displayed)
- Interpretation or "nudging" features
- Mobile layout
- Historical time-scrubbing (keep only the history needed for baselines)
- Accounts, sharing, alerts

## 4. Default screen

### Layout (desktop, 1280px and wider)

```
+------+----------------------+--------------------------------------+
| (o) Petro Sprawl            | [Search                         ] ≡  |
+------+----------------------+--------------------------------------+
| Home | Panel (360px)        | (filter chips)                       |
|      |                      |                Map                   |
|      | Summary / Detail     |                                      |
|      |                      |                                      |
| Help | Updated 3h ago       | [Layers]          scale · attribution|
+------+----------------------+--------------------------------------+
```

- A header row holds the name, the search bar (lined up with the map's left edge; it only opens search), and the app menu. Below it, a narrow rail on the left holds the app's views, with Help (opens About) at the bottom (moved from the header 2026-11-01, in place of the settings button); the panel and the map sit beside it as two rounded, bordered cards. Every visit opens on the summary (the home view). Minimizing the panel gives its space to the map; a tab on the map's left edge, the rail's Home button or `[` brings it back, and selecting anything reopens it on that detail. The search never moves (decided 2026-10-30, from a Figma layout, replacing the 2026-10-28 floating search). The rail holds Home and the five surfaces below.
- **Phones** (decided 2026-10-31, after Google Maps, Apple Maps, Uber and Lyft): below 720px wide (`MOBILE` in config) the map fills the screen. The search bar is a floating pill with the menu button beside it, and the filter chips scroll in a row under it. The panel is a bottom sheet resting on a tab bar. The sheet has four heights: hidden (the handle alone, so the map has the screen; added 2026-11-02), peek (the handle and the top of the page: on Home, the latest disruption's name), half and full (up to just under the search pill). Letting go below peek hides it, a flick down from half stops at peek, and a tap on the handle brings a hidden sheet back to peek. Drag the handle or the page's top bar to move it, tap the handle to step up, and a flick carries it on. Below full the page doesn't scroll, so a drag anywhere on it moves the sheet and a tap still opens what's under it. At full the page scrolls, and pulling down from its top lowers the sheet. Opening an item, a surface or a filter lifts it from hidden or peek to half. The rail becomes a tab bar of the six surfaces, each an icon over its name; Help stays in the menu. The camera's padding is the search pill and chips above and the sheet and tab bar below, so whatever the map frames sits in the part left showing. The open item stays framed in that part as the sheet rises and falls: each new height frames it again, until the map is moved by hand, after which a new height only shifts the centre into the part showing. At full, where little map shows, the camera holds still (decided 2026-11-02). The layers button and the credits ride just above the sheet and hide when it's full; the scale bar and key hints are left out. Search and the menu take the whole screen. Tablets and landscape phones keep the desktop layout.
- **Explanations** (decided 2026-10-30): how a figure is made and what it leaves out sits behind an ⓘ beside the title it explains (`src/panel/Info.tsx`, a native popover that Escape or a tap outside closes). What a reader needs every time, such as the period a figure covers, stays on the page.
- **Views** (decided 2026-10-30): a rail view is a mode, `view=<id>` in the URL. It fills the panel with a list, sets what stays bright on the map (as a filter does) and frames its assets on opening. It stays lit while you open things from it, so Back from an item returns to the view's list, and pressing it again does the same; Home leaves it. The panel shows, in order: the selection, the filter's matches, the view's list, the summary. Views are defined in `src/lib/views.ts`.
  - **Chokepoints:** every strait, furthest from its five-year average first: the share, a 90-day transit line against the five-year average, transits a day, and tanker cargo as a share of its own five-year average. Straits without transit data follow, by name, with EIA's reference volume. The map keeps the chokepoints and the oil terminals whose cargo passes one.
- **Surfaces** (decided 2026-10-30, revised 2026-11-01): the rail follows the kinds search groups by. Basins became a surface on 2026-11-01, once they had volumes to rank by. Places split, because storage countries and US places answer different questions. Gas storage and Fuel origins went behind flags (`FEATURES.gasStorage`, `FEATURES.fuelOrigins`) on 2026-11-01 until they reached past the EU and the US; gas storage came back on 2026-11-01 with M10's sources, and Fuel origins came back the same day as Oil origins, country-first. Off, a surface leaves the rail, search (its views, its Countries or US places scope and results) and Home's figures, a link to it or to a country or region opens Home, and its layer stays off. Their scheduled fetches keep running.
  1. **Home:** the summary across every surface. A hero leads, laid out like the "what's happening" lists on Twitter, Bluesky and Reddit (decided 2026-10-30): "What's happening" with the date, and what the site is in one line. Then "Latest updates": a row of cards, one per disruption in effect, up to `HOME_HERO.cards` (5), newest report first (decided 2026-10-31). Each card has a newspaper icon and the report's age ("3 days ago"), the asset's name (opening it), the newest source's headline (or the summary's first sentence when it has none), and a byline of the asset's kind, the cause and that source's publisher. The row scrolls sideways and snaps a card at a time; each card is 85% of the row's width so the next one peeks in. Previous and next buttons show on screens with a mouse, and the arrow keys step through the row when it has focus. Then "Also in effect", with how many in all and on what, and the rest with no end date (three before "Show all", each opening its asset and naming its kind and start). The cards and the list are ordered by each disruption's newest report (`lastReported`, the latest `publishedAt` among its sources), not by when it started (decided 2026-10-31, M8): a new report on a months-old disruption brings it back to the top, so a card's "3 days ago" is the date of that report (`dateAgo`; the date once it's older than two weeks). A row whose newest report is older than `STALE_AFTER_DAYS` says "no report since <date>", the same aging claims get. Then "In the news" (added 2026-11-03): the newest headlines the news scan matched to a mapped asset, up to `NEWS.headlinesShown` (6), laid out like a news site's latest list (decided 2026-11-03): the publisher and age above, the headline below (the newest one larger) linking to the article, then the assets it names as small chips, each opening that asset. A publisher given as a web address shows as its site name. They come as the feeds list them and are labelled as not reviewed. Each headline has a small map to its right (added 2026-11-05): the places it names, up to three, drawn from our own geometry over the country outlines in the map's colors (a strait's ring in its flow band, a route or terminal in its status), never the article's photo, which isn't ours to reuse. Clicking the map moves the main map to the same square and opens nothing: the selection, the page and the layers stay as they are, so it's a glance at where the story is, not a visit (decided 2026-11-05). On phones a sheet at full comes down to half to show the map, and raising it to full again on the same page returns the list to that headline. The publisher's icon sits before its name, fetched once per site by the news scan and served from this site, so no reader's browser calls a publisher. Then "Measured changes" (M8): what the meters and ship counts show moving over the latest week of data, each opening its asset. "Where is my fuel from?" lives on the Fuel origins surface only. Four figures follow, two by two (pipelines, terminals, chokepoints, and gas storage (how many countries hold less gas than a year ago), or basins while storage is off: how many provinces and the one with the most oil remaining as of 2000), each opening its surface, then what changed since last visit. Each surface's own table has moved to that surface.

  **Every surface's layout (decided 2026-11-03).** The same title as Home's, and under it a one-line summary in the muted text color, worked out from the data (chokepoints below baseline and the furthest from normal; countries holding less gas than a year ago; provinces' oil remaining as of 2000 and the five largest's share; the partners that are the largest supplier to the most importers; for pipelines and terminals, how many and how many researched). A switch that changes the summary, such as Terminals' LNG or oil, sits at the end of the title row. Lists of single assets (chokepoints, gas storage, basins, oil origins) are cards: an outline drawn as a shadow, the figure at the top right with its unit under it, then one line of facts with the values in the text color. Gas storage and basin cards (revised 2026-11-04) put the name, in the muted color, over the figure with its unit beside it; then a bar (storage's fill with last year's tick, a basin's oil) or a rule; then the facts, and the notes (period, source, countries) in smaller, fainter type. Monospace is for dates and codes, not figures. Grouped lists (pipelines, terminals) give every "group by" option a one-line note, and an open group's items sit indented under its label.
  2. **Chokepoints** (built): straits by flow against baseline.
  3. **Pipelines** (built): every mapped pipeline, with the status split overall, grouped by region (the World Bank region of the start country, from Natural Earth), status, commodity or owner (the parent with the largest share, as GEM traces it; the top 30, then other owners). Groups show a count and a status bar; opening one lists its pipelines, researched ones first, brings them out on the map and frames them. Operator isn't a grouping: only researched lines carry one.
  4. **Terminals** (built): LNG or oil terminals, with a switch between them, each with its status split. LNG terminals (all GEM tracks) group by facility (export or import), region or status, with measured or cited terminals first and then the largest by capacity in operation. Oil terminals (the curated set) group by route (the straits a tanker leaving has to pass, open sea last), region or status. The switch keeps its kind bright on the map; an open group narrows that to the group and frames it. Chips: offline or idle, unverified claims, metered flow (gas and oil would repeat the switch).
  5. **Basins** (built 2026-11-01, `view=basins`): every mapped USGS province, the most oil remaining in discovered fields (as assessed in 2000) first, then those with no oil figure by name. Each row gives that figure in billion barrels, the gas remaining and the countries. A bar under the figure splits the basin's oil into produced, remaining and undiscovered, as assessed in 2000 (added 2026-11-04), with a key once above the list and each part's figure on hover; a basin missing any of the three gets a rule instead. USGS gives one assessment, so there is no change over time to draw. The map shows only the basin outlines, drawn stronger with a faint fill and named from zoom 3 (`BASIN_FOCUS`). Frames the world. No chips: basins are areas, not assets.
  6. **Gas storage** (revised 2026-11-01, M10): every country with a storage series, one source each (AGSI+, then EIA for the US and Statistics Canada for Canada, then JODI), those holding the least gas against a year earlier first. Each row gives the figure (fill for AGSI+ countries, with the bar and last year's tick; gas in storage for the rest), the change against the same day, week or month last year in percent, the change since the period before, and how often the figure updates with its date. Countries that hold large storage without a regular series (China, Russia, Iran) are listed as not covered. The map shows only the storage layer, framed from Canada and Chile to Japan and New Zealand (`STORAGE_BOUNDS`). No chips: storage is a layer of countries, not assets.
  7. **Oil origins** (revised 2026-11-01, M10, `view=origins`, behind `FEATURES.fuelOrigins`): every country with crude import data, the largest importer by value first (Comtrade's figure; those it has none for go last, by name), each with its three largest partners, the source and the period. Then the United States by fuel region (M6, M7): a button that opens search on US places (ZIP code, city or state), a fuel switch (gasoline, diesel and heating oil, jet fuel, crude), and the five US regions with their three largest sources for that fuel. The map shows the countries with import data in one neutral fill, and the chokepoints and oil terminals on cited routes from their partners; it frames the world. A country opens its page with "Where its crude comes from" first, and the map draws an arc from each named partner, keeps that country's routes bright and frames the country with its partners. A region opens on the chosen fuel with the region map of M6: only the five regions as outlines (Census 1:20m, `import:us-regions`), its own drawn stronger, with its origin arcs, framed on its contiguous states and the arcs. No chips.
  8. Settings, at the bottom.

  Each surface owns its list, what it frames, its filter chips (which count and match within the surface only), and what the map draws (decided 2026-11-01): only its own layers (`VIEW_LAYERS`), plus the layer of whatever is open, so a chokepoint opened from a pipeline still shows. An open basin also brings the pipelines that cross it (`basinPipelineFocus`, added 2026-11-01). On Basins, pipelines show only with a basin open, and only that basin's; the basin stays in focus while you open its pipelines, until you go back to the list (a pipeline opened there from a link, with no basin, shows alone). On Home the rest fade. Pipelines draws pipelines; Terminals LNG and oil terminals; Chokepoints the straits and the oil terminals whose cargo passes them (those without a strait fade); Basins the outlines; Gas storage the fill; Oil origins the importing countries, chokepoints and oil terminals, and an open region only the regions. The layers button belongs to Home, where the layer list decides. Within a surface, what stays bright still follows its chips and open group. Search's groups follow the rail: Places becomes Countries and US places. Disruptions attach to assets, so they show in each surface and on Home rather than as a surface of their own. A table on Home moves to its surface once that surface is built. Hold further surfaces (European gas flows, evidence) until one of these proves thin.
- A compact Layers button sits at the map's bottom left, on Home only (a surface draws its own layers); the layer list opens above it and closes on `L`, Esc or a click elsewhere. Layers default to on, except gas storage (see section 5). The top edge is left to the filter chips (decided 2026-10-28, after Google Maps).
- Initial camera frames the theater (roughly lon -15 to 65, lat 10 to 72).

### Panel states

1. **Summary (default on open)**
   - A dashboard of four tiles leads the panel, one number each with a small picture: chokepoints below baseline (a ring per chokepoint, the worst named), pipelines offline or idle (a status bar), storage countries below last year (a tick per country around zero, with the median change in percent), and changes since last visit. Each tile opens what it counts: its filter, the storage layer, or the changes list (decided 2026-10-28).
   - "What changed since last visit" list: status changes, flow swings, storage moves. Each row links to the asset on the map. Last visit timestamp lives in `localStorage` (wrapped in try/catch; render fine without it). Switched off behind `FEATURES.visitChanges` (decided 2026-10-31): unsure about keeping a record of each visit, even one that never leaves the browser. Off, nothing is stored, a stored snapshot is removed, and Home shows neither the count nor the list. The code and its tests stay for turning it back on.
   - Data age in the panel footer ("Updated 3 h ago"), which opens the app menu at the full freshness table.
   - As built (M5): storage is counted by country ("16 of 20 countries below the same date last year") rather than as one EU fill, because a fair EU figure needs each country's working gas volume. Loads less than 30 minutes apart count as one visit, so a reload doesn't swallow the changes. Flow swings are listed at 15 points of capacity or more, storage moves at 2 points or more (`CHANGES` in `src/lib/config.ts`). A load where a dataset failed isn't saved as the next visit's baseline.
2. **Pipeline detail:** name, commodity, route (from → transit → to), operator and owners, capacity, age (year in service) and history, length and diameter, current status with its evidence (source type, statement, link, date), measured flow where available (sparkline, last 90 days, flow as share of capacity), disruption history. Owners and parents link to each company's home page where GEM's ownership tracker gives one, and the list ends with "Ownership per Global Energy Monitor", linking GEM's page for the line, whose ownership section cites its sources (decided 2026-11-01). A company with no home page in the tracker, or a name two companies share without the row's ID to tell them apart, stays plain text.
3. **Chokepoint detail:** EIA reference volume (mb/d, 2024), daily tanker transits with the 7-day average against two baselines: the trailing 365-day average and the five-year average before that year. Flow index for each, 90-day sparkline with both baselines drawn, and sourced disruptions. The map colors by the five-year index, because a trailing year absorbs a long disruption within twelve months (decided 2026-10-28, after Hormuz transits fell from about 43 a day to about 1 in March 2026).
4. **Basin detail:** name, countries it spans, oil and gas volumes as USGS assessed them in 2000 (produced, remaining in discovered fields, mean undiscovered; decided 2026-10-31), pipelines and chokepoints inside or touching it. The volumes are labelled with their year and an ⓘ says they predate everything produced or found since, so remaining is never read as today's reserves. Provinces with no volumes (the United States, left out of the 2000 assessment, and others not assessed) say so.
5. **Storage detail (country):** the figure and its date, the change since the period before, the same day, week or month last year, the last 12 months as a chart, the US regions or Canadian provinces where the source has them, and the source with the attribution it asks for. A country listed as not covered says why.
6. **Detail layout, all kinds** (decided 2026-10-28): a header with the kind icon, the kind and the name; then what the asset is about, largest (a pipeline's status and its evidence, a chokepoint's or a country's headline figure); then a strip of two or three key numbers; then charts, disruptions and reports; then "In the news" for chokepoints, pipelines and terminals (added 2026-11-04): up to `NEWS.headlinesPerAsset` (5) headlines naming the asset, laid out as Home's list (without the larger lead), each with chips for the other places it names, labelled as not reviewed and left out when none name it; then secondary facts under "Details"; sources last. Related assets (a basin's pipelines and chokepoints) are rows with icon and status, counted in the heading, corridor pipelines first, the first six showing and the rest behind "Show all" (`DETAIL.relatedLimit` in `src/lib/config.ts`).
7. **Reports** (decided 2026-10-30): every dated claim behind a status is an item of its own under "Reports", newest first: the status it supports, the kind of source, who it credits and the date, the statement as plain text, and "Read on <site>" linking out (`reportParts` splits the closing credit from the statement). The status card names the current one in a line ("Press report from Bloomberg, via Energy Connects, 2026-09-04"). Datasets join the list when a report sits beside them; meters show with their charts.

### Interactions

- **Hover:** highlight the feature and show a minimal tooltip (name plus one key figure).
- **Click:** select it, fly the camera to fit, open its detail in the panel.
- **Back and close** (decided 2026-10-30, replacing the search bar's title and × from 2026-10-28, which suited a Google Maps layout but not one with a rail): an item or a filter list in the panel has its own top bar. Close (×, "Close, back to Home" or the view's name) returns to the page of the surface chosen in the rail: the summary, or the view's list. Between them the bar names what kind of thing is open ("LNG export terminal", "Gas pipeline · corridor", "Map filter"), and the detail below leads with the name (decided 2026-10-30). A back arrow ("Back to <name>" as its label and tooltip) appears at the bar's left when the item was opened from another item or list in the same surface, and steps back one; Esc and the browser's Back do the same. A shared link has nothing to go back to, so it shows Close only. Each page opens at its top. The camera goes back too (decided 2026-11-02): a step back returns the map to the camera that step had, and Close to the camera from before the first of the open items was opened, so a basin opened from the world view, then one of its pipelines, closes back to the world view, and one opened after zooming into Europe closes back to Europe. An item opened from a link has no camera before it, so Close frames the surface (Home: the theater). Selection and camera are in the URL (shareable, reloadable).
- **Search:** a dialog over the app, opened from the header's search bar, `/` or ⌘K (decided 2026-10-30, once there were seven kinds to search). One box searches chokepoints, pipelines, oil and LNG terminals, countries, basins and US places (regions, states, cities, ZIP codes). Results come in groups by kind, ordered by each group's best match, a few of each (`SEARCH` in config); a scope row (all, chokepoints, pipelines, terminals, countries, US places, basins, following the rail's surfaces) narrows to one and shows more, and lists that scope with nothing typed. An empty box lists the views. Arrow keys move, Enter opens, and Esc (from anywhere while it's open) or its close button closes it; focus returns to the bar.
- **App menu:** a menu button at the left of the search bar opens a full screen page over everything, laid out like a product page (decided 2026-11-01, replacing the 2026-10-28 drawer after Google Maps' main menu). A hero with the turning globe, the tagline ("The sprawling empire of the petro-state", also on every social card), what the app is, live counts of what the map holds and a button back to the map. Under it, tabs that stick under the bar while the page scrolls: About (why, and the three principles), Data (freshness for each dataset, and every dataset's source and license as its job recorded them) and Settings (theme and keyboard shortcuts). A footer with the contact address for corrections and takedown requests, the data's age (opens Data) and who made it (`SITE` in config). The rail's Help opens About and the panel footer's data age opens Data. Esc or the close button closes it; phones get the same page.
- **Quick filters:** a row of chips over the map: offline or idle, below baseline, unverified claims, metered flow, gas, oil, each with its match count. One at a time; matches stay at full strength on the map, the rest fade, and the panel lists the matches in place of the summary. The filter is in the URL (`f=`), and Back or Esc clears it (decided 2026-10-28, after Google Maps' category chips).
- **Keyboard:** `/` or ⌘K opens search, `Esc` goes back, `L` toggles the layer control, `[` minimizes or reopens the panel.

## 5. Map layers

| Layer | Geometry | Encoding | Source |
| --- | --- | --- | --- |
| Basins | Polygons | Very quiet outline, faint fill on hover; label at higher zoom | USGS World Petroleum Assessment provinces (simplified) |
| Pipelines | Lines | Width by capacity; style by status (solid = operating, dashed = reduced, dotted or faded = offline/idle, hairline = planned); measured flow shown as a brighter inner line sized to flow share | GEM inventory + curated evidence + ENTSOG flows |
| Chokepoints | Points | Ring sized by EIA reference volume; ring segment or color by flow index (below, near, above baseline) | EIA baselines + IMF PortWatch |
| LNG terminals | Points | Dot area by capacity in operation (planned capacity when nothing runs yet); color by status, as pipelines; import terminals have a hollow centre (added 2026-10-28) | GEM LNG terminals tracker |
| Oil terminals | Points | Diamond of one size, colored by the latest cited claim's status; unknown when nothing could be sourced (added 2026-10-29) | Curated `data/curated/oil-terminals.json`; locations from IMF PortWatch's ports database or the end of a GEM pipeline |
| Gas storage | Countries with a storage series | Gas held against a year earlier on a diverging scale (magenta for less, blue for more, out to `STORAGE_MAP.vsLastYearPctRange`), the countries not covered faint; only when the layer is on | GIE AGSI+, EIA, Statistics Canada, JODI-Gas; outlines from Natural Earth 1:50m, worldwide |
| Countries | Borders, labels | Minimal | Basemap |
| Day/night (nice to have) | Terminator | Subtle shade | Computed client-side |

Rules:

- Use real pipeline route geometry where the source provides it. Where only endpoints exist, draw a great-circle line and mark the feature `geometryApprox: true`; render it visibly differently (for example, thinner and lighter). Routes the source itself flags as low accuracy (GEM `RouteAccuracy: low`) are also `geometryApprox` (decided 2026-10-28).
- Flow index bands: below baseline (index < 0.85), near (0.85 to 1.15), above (> 1.15). Keep thresholds in one config file.
- Color is reserved for meaning (status, flow, data age). The basemap is neutral and quiet.
- Flow and status use separate hue families, so a chokepoint below baseline never reads as an offline pipeline. Operating pipelines are drawn faded so chokepoints and status problems stand out; chokepoints sit on a halo above the pipelines. A stop (offline or idle) that rests only on a dataset's listing is drawn faded too (`LISTED_STOP_ALPHA`, 2026-11-07), so the stops a meter or a dated report backs read first; the offline list splits them the same way.

## 6. Data model

Everything is static JSON produced by the data jobs. TypeScript types live in `src/types` and are shared by jobs and app.

```ts
type Commodity = 'gas' | 'oil' | 'products' | 'ngl';

type AssetStatus =
  | 'operating' | 'reduced' | 'offline' | 'idle'
  | 'planned' | 'under_construction' | 'cancelled' | 'unknown';

interface Evidence {
  status: AssetStatus;
  sourceType: 'operator' | 'regulator' | 'government' | 'press' | 'dataset' | 'measured';
  statement?: string;        // short quote or paraphrase
  url?: string;
  observedAt: string;        // ISO date the claim refers to
  recordedAt: string;        // ISO date we recorded it
}

interface Pipeline {
  id: string;                // stable slug
  name: string;
  aliases: string[];         // used for dedup and search
  system?: string;           // the system this is one section of (GEM's project name); sections list each other
  commodity: Commodity;
  fromCountry: string;       // ISO 3166-1 alpha-2
  toCountry: string;
  transitCountries: string[];
  operator?: string;
  owners?: Company[];        // { name, sharePct?, url? }: url is the home page from GEM's ownership tracker
  ownersSource?: PageRef;    // when a curated record cites the owners (replaces GEM's, drops parents)
  parents?: Company[];  // GEM's ultimate parents, kept only when they differ from the owners
  capacity?: { value: number; unit: 'bcm/yr' | 'mb/d' };
  history?: {                // GEM: start years per section (targets when expected), proposal, construction, stop
    startYears: number[]; expected: boolean;
    proposalYear?: number; constructionYear?: number; stopYear?: number;
  };
  lengthKm?: { value: number; estimated: boolean };  // GEM's known length, or its estimate from the route
  diameter?: string;         // as GEM gives it: "30, 42 in"
  endpoints?: { start?: string; end?: string };      // GEM's named start and end places
  geometry: GeoJSON.LineString | GeoJSON.MultiLineString;
  geometryApprox: boolean;
  evidence: Evidence[];      // newest first; current status = evidence[0]
  flowSeriesId?: string;     // links to an Observation series (e.g. ENTSOG)
  sources: string[];         // dataset ids this record came from
}

interface Chokepoint {
  id: string;                // 'hormuz' | 'malacca' | 'suez' | 'babelm' | 'danish' | 'turkish' | 'panama'
  name: string;
  point: [number, number];   // [lon, lat]
  eiaReferenceMbd: number;   // EIA 2024
  transitSeriesId: string;
}

interface ObservationSeries {
  id: string;
  metric: 'tanker_transits' | 'gas_flow_kwh_d' | 'storage_fill_pct' | 'storage_gas_volume';
  unit: string;
  points: { date: string; value: number }[];  // daily, trimmed to ~400 days
  capacity?: number;         // technical capacity in the same unit, if known
  fiveYear?: { mean: number; from: string; to: string; count: number };  // computed by the job from full history
}

interface SourceRef {
  publisher: string;
  title: string;
  url: string;
  publishedAt: string;       // ISO date
}

interface Disruption {
  id: string;
  assetKind: 'pipeline' | 'chokepoint';
  assetId: string;
  startedAt: string;         // ISO date, or month when sources give no day
  endedAt?: string;
  cause: 'sabotage' | 'sanction' | 'maintenance' | 'commercial' | 'conflict' | 'accident' | 'other';
  summary: string;           // our words; contested claims attributed to who made them
  sources: SourceRef[];      // at least one
  recordedAt: string;
}

// Added 2026-10-28. GEM lists LNG terminals one row per unit (train or regas unit); the import
// groups units by GEM project and facility type. Cancelled and shelved units are left out.
interface LngTerminal {
  id: string;                // gem-<project id>-<export|import>
  name: string;
  aliases: string[];
  facility: 'export' | 'import';
  country: string;           // ISO code; empty when GEM gives none
  point: [number, number];   // first unit with the terminal's status
  pointApprox: boolean;      // GEM Accuracy is not "exact"
  floating: boolean;
  offshore: boolean;
  operator?: string;
  owners?: { name: string; sharePct?: number }[];
  capacityMtpa: { operating: number; planned: number };  // sum of units with a GEM capacity
  units: { name?: string; status: AssetStatus; capacityMtpa?: number; startYear?: number }[];
  evidence: Evidence[];      // GEM's claim (the most live unit's status), after any cited claims from data/curated/lng-evidence.json
}

interface DatasetMeta {
  id: string;
  fetchedAt: string;         // last successful run
  recordCount: number;
  sourceUrl: string;
  sourceVersion?: string;    // release date or file hash for manual imports
  license: string;
  dataThrough?: string;      // latest observation date, for time series
  lastAttempt?: { at: string; ok: boolean; error?: string };
}
```

**Status display rule (symmetric aging):** current status is `evidence[0]`. If its `observedAt` is older than `STALE_AFTER_DAYS` (default 30, in config), show the status with an "unverified since <date>" marker, the same way for every status value. Never silently swap the status for a different value.

**Measured beats claimed:** where an observation series exists (ENTSOG flow), derive a `measured` evidence entry from the latest data and show it first, alongside the most recent sourced claim. The 7-day mean decides it: no flow (at most 0.5% of firm technical capacity) is `idle`, since a meter shows gas isn't moving but not why; anything else is `operating`. The app derives this when it loads data, so a new day of flows needs no rebuild.

**Cited claims beat dataset claims:** below measured flow, dated claims with a source (operator, regulator, government, press) rank above dataset claims (GEM), newest first within each. A dataset's date is when it last touched the row, not when anyone observed the pipeline (decided 2026-10-28, when GEM's 2023 "mothballed" row outranked the cited offline status of Nord Stream 1).

**Oil terminals (added 2026-10-29):** a curated list of strategic crude terminals, `OilTerminal` in `src/types`. Each links the pipelines that end there and the chokepoints its tankers pass on the way to open sea. There's no capacity field: no comparable source covers them, so a cited average over a stated period (`throughput`) shows instead, as context. Disruptions can name a terminal (`assetKind: 'terminal'`); a pipeline's page also lists the disruptions at the terminals it ends at. The weekly claims refresh covers terminals too, including a search for a first claim where there is none.

## 7. Data sources and jobs

### Sources

| Dataset | Gives | Access | Cadence | License / terms |
| --- | --- | --- | --- | --- |
| [Global Energy Monitor](https://globalenergymonitor.org/) Oil and Gas Infrastructure trackers | Pipeline inventory, routes, capacity, owners | Free download after registration; manual import | Quarterly, by hand | CC-BY 4.0, attribution required |
| GEM Global Energy Ownership Tracker | Company home pages for pipeline owners and parents, by GEM entity ID and name | Free download after registration; manual import (`npm run import:gem-companies`, Python standard library, since it's a spreadsheet) | With each GEM pipeline import | CC-BY 4.0, attribution required |
| GEM Global Gas Infrastructure Tracker, LNG terminals | Export and import terminals by unit: status, capacity (mtpa), owners, location | Free download after registration; manual import (`npm run import:lng`) | Quarterly, by hand | CC-BY 4.0, attribution required |
| Curated evidence file (`data/curated/pipelines-evidence.json`) | Status claims for corridor pipelines | Hand-researched, every claim cited | As events happen | Ours |
| [ENTSOG Transparency Platform](https://transparency.entsog.eu/) | Physical gas flows and technical capacity at EU entry points | Public REST API, no key ([docs](https://transparency.entsog.eu/pdf/TP_REG715_Documentation_TP_API_v1.3.pdf)) | Daily | Check terms; attribute |
| [GIE AGSI+](https://agsi.gie.eu/) | EU gas storage fill by country | REST API, free key via account ([docs](https://www.gie.eu/transparency-platform/GIE_API_documentation_v013.pdf)) | Daily | Check terms; attribute |
| [EIA weekly natural gas storage report](https://ir.eia.gov/ngs/ngs.html) | Working gas in underground storage, Lower 48 and five regions (Bcf) | API v2 `natural-gas/stor/wkly`, EIA key (`npm run fetch:storage`) | Weekly, Thursdays | Public domain |
| [Statistics Canada table 25-10-0086-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=2510008601) | Closing inventory in storage, Canada and provinces | Web data service, no key | Monthly, about two months behind | Statistics Canada Open Licence: "Adapted from Statistics Canada…" notice |
| [JODI-Gas world database](https://www.jodidata.org/gas/database/data-downloads.aspx) | Closing stocks by country (million m³), with JODI's assessment | Free CSV (zip), no key | Monthly, about two months behind | JODI terms of use; cited as the user guide asks; permission asked 2026-11-01 |
| [GIE ALSI](https://alsi.gie.eu/) | Daily send-out and declared send-out capacity by EU LNG import terminal | REST API, same key as AGSI+ (`npm run fetch:alsi`); facilities mapped to GEM terminals in `ALSI.terminals` | Daily | Check terms; attribute |
| [IMF PortWatch](https://portwatch.imf.org/) | Daily vessel transits at chokepoints, by vessel type | ArcGIS FeatureServer, no key: `services9.arcgis.com/weJ1QsnbMYJlCHdG/arcgis/rest/services/Daily_Chokepoints_Data/FeatureServer/0/query` (use `n_tanker`, and `capacity_tanker` for estimated tanker cargo in metric tons) | Daily (job runs every 6h) | Check terms; attribute |
| [IMF PortWatch](https://portwatch.imf.org/) | Daily tanker port calls at ports where a mapped pipeline ends (`PORT_CALLS` in config) | ArcGIS FeatureServer, no key: `Daily_Ports_Data/FeatureServer/0/query` (use `portcalls_tanker`, and `export_tanker` for estimated exports in metric tons). Covers few oil terminals; see TODO-research | Daily (same job) | Check terms; attribute |
| EIA World Oil Transit Chokepoints | Reference oil volumes per chokepoint (2024) | Static values, committed in code | Static | Public domain |
| [USGS World Petroleum Assessment provinces](https://sciencebase.gov/catalog/item/60ad2fd7d34e4043c850edb3) | Basin outlines | Shapefile (14 MB); simplify once with mapshaper, commit result | Static | Public domain |
| Basemap: [OpenFreeMap](https://openfreemap.org/) or [Protomaps](https://protomaps.com/) | Vector tiles | No key | Static | OSM attribution |

The map itself credits only the basemap, as OSM requires. Every data source, with its terms, is credited on the Data tab of the app menu (moved there 2026-10-29; a tab since 2026-11-01).

EIA reference values (mb/d, 2024, the latest full year in EIA's table, read 2026-10-28): Hormuz 20.7, Malacca 22.5, Suez Canal and SUMED 4.8, Bab el-Mandeb 4.1, Danish Straits 4.9, Turkish Straits 3.6, Panama Canal 2.0 (fiscal year). Suez and Bab el-Mandeb are depressed in 2024 by Red Sea rerouting. Values live in `src/lib/config.ts`.

Note on units: PortWatch counts vessels, EIA measures barrels. Do not compare them directly. Port calls are shown on the pipeline pages as context only, never as status evidence: a tanker at Fujairah or Ceyhan may be loading oil that didn't come down the pipeline. The chokepoint flow index compares tanker transits with their own trailing baseline; the EIA figure is shown as context for scale.

PortWatch's tonnage fields (added 2026-10-29) are estimates, not measurements: each vessel's payload is judged from its draft and multiplied by its deadweight tonnage. They count any liquid cargo a tanker carries (crude, products, chemicals), so they are never converted to barrels. Chokepoint pages show estimated tanker cargo beside the transit count, and port sections show estimated exports beside the calls. The map and the summary still use transit counts. PortWatch asks to be cited as "Sources: UN Global Platform; IMF PortWatch".

### Pipelines to curate for the corridor (v0.1)

Research and cite current status for each. Use `unknown` when a reliable, dated source can't be found.

- **Russia to Europe and Turkey (gas):** Nord Stream 1, Nord Stream 2, Yamal–Europe, Brotherhood/Soyuz (Ukraine transit), Urengoy–Pomary–Uzhhorod (Progress), TurkStream, Blue Stream
- **Southern Gas Corridor:** South Caucasus Pipeline, TANAP, TAP
- **North Africa to Europe (gas):** Transmed, Greenstream, Medgaz, Maghreb–Europe
- **Norway to Europe (gas):** Langeled, Europipe I and II, Franpipe, Zeepipe; Baltic Pipe
- **Eastern Mediterranean (gas):** Arab Gas Pipeline, Arish–Ashkelon
- **Oil:** Druzhba (north and south branches), CPC, BTC, Kirkuk–Ceyhan, East–West (Petroline), Habshan–Fujairah, SUMED, Baltic Pipeline System 1 and 2

Dedup GEM rows against curated rows by name similarity plus endpoint proximity; when they match, the curated record wins and the GEM row's name goes into `aliases`. Log every merge in a report file so it can be reviewed.

As built (M4): each curated record lists its GEM rows by id, checked by hand, and may set `exclude` or turn off automatic matching for systems whose segments share a name (Druzhba). Automatic matches need name similarity of at least 0.6 (Dice on name words, numbers must agree, so "Nord Stream" never matches "Nord Stream 2") and every country of the GEM row on the curated route, which stands in for endpoint proximity. Matches that fail only the country check are logged as near misses. The report is `data/reports/dedup.json`. Merged rows become one record: combined geometry, curated name, route and evidence, GEM operator and owners, and GEM capacity unless the curated record cites its own (TurkStream's two strings). History merges every section's start years, the earliest proposal and construction years, and a stop year only once every section has stopped; length, diameter and end points are kept only for single-row records, since summing parallel strings would mislead. A curated record may cite its own owners (CPC), which replace GEM's owners and parent chain. A curated record may cover one section of a system whose sections differ in state (the Arab Gas Pipeline): it names the `system`, and each pipeline page lists the system's other sections.

### ENTSOG entry points to map first

Identify the right point IDs in ENTSOG and link each to its pipeline. Starting candidates: Greifswald (Nord Stream), Mallnow (Yamal–Europe), Velké Kapušany (Ukraine transit into Slovakia), Strandzha 2 (TurkStream into Bulgaria), Kipi (TANAP/TAP into Greece), Mazara del Vallo (Transmed), Gela (Greenstream), Almería (Medgaz). Verify each against the platform before relying on it.

### Job architecture: fetch, store, read

- Jobs are Node 22 TypeScript scripts in `jobs/`, run by **GitHub Actions on a schedule** (every 6 hours; ENTSOG, AGSI+ and PortWatch daily is enough, but 6h keeps data fresh after delays).
- Each job: fetch, validate (schema check with zod), transform, write JSON to `public/data/<dataset>.json`, write `public/data/meta/<dataset>.json` (`DatasetMeta`), commit to `data-updates` if changed. `scripts/data-branch.sh` moves that branch to main about twice a day, and the site redeploys then.
- A failed fetch keeps the last good file and records the failure in meta. Never publish an empty or invalid file over a good one.
- Manual imports (GEM, USGS basins) are separate scripts that record source release date and SHA-256 in `DatasetMeta.sourceVersion`.
- The browser only ever reads `public/data/*`. No live calls to upstream sources from the client.
- API keys (AGSI+, also used for ALSI) live in GitHub Actions secrets.
- **Claims refresh (weekly, `.github/workflows/claims.yml`).** For each cited claim older than `STALE_AFTER_DAYS`, Claude Haiku 5.5 searches the web for a newer dated source and drafts a claim. Code then fetches the page and checks the draft: the quote must appear on it word for word, the date must come from the page's own metadata and be no later than its publication date, the claim must be newer than the current one, and the link must not already be cited. A draft that passes, keeps the status we show and whose quote names the asset is committed to `data/curated/`; when its domain isn't on the trusted list (`CLAIMS_REFRESH.trustedDomains`) it's marked `unreviewed: true` and the page says so under the report and on the status line (decided 2026-11-05, so the site runs with as little review as is safe). Any other passing draft (a status change, a first claim, a quote that doesn't name the asset) goes to the review pull request: one rolling pull request, `claims/review`, rebuilt from main on every run with the drafts still waiting on it plus the new ones (`jobs/lib/review.ts`), closing itself when main has made them all moot. Drafts on pages that can't be read are logged for a saved PDF. Assets with no cited claim and no measured flow (today the oil terminals Ras al-Ju'aymah, Mina al-Ahmadi and LOOP) get a search for a first claim from the last `CLAIMS_REFRESH.firstClaimDays` days; it passes the same checks and always goes to the pull request. Old claims about lasting stops (Brotherhood, Progress, Soyuz) are skipped. The Anthropic key is the `ANTHROPIC_API_KEY` Actions secret; the repository variable `CLAIMS_REFRESH=off` turns the workflow off.
- Measured send-out sets an EU import terminal's status the way metered flow sets a pipeline's: idle at or below `MEASURED_FLOW.idleShare` of declared send-out capacity over 7 days, operating otherwise. Derived in the browser (`withMeasuredLngEvidence`), not stored in `lng-terminals.json`.
- Measured changes (M8) are derived in the browser too, from the series already published, so they need no job of their own and move with every data commit.
- **News scan (M9, every 3 hours since 2026-11-03, `.github/workflows/news.yml`).** Reads energy news to keep disruptions current: a new report on a disruption in effect, a new disruption, or its end. Same pattern as the claims refresh: Claude drafts, code checks every draft against the page, only low-risk drafts are committed, the rest open a pull request. See M9.

## 8. Tech stack

- **App:** Vite, React, TypeScript (strict)
- **Map:** MapLibre GL JS for the basemap, deck.gl layers via `@deck.gl/mapbox` overlay (lines, paths, scatter, polygons)
- **State:** URL as the source of truth for selection and camera; small React state otherwise (no state library unless needed)
- **Charts:** small hand-rolled SVG sparklines (no chart library for v0.1)
- **Claims refresh:** Anthropic's SDK (`@anthropic-ai/sdk`) with Claude Haiku 5.5 and its web search tool (added 2026-10-29 at the owner's request)
- **Icons:** Phosphor (`@phosphor-icons/react`, MIT), imported by name so only the icons used are bundled (added 2026-10-28 at the owner's request)
- **Data jobs:** Node 22 + TypeScript (`tsx`), zod for validation, mapshaper for one-off geometry simplification
- **Hosting:** static site on Vercel (free tier); jobs on GitHub Actions
- **Link previews:** Vercel Routing Middleware and two Vercel Functions (code in `server/`, bundled into `api/` at build) give a link to a page its own title, description and card image; the card is drawn with `@vercel/og` and the routing helpers come from `@vercel/functions` (both added 2026-11-01 at the owner's request). They read a share index built with each deploy, never the live sources. The app itself stays static
- **Analytics:** Vercel Web Analytics (`@vercel/analytics`, added 2026-11-02 at the owner's request): cookieless page views, with the camera (`at`) left out of the URL and repeats of the same view dropped (`src/lib/analytics.ts`). A ZIP code never reaches it, since it never goes in the URL
- **Testing:** Vitest for transforms, flow index math, status aging and dedup; one Playwright smoke test that loads the app and selects a pipeline
- **No database, no server** in v0.1, beyond the link preview functions

Ask before adding dependencies beyond this list.

## 9. Visual design

Minimal Swiss and Japanese design meets the Bloomberg terminal. Legibility and scannability first.

- **Type:** Inter for interface text, IBM Plex Mono for numbers, units, coordinates, timestamps and IDs (Google Fonts). Use tabular figures. Inter replaced IBM Plex Sans on 2026-10-30, with the Figma layout.
- **Case:** sentence case everywhere. No uppercase eyebrow labels, no letter-spaced small caps.
- **Hierarchy:** size and weight, not decoration. Generous spacing in the panel; dense tables where density helps scanning.
- **Color:** a neutral, quiet base. Semantic tokens only: `status-operating`, `status-reduced`, `status-offline`, `status-unknown`, `flow-below`, `flow-near`, `flow-above`, `data-stale`. Never rely on color alone: pair with line style, shape or a label.
- **Themes:** all colors as CSS custom properties on `:root`, with dark values under `prefers-color-scheme: dark`; a manual toggle overrides. Basemap style switches with the theme.
- **Numbers:** units always shown (`55 bcm/yr`, `1.20 mb/d`, `82% full`). Dates as `2026-10-28`; data age as `Updated 3 h ago · 14:02 UTC`.
- **Motion:** minimal. Camera fly-to on selection; no decorative animation.

## 10. Repo structure

```
petro-sprawl/
  SPEC.md                      this file
  CLAUDE.md                    working notes for Claude Code
  README.md
  docs/
    product-brief.md           why, for whom, decisions
    research/                  landscape and World Monitor teardown
  src/
    app/                       React shell, routing, URL state
    map/                       MapLibre + deck.gl layers
    panel/                     Summary and detail views
    lib/                       status aging, flow index, formatting
    types/                     shared types (also used by jobs)
    styles/                    tokens, themes, typography
  jobs/
    fetch-portwatch.ts
    fetch-entsog.ts
    fetch-agsi.ts
    build-pipelines.ts         merges GEM + curated evidence + flow links
    import-gem.ts              manual
    import-basins.ts           manual
  data/
    raw/                       manual source files (gitignored if large)
    curated/
      pipelines-evidence.json
      disruptions.json
      entsog-points.json       ENTSOG point id → pipeline id
    companies/
      follows-sorted.csv       Reuters follow list, grouped (not used in v0.1)
      reuters-follows-raw.tsv  original paste
  public/data/                 job outputs read by the app
    meta/
  scripts/
    classify_follows.py        regenerates follows-sorted.csv
  tests/
  .github/workflows/data.yml
```

## 11. Milestones and acceptance criteria

**M0: Scaffold.** Vite + React + TS app, MapLibre basemap in both themes, panel shell, tokens, fonts, URL state; update CLAUDE.md with commands.
Done when: the app runs locally, shows the theater, the panel collapses, and the theme follows the system setting.

**M1: Static layers.** Simplified basins, GEM pipelines filtered to the theater, chokepoint points with EIA values. Hover and click work; detail views show static fields.
Done when: every pipeline and chokepoint in the theater is selectable, the URL reflects the selection, and approximate geometry renders differently.

**M2: Data jobs and freshness.** GitHub Actions workflow, PortWatch job, DatasetMeta for every dataset, last-good-file protection, freshness in the panel.
Done when: a scheduled run updates `public/data`, a forced failure leaves the previous file intact, and data age shows correctly.

**M3: Chokepoint flow.** 7-day average of `n_tanker` versus the trailing 365-day average and the five-year average before it, flow index bands, sparklines, ring encoding (ring color by five-year band; inner disk area proportional to the index).
Done when: each of the seven chokepoints shows its index and a 90-day sparkline, with unit tests covering the math.

**M4: Evidence and gas flows.** Curated evidence for the corridor list with citations, symmetric aging, dedup report, ENTSOG flows linked to pipelines (flow as share of capacity), AGSI+ storage layer.
Done when: Nord Stream shows offline with its cited evidence and date; Ukraine transit lines reflect the January 2025 end of transit with a source; at least five pipelines show measured ENTSOG flow; storage fills render by country.

**M5: Summary and polish.** Summary state with counts and "what changed since last visit", search, keyboard shortcuts, empty and error states, attribution footer.
Done when: opening the app gives a useful summary in under two seconds on a warm cache, every summary row links to its asset, and all source attributions appear.

**M6: Where is my oil from?** A US user enters a ZIP code, city or state and sees where the crude refined for their region comes from, and the routes it takes to get there. Detail below.
Done when: entering any US ZIP code or state opens its region's view; every share links to the EIA series it came from, with the month it covers; foreign origins show only the chokepoints a cited route supports; and the location never leaves the browser.

### M6 detail: where is my oil from?

**The question it answers.** "Where does the crude refined for my part of the country come from, and what does it pass through on the way?" Not "where did my gallon come from". Refineries blend crude from many sources, and refined fuel often travels far from the refinery, so no public data traces one community's oil. The view says this in its first line.

**Unit of answer: the PADD.** EIA reports crude movements by Petroleum Administration for Defense District (five regions: East Coast, Midwest, Gulf Coast, Rocky Mountain, West Coast). Every share in the view is a share of one PADD's crude supply. Smaller areas would need refinery-level shipments, which aren't public.

**Location to PADD, in the browser.** The user types a ZIP code, city or state into the existing search. A ZIP maps to a state through a small table built once from the Census Bureau's ZCTA relationship file (public domain); a state maps to its PADD by EIA's published definition. Cities come from the same search index as states (a short list of large US cities with their state). The ZIP or city is never stored, sent anywhere or put in the URL. The URL holds only the region (`?sel=region/padd-3`), which is coarse enough to share.

**Sources (all EIA, public domain, API v2 with a free key, `EIA_API_KEY`):**

| Dataset | API route | Gives | Frequency |
| --- | --- | --- | --- |
| PAD District imports by country of origin | `petroleum/move/impcp` | Crude imports into each PADD, by country | Monthly, about 3 months behind (July 2026 on 2026-10-29) |
| Movements between PAD districts | `petroleum/move/ptb` (and `pipe`, `tb`, `rail` for the mode) | Crude moved from one PADD to another, by pipeline, tanker and barge, and rail | Monthly |
| Refinery and blender net input | `petroleum/pnp/inpt` | Crude run by each PADD's refineries: the total the shares are of | Monthly |
| Crude oil production | `petroleum/crd/crpdn` | Production by state, to say where a PADD's own crude is pumped | Monthly |
| Refinery count and capacity | `petroleum/pnp/cap1` | Operable refineries and atmospheric distillation capacity per PADD, as of 1 January | Yearly |
| Refinery locations | EIA's `Petroleum_Refineries_US_EIA.zip` shapefile (2021; the Atlas FeatureServer needs a token) | Capacity-weighted centre of each PADD's refineries in the lower 48: the end point of the arcs | Manual import (`import:us-lookup`) |

Company Level Imports (refinery and port of entry for each import, monthly spreadsheet) could later narrow foreign crude to refineries; it isn't needed for PADD shares.

**Method (pure, tested, in `src/lib/oilOrigins.ts`):** over the trailing 12 complete months, for one PADD:

- Foreign: crude imports by country of origin.
- Other regions: crude received from each other PADD, split by mode.
- Own region: field production in the PADD's states and federal offshore areas.
- Shares are of the sum of the three, all measured. A first version took the own share as refinery input minus imports and receipts; that came out negative for the Midwest (−15%), because much of the crude flowing in moves on to the Gulf Coast. So the view describes the crude flowing in, says that some of it moves on, and shows refinery runs beside it rather than as the total.
- Shares are shown to the nearest percent with the months they cover. Countries under 1% fold into "other countries".

**Routes.** Each origin is drawn as a schematic great-circle arc from the country's label point (Natural Earth), or another PADD's hub, to the region's hub, with width by share. The arcs show where crude comes from, not the path it takes. A curated file (`data/curated/oil-routes.json`) holds, for each exporting country with a cited route, the export terminals it loads at, as ids in the oil terminal layer. The chokepoints come from those terminals' `exitVia`: a share is certain only when every listed terminal passes the chokepoint, otherwise it shows as "up to". Countries without a curated route show no chokepoints. The first version covers Saudi Arabia and Iraq; drawing Canadian crude along the GEM pipelines is a later step. The view then sums the share of the region's crude whose cited route passes each chokepoint, and shows each chokepoint's current status beside it ("about N% of the region's crude comes by a route through the Strait of Hormuz, now at 2% of normal tanker traffic").

**Panel view (selection kind `region`):** a heading with the region's name; the one-line caveat; crude in, refinery runs, and the refineries count and capacity; a ranked list of origins (country, other region or own production, share, how it arrives or where it's pumped), where another region's row opens that region; the chokepoint exposure lines, each opening its chokepoint; the cited route notes; and a source line with EIA links and the months covered. The map fits to the arcs and keeps the chokepoints and terminals on cited routes at full strength. The summary lists the five regions with their largest source.

**Not in this milestone:** refined fuel brought in from other regions (EIA product movements between PADDs would give it; a later step), the EU version (Eurostat crude imports by member state), and anything below PADD level.

**M7: Where is my fuel from?** The region view also answers for the fuel people put in their cars, trucks and planes: gasoline, diesel and jet fuel, wherever it was refined. Detail below.
Done when: a region opens on gasoline, with diesel, jet fuel and crude a click away (and in the URL); every share links to its EIA series with the months it covers; each other-region row opens that region; and no share is a residual of two measured series unless it says so.

### M7 detail: where is my fuel from?

**Why.** M6 follows crude to a region's refineries, but much of the fuel a region burns is refined somewhere else. Over the twelve months to July 2026 the East Coast's refineries ran about 0.8 million b/d of crude. In July alone the region used about 3.1 million b/d of gasoline, and about 2.1 million b/d of gasoline and blending components arrived from the Gulf Coast by pipeline, tanker and barge. For most readers the honest first answer is "your gasoline was mostly refined on the Gulf Coast", then "from this crude".

**Products.** Gasoline (finished motor gasoline `EPM0F` plus gasoline blending components `EPOBG`, since most gasoline moves as components and is finished at terminals), distillate fuel oil as "diesel and heating oil" (`EPD0`), and kerosene-type jet fuel (`EPJK`). Fuel ethanol (`EPOOXE`) is shown as its own row under gasoline, because the ethanol in a gallon is mostly made in the Midwest and arrives by rail, separately from the gasoline. EIA publishes no product supplied for ethanol by PADD, so ethanol counts in gasoline's inflow and the share is of finished gasoline used, which includes the ethanol blended into it.

**As built.** The data is `public/data/fuel-origins.json`, one record per PADD and fuel, written by `fetch:eia` beside `oil-origins.json`. Over the twelve months to July 2026 no region and fuel needed the "shares of what flowed in" fallback.

**Sources (EIA API v2, the same key and job as M6):**

| Dataset | API route | Gives |
| --- | --- | --- |
| Movements between PAD districts | `petroleum/move/ptb` (and `pipe`, `tb`, `rail`) | Each product received from each other PADD, and how |
| Imports by PADD of entry | `petroleum/move/impcp`, process `IM0` | Each product imported into the PADD, by country |
| Product supplied | `petroleum/cons/psup` | What the PADD used of each product: the total the shares are of |
| Refinery and blender net production | `petroleum/pnp/refp` | Context only. For gasoline it counts blending of components received from elsewhere, so it is never used as "made in the region" |

**Method (pure, tested, in `src/lib/fuelOrigins.ts`):** over the trailing 12 complete months, for one PADD and one product:

- Other regions: receipts from each other PADD, as a share of the PADD's product supplied, with the main mode.
- Imports: by country, as a share of product supplied. Countries under 1% fold into "other countries".
- In the region: what's left, product supplied minus receipts and imports. It covers local refining, blending and stock changes, so it is labelled "made in the region or drawn from stocks", never as a measured flow.
- If what's left is negative (the region passes fuel on to another region or abroad), the view shows shares of what flows in instead and says why, as M6 does for crude.
- Shares to the nearest percent, with the months they cover and the barrels a day they come to.

**Panel view.** The region view gains a fuel switch above "Where it comes from": gasoline (the default), diesel, jet fuel, crude. The choice goes in the URL (`?sel=region/padd-1&fuel=diesel`) so a view can be shared. For a refined fuel the list shows other regions, imports by country and the in-region remainder; another region's row opens that region on crude, which says what its refineries run on. The chokepoint section appears for crude only; product imports have no cited routes yet. The summary's "Where is my oil from?" table shows each region's largest gasoline source.

**Map.** The arcs follow the selected fuel: from other regions' hubs and importing countries to the region's hub, width by share, as in M6.

**Not in this milestone:** blending each source region's crude mix into a "crude behind your gasoline" figure (it would chain two sets of shares and hide how rough that is); chokepoints for product imports; anything below PADD level.

**M8: A home page that moves with the data.** The "What's happening" hero changes from day to day without anyone editing it: the cards follow the newest reports, and measured changes from the data already fetched sit beside the reports. Everything is derived in the browser from published files. Detail below.
Done when: a new source on an old disruption puts its card first; a disruption with no report in `STALE_AFTER_DAYS` says so; measured changes list every pipeline, LNG terminal and chokepoint past its threshold in the latest week of data, each worded as what was measured and never why; and the rules are pure, tested and in `src/lib/config.ts`.

**M9: News that keeps disruptions current.** A scheduled job reads energy news, matches stories to mapped assets, and drafts new reports, new disruptions and end dates, each checked in code against the page it cites. Detail below.
Done when: a run on a week of real news adds at least one verified report to a disruption in effect, opens a pull request for anything new, suggests an end date only with a cited source, logs its cost, and can be turned off with a repository variable.

**M10: Beyond the EU and the US.** Gas storage and fuel origins come back from behind their flags once each reaches past one region, and the phone's tab bar learns to hold more sections than fit. Detail below.
Done when: storage shows every country or region that publishes it on the sources below, and names the large holders that don't; "Where is a country's oil from?" answers for the 30 largest crude importers, each share with its source and period; the US keeps its regional view; and with every section on, the phone bar shows five slots with More holding the rest.

**M11: Refineries.** Refineries join the map as a fourth kind of oil asset, beside pipelines, terminals and chokepoints: where they are, how much crude they can run, who runs them, and whether they're running, each from a cited source. The US first, then Europe, then the largest elsewhere. Detail below.
Done when: every US refinery EIA lists as operable on 1 January 2026 is on the map with its EIA capacity and an operating or idle status from the same report; Europe's refineries from the EEA's industrial register are on the map with their operator, and a capacity only where one is cited; at least 20 of the largest refineries elsewhere are researched one by one with a cited capacity; the news scan and the claims refresh cover refineries under the same review rules; a refinery's page links the pipelines and terminals that serve it; and nothing on the surface shows a capacity or status that can't be sourced.

**M12: Shale plays.** Where the US produces oil and gas by fracking joins the map, inside the Basins surface: EIA's outlines of the shale and tight plays, each with the monthly production of its formation and, for EIA's five shale regions, rigs and wells completed, all from EIA. Then fracking activity per play from FracFocus disclosures, counted, never redrawn. Free sources only. Detail below.
Done when: EIA's 50 play outlines are on the map behind `FEATURES.shale`; Basins switches between provinces and shale plays; every play whose formation EIA reports shows that formation's latest month and 24 months before it, labelled as the formation's when outlines share one; no forecast month is ever shown; a play's page links the USGS province it sits in and the pipelines that cross it; and every figure carries its series, month and release.

**M13: Oil and gas fields.** Where crude and gas come out of the ground joins the map, inside the Basins surface: Global Energy Monitor's extraction tracker, the same source and licence as the pipelines, with each field's or project's location, status, operator and owners, and its latest yearly production with the year and GEM's page. Fields complete the chain the map already draws, field to pipeline to terminal to strait to refinery, and give the news scan a place for stories that name a field. Detail below.
Done when: the fields and projects GEM locates are on the map behind `FEATURES.fields`; Basins switches between provinces, shale plays and fields; every production figure shows its fuel, year and GEM page, and no figure is summed across fuels or reserve classes; a field's page links the USGS province it sits in and the pipelines that start near it, worded as a distance; and fields GEM can't locate are named in the import report, never placed by hand.

**M14: Crude production by country.** Backlog: specified 2026-11-07, not started. How much crude each country pumps, month by month, from EIA's international data (the same API key as M6), on the oil origins surface and on each country's page. A country's oil comes from its own fields and from imports, and the map so far shows only the second; production also shows supply moving where no ship or pipe is measured (Saudi Arabia from 10.8 million barrels a day in February 2026 to 6.6 in May). Detail below.
Done when: every country EIA reports crude production for has its latest month on its page with the 24 months before it and the change from a year earlier, each figure with its month, unit and EIA series; the oil origins surface switches between imports and production, listing producers largest first and colouring the map by each country's change against itself; a country's page lists its largest fields from M13; no forecast or estimate is shown without saying so; and a change is never given a cause unless a cited disruption gives one.

### M8 and M9 detail: a self-updating "What's happening"

**Why.** Disruptions are hand-curated, so the hero only changed when someone edited `data/curated/disruptions.json`, and it was ordered by start date, so the newest report on Hormuz (started March) could never lead. Trending lists on Twitter, Bluesky and Reddit work by spotting what is moving against its own normal, grouping mentions into one story, ranking, and only then naming it. This site has its own version of each step: a measured series against its own recent weeks is the spike, an asset is the story mentions group into, and a cited source is the name. The aim is a hero that keeps itself current while never saying something no source or meter supports.

**Order by newest report (M8).** `lastReported(d)` is the latest `publishedAt` among a disruption's sources, falling back to `startedAt`. The hero's cards and "Also in effect" sort by it, newest first, then by start. A card's kicker reads the report's age; its tooltip gives the report date and the start. "Also in effect" rows keep "since <start>" and add "no report since <date>" once the newest report is older than `STALE_AFTER_DAYS`: an ongoing disruption ages the way a claim does, and a quiet one is a candidate for an end date (M9).

**Measured changes (M8, `src/lib/measuredChanges.ts`).** For every series linked to a mapped asset, compare the mean of the latest `MEASURED_CHANGES.recentDays` (7) days of data with the `priorDays` (28) days before them. Windows end on the series' own latest point, as the flow index does, and a series whose latest point is older than `maxAgeDays` is skipped, so a stalled feed never reads as news.

| Asset | Series | Counts as a change | Why |
| --- | --- | --- | --- |
| Chokepoint | PortWatch tanker transits | 7-day mean up or down at least `transits.minRelative` (25%) on the prior 4 weeks, when the prior mean is at least `transits.minPriorMean` (3 a day) | Below 3 a day (Hormuz since March) a single ship is a large share |
| Pipeline | ENTSOG physical flow | Flow stopped (at or below `MEASURED_FLOW.idleShare` of capacity, from above it), resumed, or moved at least `CHANGES.flowSharePts` (15) points of capacity | Pipelines run steadily, so a swing of a sixth of capacity is unusual |
| LNG import terminal | GIE ALSI send-out | Send-out stopped or resumed only | Send-out follows cargo arrivals and swings 50% week to week as a matter of course (read on 2026-10-31 data) |

Each change says what moved, by how much, over which dates, and which meter or count says so ("tanker transits down 32% on the 4 weeks before, 7 days to 2026-10-25"). It never names a cause: that is what reports are for. Stops and restarts come first, then the largest relative moves. Port calls stay out: they are context, never status (section 7). Three show before "Show all"; with none past a threshold the section says so.

**News scan (M9, `jobs/scan-news.ts`, `npm run scan:news`, every 3 hours since 2026-11-03, every 12 before)**

1. **Collect.** Recent articles from the GDELT DOC 2.0 API (free, no key, `api.gdeltproject.org/api/v2/doc/doc`, article lists over the last few days, energy themes) and a short list of publisher RSS feeds in `NEWS.feeds`. Each source's terms are checked before it is relied on and noted in `TODO-research.md`. Only headlines, links and dates are kept, under `data/reports/`, not the articles.
2. **Match to assets.** A pure, tested `matchAssets(title)` finds mapped assets by name and alias: curated pipelines, chokepoints, oil terminals, and LNG terminals with cited evidence. Word-boundary matches only, with a stop list for names that are also common words or places. Articles with no asset are dropped: the placement ladder's asset rung (product brief) is the only one in this milestone.
3. **Rank.** Articles on one asset within `NEWS.windowHours` form one story. A story is a candidate when `NEWS.minPublishers` distinct publishers carry it, or one trusted domain (`CLAIMS_REFRESH.trustedDomains`) does, or it lines up with a measured change on the same asset (M8). At most `NEWS.maxStoriesPerRun` go to the model, largest first, so the cost has a ceiling.
4. **Draft.** After a headline-only triage (see as built), Claude Haiku 5.5 reads the candidate's pages and the asset's disruptions in effect, and drafts one of: a source for a disruption in effect, a new disruption, an end date for one in effect, or nothing.
5. **Check in code** (`verifyDraft`, as for claims): the page must load, the quote must appear on it word for word and name the asset, the date must come from the page's own metadata, and the URL must not already be cited. A draft that fails is logged, never published.
6. **Publish by risk.** A new source on a disruption in effect, from any domain (since 2026-11-05; trusted domains only before), is committed to `data/curated/disruptions.json`, marked unreviewed (and with M8's ordering, it moves the hero). So is a new disruption (since 2026-11-03) when its source is from a trusted domain, the story has at least `NEWS.newDisruptionPublishers` (2) publishers, nothing is in effect on the asset, and it started within `NEWS.newDisruptionMaxAgeDays` (7); its source is marked unreviewed. Other new disruptions, end dates and changes of cause go to `data/reports/disruption-drafts.json` and the review pull request, as first claims do: one rolling pull request, `news/review`, rebuilt from main on every scan with the drafts still waiting on it plus the new ones, so it never conflicts or goes stale. Every outcome and the run's cost go to `data/reports/scan-news.json`.

**End dates (M9).** Nothing ends a disruption by itself. The scan looks for an end report for each disruption in effect where (a) the measured series behind its asset has been back near its baseline for `NEWS.recoveryDays` (a chokepoint's five-year index in the near band, a pipeline's or terminal's flow above idle), or (b) its newest report is older than `NEWS.quietDays`. A cited end report becomes a suggested `endedAt` in the pull request; recovered flow alone is never enough, because a meter says gas is moving, not that a dispute is settled.

**Secrets and switches.** The same `ANTHROPIC_API_KEY`; the repository variable `NEWS_SCAN=off` turns the job off. The scan runs in the data workflow's concurrency group, so its commits never race the fetches.

**As built (M9, 2026-10-31).**
- *Feeds.* Both GDELT and Google News RSS (decided 2026-10-31), queried for the shortest strong names of each asset, eight to a query, over the last 3 days. Google News links are Google redirects that can only be resolved through an undocumented endpoint, so Google News items rank stories and name publishers but are never drafted from directly: the article comes from a GDELT link to the same story, or Claude searches the publishers' own sites for it (`NEWS.maxSearches`, dropping sites that block Anthropic's crawler). Each run tries Google News first; a run where it fails scans GDELT only, and three failed runs in a row turn the workflow red (`news-state.json` keeps the count), as does a run where neither feed answers. GDELT answers 429 at its documented 5-second pace and, from a home connection on 2026-10-31, to nearly every request, so requests are 8 seconds apart with a 30-second backoff, three failures in a row skip it for the run, and its failing alone is only logged. Google News's feed terms allow personal, non-commercial use; see TODO-research.
- *State.* Headlines seen in the last 21 days, end checks and Google News health live in `data/reports/news-state.json`, committed each run, so the same headline is never drafted from twice.
- *Unreviewed sources* (decided 2026-10-31; claims too since 2026-11-05). A source or claim committed without review carries `unreviewed: true`. Each disruption's source list shows its headline and "Not yet reviewed: added automatically from the news. Read the source to check it." beside the link; when it is a disruption's newest source, its Home card quotes the headline, links the publisher and says "Added automatically from the news, not yet reviewed." Sources applied from the review pull request carry no mark; to mark an auto-committed one reviewed, delete its `unreviewed` field.
- *Headlines* (added 2026-11-03, kept per asset since 2026-11-04). Each run also publishes `public/data/news-headlines.json` (`news-headlines` in the dataset list): the run's matched headlines plus the last file's, from the last `NEWS.headlineDays` (14) days, one per title, newest first, with the GDELT link preferred over Google's redirect, leaving out social posts, reference pages, press release wires and live score sites (`NEWS.headlineSkipDomains`). A headline carried over is matched again with the run's names and rules, so one a newer rule rejects drops out instead of lasting its 14 days. The file holds the newest `NEWS.headlinesKept` (40) and, with them, every asset's newest `NEWS.headlinesPerAsset` (5), so a strait in the news all week doesn't crowd a quiet pipeline out. No Claude call. A run where no feed answers keeps the last list. Home's "In the news" shows the newest naming an asset that loaded; each chokepoint, pipeline, LNG terminal and oil terminal shows its own. Headlines show on an asset's page, so names that are also towns, rivers, people or companies (Fujairah, Novorossiysk, Ceyhan, Blue Stream, Bratstvo) are `NEWS.weakTerms` and need an energy or shipping word in the headline; their longer names ("Port of Fujairah") still match alone.
- *Triage.* Before any page is read or searched, Haiku sees only the story's unseen headlines, the disruptions in effect and the reports already cited, and picks the one headline worth drafting from, or none (about $0.001). The draft then reads that article, or searches that publisher's site for it.
- *Cost.* About $0.002 a story when the article can be read from a GDELT link, $0.02 to $0.03 when Claude has to search for it, and about $0.05 an end check. Runs stop drafting at `NEWS.maxCostPerRunUsd` ($0.25), so at most about $15 a month. The first three runs, on 2026-10-31 with GDELT throttled so every draft searched, cost $0.15, $0.19 and $0.13 (with triage): expect about $8 a month while GDELT stays unreachable, less when it answers.

**Not in these milestones:** a news layer on the map, placing stories by company, place or country, story clustering beyond one asset, and showing headlines that name no mapped asset.

### M10 detail: beyond the EU and the US

**Why.** Gas storage covers the EU and its neighbours through AGSI+, and fuel origins covers the United States through EIA; each answers for one region while the rest of the map is worldwide. Both went behind flags on 2026-11-01 until they don't (`FEATURES.gasStorage`, `FEATURES.fuelOrigins`). Real data sets the bar: what governments and operators publish, said plainly where they don't.

**Gas storage: the bar to turn it on.**

| Coverage | Source | Cadence | Notes |
| --- | --- | --- | --- |
| EU, UK, Ukraine and the others it reports | GIE AGSI+ (in use) | Daily | Fill as a share of working gas volume, by country |
| United States, by EIA storage region | EIA weekly natural gas storage report (same API key) | Weekly | Built; shown as the US with its regions in the detail, not as countries |
| Canada, by province | Statistics Canada table 25-10-0086-01 (25-10-0057-01 stopped at 2025-12) | Monthly | Open Licence; built |
| Japan | METI weekly LNG inventories at power utilities | Weekly | LNG in tanks, not underground storage; labelled so. Page and terms still to check by hand |
| Countries without their own series | JODI Gas, where it reports stocks | Monthly | Built: 34 countries to 2026-08, among them Japan, South Korea, Türkiye, Azerbaijan, Chile, New Zealand. Only values JODI assesses as comparable or to use with caution |

Countries that hold large storage but don't publish it regularly are named on the surface as not covered rather than left blank: China publishes no regular series (the IGU's annual report is the best figure), and Russia and Iran have none found; JODI's figure for Russia is not assessed and far from known volumes, so it's left out. Each country shows how often its figure updates.

As built (2026-11-01): only AGSI+ gives a fill, so every country is compared with itself a year earlier as a percent of gas held (for AGSI+ countries, of fill), and the list and the map both use that. Definitions vary between JODI's countries (some may count LNG in tanks), which is another reason not to compare one country's volume with another's. JODI's Canada figure ran a month behind Statistics Canada's, so Canada takes Statistics Canada. The flag went on with AGSI+, EIA, Statistics Canada and JODI built; JODI stays on while its answer is pending, and comes out if it says no. Japan's METI series can follow once it's checked by hand (JODI already reports Japan monthly).

**Fuel origins: reframed as "Where is a country's oil from?".** Outside the US, no one publishes crude moving between regions inside a country, what each region's refineries run, or refined fuel arriving from other regions, so the US view can't be repeated elsewhere. What is published is imports by partner country. The surface becomes country-first:

- Crude imports by origin for the 30 largest crude importers (the list from the data, not by hand). Eurostat `nrg_ti_oilm` for the EU 27 plus Norway, the UK, Türkiye and five others (monthly, about a month behind); UN Comtrade (crude HS 2709) for the rest, with its lag, as shares rather than raw records (its re-dissemination rules allow derived shares and free extractions under 100,000 records, credited "Source: UN Comtrade"; Comtrade pointed to those rules on 2026-11-02); national statistics only where Comtrade lags too far. Every share links to its source and gives the period it covers, as M6 does.
- Refined products by partner (Eurostat, Comtrade HS 2710) where reported, worded as imports, never as where the fuel was made.
- Chokepoints only on cited routes, as in M6.
- The United States keeps its regional view (M6, M7) as the deeper layer under its country page: ZIP codes, cities and states still open a region.
- A country's page holds both its storage and its oil origins, so search's Countries group opens one page, not two surfaces.

As built (2026-11-01, `fetch:crude-imports` to `public/data/crude-imports.json`, every 6 hours after `fetch:eia`): 41 countries. Eurostat for the 26 reporters it has a total for in the last 8 months (the UK stopped after leaving the EU, so it comes from Comtrade), over the 12 months to each one's latest, in thousand tonnes; a reporter that skipped months says how many it reported. UN Comtrade for the 30 largest importers by value that Eurostat and EIA don't cover, in their latest year (2025 for all of them on 2026-11-01): by net weight where weights cover at least 95% of the value, by value otherwise (Thailand). Comtrade is called again once a week, with `COMTRADE_API_KEY` or its public preview without one; each record carries the date it was retrieved. The US is EIA's imports by country summed over the five fuel regions, in barrels. Partners under 1% fold into "other countries"; what a source doesn't name by country ("Areas, nes", "not specified") is a row of its own, never spread over the others. A source names the partner as it records it, so crude shipped through a third country carries that country's name (China's 11% from Malaysia is mostly transshipment), and the page says so. Taiwan reports to Comtrade as "Other Asia, nes" with no country code, so it's not listed. Refined products by partner (HS 2710) are not built yet.

**Phone navigation.** The tab bar holds at most five slots. With more sections on, the last slot is More: it opens the bottom sheet at half with the sections that don't fit, each with its icon and name. While one of those is open, the More slot shows its icon and name and the current state, so where you are stays visible; tapping it returns to the list. The bar keeps the sections with the most live state (Chokepoints, Pipelines, Terminals); Basins, Gas storage and Oil origins go under More. The rule follows the number of sections switched on, not the flags themselves. The desktop rail keeps every section. Whether the bar's order becomes the user's choice waits until the phone layout has been used for a while. Built 2026-11-01 with gas storage's return (`PHONE_TABS`, `phoneTabs`): with Basins and Gas storage on, the bar is Home, Chokepoints, Pipelines, Terminals and More.

**Open for M10** (sources checked 2026-11-01; findings in `TODO-research.md`). Written answers from UNSD (comtrade@un.org) on derived import shares and from JODI (jodiinfo@ief.org) on its figures, both asked 2026-11-01; METI's page and terms, checked by hand; whether JODI's closing stocks match AGSI+'s working gas (Germany's 2026-08 figure, 11.8 bcm, is in range of working gas); Russia's and Iran's storage.

### M11 detail: refineries

**Why.** The map follows crude from fields and through pipelines, terminals and straits, and stops before the place it becomes fuel. A refinery fire or shutdown moves prices and fuel supply as much as a pipeline outage, and the news scan already reads those stories with nowhere to put them. "Where is my oil from?" (M6) ends at a region's refineries without showing one.

**Sources** (checked 2026-11-05; open points in `TODO-research.md`).

| Coverage | Source | What it gives | Terms |
| --- | --- | --- | --- |
| United States | EIA Refinery Capacity Report, individual refinery spreadsheet (`eia.gov/petroleum/refinerycapacity`), released each June with capacity as of 1 January | Every operable refinery: company, site, state, PADD, atmospheric distillation capacity in barrels per calendar day, split into operating and idle | US government work, public domain |
| United States | EIA's refinery shapefile (2021, already in `data/raw/eia/refineries/`); HIFLD Open Petroleum Refineries where newer | Locations | Public domain |
| Europe | EEA Industrial Reporting database (successor of E-PRTR), activity "mineral oil and gas refineries" (Annex I 1(a)) | Site, operator, location, yearly emissions | CC BY 4.0, credit the European Environment Agency |
| Elsewhere | Wikidata items for oil refineries | Location, operator, sometimes capacity, always with whatever reference the item gives | CC0 |
| Elsewhere | OpenStreetMap `industrial=refinery` | Outlines and locations | ODbL: credit, and a published derived database must stay under ODbL |
| Not used | S&P Platts World Refinery Database, Enerdata | Complete worldwide | Paid; ruled out |

Global Energy Monitor, the source for pipelines and LNG terminals, has no refinery tracker. No open source gives runs or outages for single refineries day to day.

**Rules for the data.**

- A capacity is shown only with its source and date. EIA's figure is barrels per calendar day as of 1 January; a press figure is whatever the article says, with the article. No capacity from memory or from a seller's summary. Without one, the page says "capacity not published".
- Locations come from a dataset (EIA, HIFLD, EEA, Wikidata, OpenStreetMap), never typed in; `pointApprox` when the point is the site's centre from an outline or a nearby facility, not the plant.
- EIA's split gives the first status in the US: capacity all idle is `idle`, part idle is `reduced`, none idle is `operating`, as dataset evidence dated 1 January. Newer claims and disruptions override it the same way they do for pipelines.
- The EEA register says a site is permitted and reporting, not that it's running, so a European refinery's status starts `unknown` until a claim gives one. Its activity code also covers some gas processing sites (Concawe's note on E-PRTR), so rows are kept only when their NACE code is 19.20 (manufacture of refined petroleum products), and the import report lists what was dropped.
- OpenStreetMap is used to place a refinery when no other dataset does, and the published file says which points came from it. Whether that makes `refineries.json` a derived database under ODbL is checked before the first OpenStreetMap point is published; until then, those refineries wait.

**Phases.**

1. **United States** (`import:refineries-us`): the EIA spreadsheet joined to the shapefile by site and company, with HIFLD for sites the 2021 shapefile doesn't have; refineries closed since then drop out because EIA no longer lists them. 130 operable on 1 January 2026.
2. **Europe** (`import:refineries-eu`): the EEA register filtered as above, matched to Wikidata where an item exists, for aliases and a cited capacity.
3. **Elsewhere, curated** (`data/curated/refineries.json`, like oil terminals): researched one by one, starting with the refineries at the end of a mapped pipeline or beside a mapped terminal, then the largest by cited capacity. Each needs a located point and a cited capacity to be added; status starts `unknown` without a claim.

`build:curated` merges the three, curated records winning, as it does for pipelines.

**Data model.** A new asset kind, `refinery`:

```ts
interface Refinery {
  id: string;
  name: string;
  aliases: string[];
  country: string;           // ISO 3166-1 alpha-2
  point: [number, number];
  pointApprox: boolean;
  pointSource: 'eia' | 'hifld' | 'eea' | 'wikidata' | 'osm';
  operator?: string;
  owners?: Company[];
  capacity?: { value: number; unit: 'b/cd' | 'b/sd' | 'b/d' | 'Mt/yr'; asOf: string; source: PageRef };
  padd?: 1 | 2 | 3 | 4 | 5;  // US only, from EIA
  evidence: Evidence[];      // newest first; EIA's operating/idle split is dataset evidence
  pipelineIds?: string[];    // mapped pipelines that end at or start from it (by GEM endpoint, within REFINERIES.linkKm)
  terminalIds?: string[];    // mapped oil terminals that supply it, cited
}
```

Disruptions take `assetKind: 'refinery'`. The selection is `refinery/<id>`, the surface `view=refineries`, the layer `refineries` (an entry in `VIEW_LAYERS`), all behind `FEATURES.refineries` until phase 1 is done.

**Surface.** A list of cards like the storage and basin cards: the name with its flag and status, capacity as the figure ("656,000 barrels a day"), operator and country in the notes, largest first, with group by country and by status as Terminals has. On the map, a point sized by capacity (one small size when unknown), coloured by status like the terminals.

**A refinery's page.** The detail layout of every asset: the header, the status card with its evidence, capacity and its source with the date, operator and owners; then disruptions and reports, "In the news", the pipelines and terminals that serve it, and for a US refinery its region's refinery utilization (EIA weekly, by PADD, `pet/pnp/wiup`), labelled as the region's, not the plant's.

**Keeping it current.** The news scan's matching and the claims refresh take refineries as they take terminals, under the review rules of 2026-11-05: a new source on a refinery disruption in effect publishes, a status change waits for a person. The US import runs once a year after EIA's June release; a scheduled check opens an issue when a newer spreadsheet is up. NASA FIRMS fire detections at a refinery's point could later mark a story as a candidate for the scan (as a measured change does, M8), never set a status; that waits on a key and a look at false alarms from flares.

**Links to what's built.** Pipelines whose GEM end point lies within `REFINERIES.linkKm` of a refinery list it under "Ends at", as terminals do. M6's region view lists the region's largest refineries under its refinery runs, each opening its page. Home's figures stay four; refinery disruptions reach "Latest updates" like any other.

**Open for M11.** Whether OpenStreetMap points make the published file a derived database under ODbL; which Wikidata property holds capacity and how often it's referenced; whether the EEA register's INSPIRE access note limits the download; the current HIFLD layer and its date; how far EIA's 2021 shapefile has drifted from the 2026 list.

### M12 detail: shale plays

**Why.** Shale and tight rock, fractured from wells drilled sideways, are where much of the US's oil and gas now comes from: EIA's tight oil series for the Lower 48 was 9.471 million barrels a day in 2026-09, and its shale gas series 92.908 billion cubic feet a day. Yet every US province on the Basins surface says "no volumes", because USGS left the US out of its 2000 assessment. The plays fill that gap with dated, monthly figures, and give "fracking" a place on the map without a separate surface (section 4: hold further surfaces until one proves thin).

**Sources** (checked 2026-11-06; open points in `TODO-research.md`).

| Coverage | Source | What it gives | Terms |
| --- | --- | --- | --- |
| US play outlines | EIA, "Tight Oil and Shale Gas Plays in the U.S." (`eia.gov/maps/map_data/TightOil_ShaleGas_Plays_Lower48_EIA.zip`, layer `ShalePlays_US_EIA_Dec2021`, listed on `eia.gov/maps/oil-naturalgas.php` as released 8 October 2019, updated December 2021 with the Spraberry and Wolfcamp plays) | 50 polygons: play, basin, lithology, geological age, area, and the reference each outline was drawn from | Metadata: "Use limits: None (public use)"; US government work |
| US production by formation | EIA Short-Term Energy Outlook data (API route `steo`): tight oil `TOPR*` for 7 named formations, "other" and the Lower 48; shale gas `SNGPR*` for 11 named formations, "other" and the Lower 48 | Monthly, million barrels a day and billion cubic feet a day. In the release of 6 October 2026 these series end at 2026-09: history only | Public domain; `EIA_API_KEY` already in use |
| US activity by region | The same STEO data, the Drilling Productivity Report's series since 11 June 2024 (EIA's note on `eia.gov/petroleum/drilling`): active rigs `RIGS*`, wells drilled `NWD*`, wells completed `NWC*`, drilled but uncompleted `DUCS*` | Monthly, for Permian, Bakken, Eagle Ford, Appalachia and Haynesville. Also end at 2026-09 | Public domain |
| US fracking jobs (phase 2) | FracFocus, the chemical disclosure registry run by the Ground Water Protection Council (`fracfocus.org/data-download`), CSV zip of 444 MB refreshed five days a week | One disclosure per fracked well since 2011: location, dates, operator, water volume, chemicals | Download terms: "may be aggregated or combined with other datasets, but the FracFocus data may not be altered in any way". The site's terms say downloaded data "may be used without restriction". Downloading accepts them |
| Argentina (phase 3) | Secretaría de Energía, production per well on `datos.gob.ar`, unconventional wells flagged | Vaca Muerta | Not checked yet |
| Not used | EIA's regional crude and gas production (`COPR*`, `NGMP*`) | Run on into the forecast (to 2027-12) with no flag on which months are history | Left out: a forecast never shows as data |
| Not used | Enverus, Rystad, IHS well databases | Complete | Paid; ruled out |

**Rules for the data.**

- No forecast month is ever shown. STEO mixes history and forecast in one route with no flag, so the fetch keeps only the series listed above and fails if any of them has a month at or after its release month; the release date is recorded with each series.
- A play's figure is its formation's, and the page says so: seven Permian outlines share EIA's one Permian figure, Woodford's three share one. A play with no EIA formation (Antrim, Monterey, Tuscaloosa and others) shows its outline and "production not published by formation".
- Regional activity (rigs, wells completed, uncompleted wells) belongs to EIA's region, which is wider than any one outline; a play's page labels it as the region's, as a refinery's page does with its region's refinery use.
- The outlines are EIA's "general areas". Each record names where it was drawn from: papers and company maps dated 1995 to 2010 for most of the older plays, several "hand-drawn boundary around wells", and EIA itself for the large plays (Permian, Eagle Ford, Bakken, Marcellus and others), with Spraberry and Wolfcamp added in December 2021. The page gives the reference and says the outline is approximate.
- FracFocus rows are counted and summed per play and month, never edited, cleaned or republished one by one. A disclosure whose point falls outside every outline is counted as outside, not moved. Trade-secret ingredients are not shown, only job counts and water volumes.

**Phases.**

1. **EIA outlines and production** (`import:shale-plays`, manual; `fetch:shale`, scheduled with `fetch:eia`): the shapefile simplified once to `public/data/shale-plays.json`, each play tagged with the USGS province it overlaps most and its EIA formation (`SHALE.formations` in config, one entry per formation with the play ids it covers); the STEO series to `public/data/shale-production.json`.
2. **FracFocus activity** (`import:fracfocus`, monthly, manual until its size and run time are known): jobs started per play per month, and the median water volume per job, to `public/data/shale-activity.json`. Before the first download the owner accepts the terms above.
3. **Vaca Muerta**, once Argentina's licence is checked.

**Data model.**

```ts
interface ShalePlay {
  id: string;                  // 'eia-bak001', from the shapefile's ID
  name: string;                // Shale_play
  basin: string;               // EIA's basin name, as given
  provinceId?: string;         // the USGS province it overlaps most ('usgs-5031')
  lithology: string;
  age: string;
  areaKm2: number;
  formation?: string;          // key into SHALE.formations, when EIA reports one
  reference: string;           // where EIA drew the outline from
  labelPoint: [number, number];
  geometry: Polygon | MultiPolygon;
}

interface ShaleSeries {
  id: string;                  // EIA series id, 'TOPRPM'
  kind: 'oil' | 'gas' | 'rigs' | 'wellsDrilled' | 'wellsCompleted' | 'uncompleted';
  unit: string;                // as EIA gives it
  release: string;             // STEO release date, '2026-10-06'
  points: { period: string; value: number }[];  // history only
}
```

No status and no evidence: a play is an area, like a basin, not an asset that runs or stops. Disruptions don't attach to plays. The selection is `shale/<id>`; the layer `shale` (an entry in `VIEW_LAYERS` for Basins and Home's layer list); all behind `FEATURES.shale`.

**Surface.** Basins gains a switch at the end of its title row, "Provinces" and "Shale plays", as Terminals switches LNG and oil. Shale plays lists formations as cards, largest tight oil first, then gas-only ones, then plays EIA doesn't report: the formation's latest month as the figure with its unit, a 24-month sparkline, and its outlines in the notes. The summary line: the Lower 48's tight oil and shale gas in the latest month, and the largest formation's share. On the map the plays draw over the provinces, quieter than a selected province, oil-weighted and gas-weighted in two hues of the flow band's neutrals; the province outlines stay.

**A play's page.** The header with the play and its basin; the formation's oil and gas, latest month and the 24 before, labelled as the formation's; for a play in one of EIA's five regions, the region's rigs, wells completed and uncompleted wells, labelled as the region's; then the USGS province it sits in (opening it), the pipelines that cross it (`basinPipelineFocus`), area, age and lithology under Details, and the outline's reference and the series with their release under sources. A US province's page lists the plays inside it with their formation's latest month, in place of "no volumes".

**Words.** The page says what fracking is once, in an ⓘ, citing EIA's own explainer: wells drilled down and then sideways through the rock, and water, sand and chemicals pumped in to crack it open. A play is defined once, where the switch first shows it: "A play is an area where companies drill one rock layer for oil or gas." Plays are named as EIA names them. "Fracking" appears in search as an alias of the surface, so the colleague's word finds it.

**Open for M12.** Whether EIA's Bakken figure includes Three Forks, and which outlines EIA's Niobrara-Codell covers; whether any `TOPR*` or `SNGPR*` month is an EIA estimate rather than reported production, and how the page should say so; FracFocus's fields and coordinates once downloaded, and whether its two wordings of the terms (aggregated "but not altered" against "used without restriction") need a question to the Ground Water Protection Council; Argentina's licence; whether plays need a hatch rather than a fill to read over provinces.

### M13 detail: oil and gas fields

**Why.** The map follows oil and gas from the pipeline onward and starts nowhere: a province says how much USGS thought was there in 2000, not where anything is pumped today. Stories name fields (Kashagan, Sharara, Groningen, Rumaila) and the news scan has no asset to place them on. Fields are where supply starts, and the owner list behind them is the start of "who owns what".

**Source** (checked 2026-11-07, from the March 2026 release already in `data/raw/gem/`).

| Coverage | Source | What it gives | Terms |
| --- | --- | --- | --- |
| Worldwide | GEM Global Oil and Gas Extraction Tracker (GOGET), March 2026 (`Global-Oil-and-Gas-Extraction-Tracker-March-2026.xlsx`) | Field level: 7,673 units, with name, fuel, country and subnational unit, status and its year, operator, owners and parents (3,921), onshore or offshore, conventional or unconventional, basin (2,341), point (7,055) with `exact` or `approximate`, outline as WKT (1,110), and a GEM wiki page for every unit. Project level: 999 projects grouping phases or fields (Tengiz, South Pars, Shah Deniz), 795 of them with no field rows of their own (Ghawar, Karachaganak). Production by fuel and year (6,045 units), and reserves by GEM's class | "Distributed under a Creative Commons Attribution 4.0 International License", credit Global Energy Monitor |
| Not used | Rystad, Wood Mackenzie, S&P field databases | Complete, current | Paid; ruled out |

GEM includes units producing at least 1 million barrels of oil equivalent a year or holding 25 million in reserves, plus units from earlier releases; smaller fields are not on the map, and the surface says so.

**Rules for the data.**

- One item per place: a GEM project where one exists, holding the field rows it lists as its parts; otherwise the field. A project with no point of its own takes GEM's "location derived from fields" or stays off the map. No point is typed in; `pointApprox` follows GEM's `approximate`.
- GEM's status is dataset evidence dated to its status year, mapped in `mapGogetStatus` (decided 2026-11-07): operating as operating, in development as under construction, mothballed as idle, decommissioning, decommissioned and abandoned as offline, no status as unknown; GEM's word stays in the statement. Discovered, exploration, cancelled and underground gas storage units are left off the map (`FIELDS.excludedStatuses`). It's a listing, not a report, so a stopped field that rests on it alone is drawn faded (`LISTED_STOP_ALPHA`) and the page says so. Cancelled units are not imported; underground gas storage units go to the report, not the map.
- Production is shown as GEM gives it: one figure per fuel (oil, condensate, NGL, gas and GEM's other fuel names), in GEM's converted unit (million barrels a year, million cubic metres a year), with its data year and the unit's GEM page. Fuels are never added together, and a project's figure is GEM's project-level one, never a sum of its fields. Years differ field to field (2014 to 2025); the page says the year beside each figure, and the list sorts by size within a fuel without implying the years match.
- No oil equivalent. GEM's sheet and site give no factor between gas and oil (its methodology page was gone on 2026-11-07), so none is invented: a field's dot and its place in a list come from its largest oil figure or its largest gas figure, whichever is larger against the 99th percentile of the same unit (`fieldLead`, `FIELD_MARKER`). Oil is only ever compared with oil and gas with gas, and the page never prints a converted figure (decided 2026-11-07).
- GEM's project sheet gives production without a year, and some of it is GEM's own sum of the project's fields. The page shows such a figure with "year not given" (or "GEM's sum of its fields, year not given") and lists the project's fields below it with their own figures and years (decided 2026-11-07).
- Reserves are shown only as GEM's class and year say ("2P reserves, 2023"), never compared across classes or summed. Phase 2.
- Outlines (1,110 fields) are GEM's and drawn as GEM gives them, phase 2, once the point layer is settled.

**Phases.**

1. **Points and production** (`import:fields`, manual, Python standard library through `jobs/lib/xlsx.py` as `import:gem-companies` does): the tracker to `data/derived/gem-fields.json`, then `build:curated` adds cited claims from `data/curated/field-evidence.json` and publishes `public/data/fields.json`; what was skipped and why in `data/reports/import-fields.json`.
2. **Reserves and outlines**, and owners as links (through `companyHomePage`, as pipelines do).
3. **Who owns what**: an owner's page listing its fields, pipelines, terminals and refineries, from GEM's ownership tracker. Its own milestone if it grows.

**Data model.** A new asset kind, `field`:

```ts
interface Field {
  id: string;                  // 'gem-L100000312600', GEM's project or unit ID
  name: string;                // GEM's name without its "(Country)" tail
  aliases: string[];           // GEM's "Name Other" and local script
  level: 'project' | 'field';
  parts?: { id: string; name: string }[];  // a project's field rows
  country: string;             // ISO 3166-1 alpha-2; a unit across a border keeps GEM's first
  subnational?: string;
  point: [number, number];
  pointApprox: boolean;
  fuel: 'oil' | 'gas' | 'oil and gas';
  location: 'onshore' | 'offshore' | 'unknown';
  production?: 'conventional' | 'unconventional';
  operator?: string;
  owners?: Company[];
  discovered?: number;         // year
  startYear?: number;
  output: { fuel: string; value: number; unit: string; year: number }[];  // as GEM gives it
  provinceId?: string;         // the USGS province the point falls in
  gemUrl: string;              // the unit's or project's GEM wiki page
  evidence: Evidence[];        // newest first; GEM's status is dataset evidence
  pipelineIds?: string[];      // GEM pipeline starts within FIELDS.linkKm, oil to oil and gas to gas
}
```

Disruptions take `assetKind: 'field'`. The selection is `field/<id>`, the layer `fields` (an entry in `VIEW_LAYERS` for Basins and in Home's layer list, off on Home by default: 6,500 triangles would bury the disruptions), all behind `FEATURES.fields`. The production figure keeps GEM's fuel words, unit and year (`FieldOutput`); `parts` hold a project's field rows with their own figures; "pipelines with an end nearby" and a province's fields are worked out in the browser (`pipelinesNearField`, `fieldsInBasin`), like a refinery's, so they're not stored.

**Phase 1 as built (2026-11-07).** The March 2026 release gives 6,492 records on the map: 302 projects and 6,190 fields standing alone, 5,600 with a figure, 5,416 inside a USGS province. Left out: 478 discovered, 10 cancelled, 6 storage units, and 569 with no point from GEM (most of them Alberta oil sands assets), named in `data/reports/import-fields.json`. The quick filters don't count fields yet, so Home's offline count stays the cited and listed stops it was. The news scan and the claims refresh read fields since 2026-11-07 (below).

**Surface.** Basins' switch gains a third option: "Provinces", "Shale plays", "Fields" (section 4: no new surface). Fields lists cards largest first by the drawing size: the name with its flag and status, the largest fuel's figure with its year ("Oil, 365 million barrels a year, 2024"), operator and country in the notes; chips for oil, gas and stopped, and group by country and by status as Terminals has. The summary line counts what's on the map and says GEM's threshold. On the map, a point sized by oil equivalent (one small size when GEM gives no figure), coloured by status like the terminals, with oil and gas told apart the way the pipelines tell them; under the pipelines' halos, so the chokepoints still read first.

**A field's page.** The detail layout of every asset: the header with fuel and onshore or offshore; the status card with its evidence; production, one row per fuel with its year, citing the GEM page; operator and owners; then disruptions and reports, "In the news", "Pipelines starting nearby" (a distance from a GEM line's start, and the page says so, as refineries do), the USGS province it sits in, and for a project its parts. A province's page lists its largest fields, with the year beside each figure.

**Keeping it current.** GEM releases the tracker about once a year; the import runs by hand after a release, and a weekly check (as `check:eia-refineries`) can open an issue when GEM's download page names a newer one. The news scan matches "<name> field" and the project's name, only for the `FIELDS.newsLargest` largest plus any with a disruption or claim, and names that are also common words go in `NEWS.weakTerms`. The claims refresh searches fields with a cited claim, as for LNG and refineries. A new source on a field disruption in effect publishes; a status change waits for a person (2026-11-05 rules).

**News and claims (built 2026-11-07).** The news scan takes the `NEWS.fieldsLargest` (120) largest fields, oil against oil and gas against gas, plus any with a disruption or a cited claim. `fieldTerms` (`jobs/lib/news.ts`) drops GEM's description from a name ("Kashagan Oil and Gas Field" is Kashagan) and gives a project its fields' names. "<name> field", "<name> oilfield" and "<name> gas field" match alone. The name by itself needs an energy word in the headline and at least `NEWS.fieldWeakMinLetters` letters. Names two fields share, GEM's US company aggregates ("Wattenberg - Noble") and `NEWS.fieldDropTerms` (companies and crude grades: Heritage, Murban Bab) get no terms. "Output", "drilling" and "oilfield" now count as energy words. The claims refresh searches fields with a cited claim in `data/curated/field-evidence.json`, as for refineries. The first claim is Groningen's closure by law (Offshore Technology, 17 April 2024), skipped by the weekly search as a lasting stop.

**Open for M13.** Whether 6,500 points need clustering on a phone; how a unit across a border shows its country (GEM lists both; the first is kept for now); whether the news scan's matching of short field names needs more weak terms than refineries did; whether the quick filters should count fields, and how, without filling Home's offline list with GEM listings; and the 569 units GEM gives no point for.

### M14 detail: crude production by country

**Why.** The oil origins surface answers where a country's imported crude comes from. Most countries' oil comes from home, and the largest moves in supply this year happened at the wellhead, where nothing on the map measures them: the Hormuz closure shows on the chokepoint as fewer tankers, but not as Saudi Arabia, Iraq, Kuwait, the UAE and Qatar cutting output (Kuwait from 2.66 million barrels a day in February 2026 to 0.57 in April, in EIA's figures). Production by country closes that gap and gives the M13 fields a total to sit inside.

**Source** (checked 2026-11-07 through the API).

| Coverage | Source | What it gives | Terms |
| --- | --- | --- | --- |
| 218 countries | EIA International Energy Statistics, API v2 `international`, product 57 (crude oil including lease condensate), activity 1 (production), unit TBPD (thousand barrels a day) | Monthly for decades (714 months for Saudi Arabia); latest month 2026-06 on 2026-11-07, so four to five months behind. Also product 55 (crude, NGPL and other liquids) and 58 (NGPL) | US government work, public domain; credit EIA. Same `EIA_API_KEY` |
| Gas, by country | Same API, product 26 (dry natural gas) | Annual only, latest 2024 | Same |
| Not used | JODI-Oil (production by country, monthly) | Production as countries report it | Its permission is still pending (M10); not added while it is |
| Not used | OPEC MOMR secondary sources, IEA Oil Market Report | Monthly, current | OPEC's tables are PDFs for its members only; the IEA's are paid |

EIA flags some values (`dataFlagId`): 5 "rounds to zero", 10 "derived using STEO estimation methodology". A value flagged 10 is shown with "EIA estimate"; flags 1 to 4 and 6 mean no value and are dropped. EIA's international monthly series carries no history or forecast marker of its own; the job keeps months up to the API's `endPeriod` and never later than the month before the run.

**Rules for the data.**

- Crude including lease condensate (product 57) is the figure, because it is what pipelines, terminals and refineries in the map carry. NGPL and other liquids are left out of it, never added in; the page says so. EIA's "total petroleum and other liquids" is not used.
- One unit throughout: thousand barrels a day as EIA gives it, shown as million barrels a day above 1,000 ("7.29 million barrels a day"). No conversion to tonnes.
- A country is compared only with itself: the latest month against the same month a year earlier and against its own 12 months before. Countries are ranked by the latest month's volume, never by change.
- The data is months old, so it never goes into Home's measured changes (`MEASURED_CHANGES.maxAgeDays` is 14). The latest month is always written beside the figure.
- A change is described, not explained: "down 38% from a year earlier". A cause appears only where a disruption in `data/curated/disruptions.json` covers that country's fields or terminals and the page links it.
- Countries EIA covers but reports as zero for the last 12 months are left off the list and the map, and counted in the note.

**Data.** `fetch:eia-production` (scheduled with the other EIA fetches, every 6 hours, a no-op between releases) to `public/data/crude-production.json`:

```ts
interface CountryProduction {
  country: string;                 // ISO 3166-1 alpha-2, from EIA's alpha-3
  unit: 'thousand b/d';
  series: { period: string; value: number; estimate?: boolean }[];  // monthly, 36 months to the latest
  latest: string;                  // 'YYYY-MM'
  sourceUrl: string;               // EIA's page for that country
}
```

36 months keeps the 24-month line and a year-earlier comparison for every month on it. Countries EIA has no ISO code for (regions, "Former USSR") are dropped and counted in the meta.

**Surface.** The oil origins surface is renamed Origins (decided 2026-11-07): it already holds gasoline, diesel and jet fuel for the US regions, and with production it covers home and abroad, so "oil" and "imports" each say too little. The rail, the page title, the link preview's kicker and the phone's More list follow; the URL keeps `view=origins`. It gets a switch at its top, "Imports" and "Production", as Basins has. Production lists countries largest first: flag and name, the latest month's volume with its month, the change from a year earlier, a small 24-month line. On the map, the countries layer takes the change from a year earlier on a diverging scale, the same one storage uses against its own year (`countryMode: 'production'`), and grey for countries with no figure. The world total is EIA's own world row, not a sum of countries.

**A country's page.** A "Crude production" section above "Where its crude comes from": the latest month, the change from a year earlier, the 24-month line, the EIA series link; then "Largest fields" from M13 (the five largest by oil figure, each with its year), linking to their pages, and the note that GEM's fields and EIA's total are different sources and years and are not meant to add up. No share of supply (production against imports): imports come in tonnes from Eurostat and by weight or value from UN Comtrade, and turning tonnes into barrels needs a density per crude that no source here gives. Only the US has both in barrels; its share waits until it can be shown for more than one country.

**Phase 2.** Gas production, annual, on the country page beside storage, labelled with its year. Refined product output by country is not in EIA's monthly data and is not planned.

**Open for M14.** How EIA arrives at its 2026 monthly figures for the Gulf producers, which carry no estimate flag on 2026-11-07 while the producers publish little; whether JODI-Oil comes in if JODI agrees.

## 12. Working notes for Claude Code

- Read this spec fully before starting. Build milestone by milestone and stop for review at the end of each.
- Never fabricate statuses, capacities, flows or URLs. If something can't be sourced, use `unknown` and list it in a `TODO-research.md`.
- Keep transforms pure and tested; keep thresholds and constants in `src/lib/config.ts`.
- Prefer small, readable modules over abstraction. This is a personal tool.
- Inspiration, not a template: [World Monitor](https://github.com/koala73/worldmonitor) (AGPL-3.0) is a useful reference for data patterns. Do not copy its code or curated data files; go to the original sources.

## 13. Open questions

- Which basemap provider (OpenFreeMap or Protomaps) gives the cleanest minimal style?
- Dark and light are both built; which should be the default when the system has no preference?
- `STALE_AFTER_DAYS`: is 30 the right default for curated evidence?
- M6 decided: shares over the trailing 12 months; the 300 largest US cities in search; refined fuel from other regions left out of the first version.
- M7 decided: the region view opens on gasoline; distillate is labelled "Diesel and heating oil".
- M9 decided 2026-10-31: GDELT and Google News RSS, falling back to GDELT alone when Google News fails; every 12 hours; a new source from a trusted domain on a disruption in effect is committed without review and marked as unreviewed on the page.
- M10 decided 2026-11-01: storage and fuel origins return once they reach past the EU and the US, on the sources in M10; fuel origins becomes country-first with the US regional view kept underneath; the phone bar gets a More slot rather than an off-canvas menu.
- M11 proposed 2026-11-05: refineries in three phases (US from EIA, Europe from the EEA register, the largest elsewhere curated), capacity only when cited, behind `FEATURES.refineries` until the US is done.
- M12 proposed 2026-11-06: shale plays inside the Basins surface, free sources only (EIA outlines and STEO history, then FracFocus counts, then Vaca Muerta), no forecast month ever shown, behind `FEATURES.shale`.
- Later: story placement beyond assets (company, then place, then country), and matching companies to assets via GEM's ownership tracker.
