# Handoff: read this first

**Last updated:** 3 November 2026, about 16:35 UTC, by the Claude Code session on branch
`claude/project-thread-b55ubz` (tell a friend; see Recent work).
Also on 3 November: `claude/project-thread-5spo7d` (fit to the free plans; see Recent work), and
`claude/project-thread-bbr97i` (calls graded at full time, and a hand-typed score showing at once;
see the 3 November entries under "Other things in flight" and below).

**Keep this file current.** The owner may move the work to a different coding agent or account
at any time. Whoever is working updates the "Right now" section and the checklist after every
meaningful step, and commits it with that step, not at the end of the day.

---

## Right now

### The engine audit (owner, 26 November 2026): calls follow the market; the analysis is not contextual

Owner, after Lille 2-1 Bayern (our call: Bayern win or draw at 1.17, with Kane, Olise and Díaz out):
the engine is not contextual, it is biased to chance creation, and the call ignores the analysis.
What the audit found (scratchpad `audit/`; data from the public API, kick-off files as stored):
- **The call is the bookmakers' number.** `model_prob` equals the consensus (0.8367); our own
  injury-adjusted model had Bayern avoiding defeat at about 64%. `config.confident.source` is
  'consensus'; our model only blends on goals markets. The injuries change our model and the
  write-up, and nothing in the decision.
- **The write-up is ranked, not reasoned.** `narrate/insight.ts` weights the chance-creation reads
  90 to 98, above almost every lookup; facts are scored one by one, never connected ("their chance
  creators are out, so that record does not apply").
- **Last 200 settled calls (3 to 26 November):** 81.8% landed against 82.4% priced: no better than the
  market. Read loss by loss (34). Checked on all 372 finished matches still holding a kick-off file
  (the favourite, did it win / avoid defeat, against its price): own-model disagreement, absence size
  and competition type show no stable signal (a cup-and-disagreement pattern in the calls, 71%, was
  92% across all matches: noise). Heavy rotation (3+ changes to the favourite's expected eleven)
  looked strong (71% vs 86% priced, 35 matches) but is not monotonic and flips between halves on 55
  confirmed line-ups: not shipped. Red cards on the backed side: 56% (in-match, not fixable).
- **Provider audit (OpenAPI at sports.bzzoiro.com/api/schema/; probe run 45854050918):** on the free
  plan, `/events/{id}/player-stats/` (per player: xG, xA, key passes, big chances created,
  progressive carries, crosses, opposition-half passes, touches, rating, and more), `/stats/`
  (shot map with situation and body part, momentum, average positions, xG by minute), `/lineups/`
  (confirmed elevens stay after the match, with `unavailable_players` and reasons), `/heatmaps/`,
  `/commentary/`. Only bookmaker names are paid.
- **Now collecting:** `history:deep` (`engine/src/deep.ts`, table `match_deep`): elevens, formations,
  who was missing, and per-player numbers for each finished match, two requests a match, once. In
  the ratings workflow (600 a run, reserve 3,000); first run 45854495771: 392 of 400 read. `lab:dump`
  now writes `lab-deep.json.gz` beside the history.
- **Next:** once a few thousand matches are in, test rotation (actual eleven against the usual one)
  and missing creators (their share of the side's xG + xA) on the A / B / C split; rebuild the
  write-up as a chain (situation, how each side makes its chances and who drives it, what changes
  with who is missing, the matchup, the verdict), and have the call follow it.


### The analysis as an argument (owner, 28 November 2026)

The owner: the write-up is "biased towards chance creation... who created the chances, why, what
changes". The writer used to get the eighteen heaviest facts in one list, and the chance-creation
reads weigh 96 to 99, so they led nearly everything, with nothing joining them to the team news.
- **Every fact has a step** (`PubFact.topic`, set in `pubFacts`): situation, play, people, missing,
  conditions, luck. `narrate/chain.ts` hands the writer the facts in that order, with a cap per step
  and per side (situation 8 / 4, play 4 / 2, team news 6 / 3, the rest 3 / 2), so no one kind of
  fact can fill the brief and both sides are in every step.
- **Facts that join the others** (`linkFacts` in `facts.ts`, from the player profiles' tags): a
  side's run of making the better chances "came with" a top scorer or creator who is out, and stops
  leading (the deciding line built on it is dropped); a missing top scorer, creator, first-choice
  keeper or the defender holding the back line is said for what it takes out; a fit top scorer or
  creator missing from a confirmed eleven is said (Caen at Saint-Omer, LASK at Bodø). Facts only.
- **The prompt** (`buildAnalysisPrompt`) is now SETUP (both sides: what it means, the state they
  are in), HOW (how each side makes chances, who makes them, what the team news changes), CALL (the
  matchup, the bet named, and the honest case against it). "Be fair to both sides" is a rule. The
  preview prompt follows the same steps.
- **The paragraph from the reads** (`rescue.ts`) opens on what is riding on it (table, stakes, a
  derby) and picks up the links, which carry a lean.
- **Tables:** the writer's table line now skips cups and league phases, as stakes does (Lille were
  "35th, in the bottom three" of a Champions League phase).
- Checked on the stored kick-off files of the November losses: Lille v Bayern now leads on Kane and
  Olise out; Villa v Sunderland on Sunderland 19th without Brobbey and Xhaka; Cardiff v Preston on
  Preston bottom and Lang not in their eleven.

### The lost calls, researched (owner, 27–28 November 2026)

The owner: "research most lost matches like an actual analysis... we have been on the decline". All 17
losses from 20 to 27 November were researched from previews, match reports and team news (four
research passes; reports in the session, sources cited per match).
- **The decline is one week.** Settled calls: W45 49 of 58 landed (46.9 priced), W46 29/33 (28.2),
  W47 57/72 (59.4), W48 14/21 (17.6, about two standard deviations short). Over all 184, 152 landed
  against 148 priced. Of the 17 losses, about seven were plain luck (Hull's red card at 89' and two
  stoppage-time goals, VAR at Slavia, Brest's keeper, a 30-yard winner at Cluj, City's ruled-out
  goal); the rest had public warnings (Bayern without Kane and Olise, Caen rotating at an amateur
  side, Preston improving under Alexander, Valencia's defence under Aguirre, Alavés strong at home).
- **None of those warnings beats the price across all matches.** Tested on the 377 finished matches
  with a kick-off file and a 1X2 price (favourite wins, and avoids defeat, against its price): opponent
  under a new manager, opponent improving under one, favourite without a win in four, favourite poor
  at the venue, two or more attackers out, a big share of goals out, opponent in or near the drop
  zone. The largest is 1.8 standard deviations on 13 matches. Our own model disagreeing with the
  price does not predict losses either (flat at every threshold, 187 calls). So the call rule is
  unchanged: the bookmakers already price team news and form, and a rule built on 17 losses would
  be fitted to them.
- **What was wrong is the analysis, and that is fixed** (all in the write-up and the factor notes;
  no rate moved except the bounce lift on a side going backwards):
  - The case for a bet on a side counted good news for the opponent as support (Pogoń "covering the
    line" because Śląsk's new manager was lifting them). `sideOriented` in `narrate/compose.ts` turns
    the opponent's claims round and leaves out claims about neither team.
  - The paragraph built from the reads when the writer is out of allowance did not know the call and
    ended "Troyes should have the better of it" above Le Havre +1. `fromReads` now takes `callNeed`:
    a cushioned bet says what the cushion is for; a bet needing a win the reads argue against goes
    to the grammar.
  - "Nothing much riding" for sides bottom of the table and second in the title race: the season
    states only switch on late, so every November match was mid-table. `tableLine` in
    `context/stakes.ts` says where a side sits (top, a few points off it, bottom, in or just above the
    drop zone). The writer's facts never knew `european_chase`; they do now.
  - The manager read said "an early lift usually fades" whatever had happened. The provider leaves
    `delta` null beside before and after; it is worked out now, and the note and the writer's fact
    say whether the side is picking up more or fewer points since he came. A side going backwards in
    the first games gets no bounce lift.
  - The reverse fixture note now says who won it (Sepsi had beaten U Cluj), and replaces "the last
    meeting finished 1-0" when both would be said.
  - Absences name the players and say when forwards are out together, in place of "none of them
    central" (Athletic without both centre-forwards; Valencia's suspended captain).
- **Not fixable from here:** stale absence data from the provider (Aubameyang listed out and
  playing). The rotation and missing-creator tests wait on `match_deep` (above).

### The engine's rule, tightened (20 November 2026)

The owner asked for rounds of iteration until the engine is genuinely better
than its best. `lab:dump` (pg.yml) writes the lab's whole finished-match
history as a one-day artifact (5,923 fixtures, 13 August to 20 November), so
studies run locally in seconds against the real lab code. The judge is the
same A / B / C date split as `lab:tune`, plus 2,000 resamples of the newer
half's days, plus two-week windows.

Five rounds were tried. What lost or added nothing: our own ratings or the
provider's model agreeing, recalibrated and learned probabilities (both made
twice the calls and did worse), money since the open (steam and drift),
minimum book counts, higher floors alone, growth or EV ranking, price caps,
the diversity cap, and league-rank floors.

What held in all three periods, and is now live (`config.confident`, with
`PROD` in `lab/tune.ts` to match):
- The price at or above the sharp book's fair price (`minSharpEv` 0, was
  -0.01).
- No double chance (`excludeMarkets`).
- No Asian handicap at +1.5 for the backed side (`excludeBackedLines`, new;
  `excludeBackedLines` in the lab's Policy). Production had lost on it in A,
  B and C.

| | landed (A / B / C) | return a call (A / B / C) | a day |
|---|---|---|---|
| before | 86.6 / 82.0 / 88.2% | +2.5 / -3.1 / +4.4% | ~15 |
| now | 86.5 / 83.9 / 90.2% | +2.6 / -1.0 / +6.4% | ~14 |

Ahead on return and on landing in 100% of resamples of B+C (+0.8 to +3.6
points a call). The caveat: B and C were looked at while choosing, so the
proof is the games after 20 November. Re-run `lab:dump` and score only those
(the scripts are in the session's scratchpad: `bench.ts`, `r1`..`r6`). The lab
returns use the best price across books, so they read higher than the
published record, which uses one quoted book.

### Plain picks, plain words, three-paragraph analysis (owner, 21 November 2026)

- **Common bets first.** Most readers do not know what a handicap is. The lab
  (rounds 7 to 9) found that dropping handicaps cuts the board to about four
  calls a day, landing 82 to 84%, because most 78%+ chances at a fair price are
  handicaps. So `config.confident.preferCommon` (0.03) prefers a result, goals,
  corners or cards call that is within three points of a handicap. That moves
  handicaps from 72% to 68% of calls at no measurable cost. The live
  `rankConfident` and the lab's `ranked` share `preferCommonFirst`.
- **No goal-margin handicaps (owner: "cut handicap picks to the least").**
  `config.confident.maxHandicapMargin` (0.5): an Asian handicap is called only at
  -0.5, 0 or +0.5 for the backed side, which read as "to win" or "to win or
  draw"; never +1, +2 or -1.5, and never a three-way handicap. Lab round 11
  (A / B / C), against the rule before:

  | | a day | landed | return a call |
  |---|---|---|---|
  | before | 15.5 | 86.1 / 83.5 / 90.2% | +2.4 / -1.4 / +6.4% |
  | now | 7.1 | 83.5 / 80.7 / 87.3% | +1.6 / -2.6 / +5.7% |
  | no handicaps at all | 3.6 | 82.5 / 77.3 / 87.7% | +0.6 / -6.3 / +7.4% |

  That is the cost, said plainly: about three points of landing and half the
  board. Lower floors to win the volume back cost more landing than they gave.
  The mix now: level-line "to win" 23%, two or more goals 20%, draw no bet
  16%, "to win or draw" 11%, corners 10%, match result 7%. Locked by
  `engine/test/handicap-limit.test.ts`, live and in the lab's `PROD`; loosening
  it is the owner's decision.
- **Bet-slip terms (owner, later the same day).** Names are the slip's own:
  "Under 3.5 goals", "Over 9.5 corners", "Atlanta draw no bet" (also the level
  handicap), "Atlanta double chance" (also +0.5; win or draw), "No draw (double chance 12)" for either side to win, "Atlanta to win" (also -0.5), and
  "Atlanta +2.0" for any older margin handicap. The engine's writer uses the
  same names (`plainCall` in slate.ts calls `describe`), and its no-decimals
  rule allows the bet's own line (`quotesPrice`). The offside-voice skill
  records the exception.
- **Plain words.** A pick's main line is its plain name: "Argentina to win",
  "Two or more goals", and for a handicap `handicapName` in
  `public/js/lib/markets.js` ("Jordan not to lose by three or more", "Jordan
  to win by two or more"). Under it, small, is "On the coupon: Asian
  Handicap, Jordan +2.0", so the bet can be found. It is left off where the
  plain name already says it all (match result, goals, both to score). The
  Worker's pages use the same names.
- **Won and lost** everywhere, on the site and on the SEO pages (was landed and
  missed).
- **The writer** (`writeAnalysis` in `engine/src/narrate/write.ts`). A match
  with a call gets three labelled paragraphs, CALL / HOW / ONLY: the bet and
  why; how the game goes to produce it; and what most previews miss, with
  what would sink it. There is no warm-up preview and no separate `why`. It is
  stored as the narrative with blank lines between paragraphs, which the
  match page draws as separate paragraphs. It never quotes a price, because
  the price moves after writing (a page showed "odds of 1.12" beside 1.09).
  Cached under `narr3:`, so today's calls are rewritten. Matches with no
  call keep the one-paragraph preview.
- **Retired players.** A predicted starter who is on none of the side's last
  four team sheets in our match reports (starters and substitutes, 18
  months) is taken off the projected eleven (`pruneUnpicked` in
  `context/xi.ts`, called from `gather.ts`). Argentina's projection still had
  Messi; he is on neither of Argentina's last two sheets.

### The site is free (owner, 17 November 2026)

The owner's new direction: a completely free product with no premium tier,
paid for by tidy, restrained ads (Google AdSense) rather than memberships.
Accounts stay, but only as a nice-to-have: every call, the analysis and the
slip must be usable without one. **Never bookmaker affiliate links or
bookmaker deals of any kind; the owner said "never ever".**

What has changed so far:

- `FREE` in `worker/src/d1read.ts` opens every read for every reader. The wall
  code is still there, and setting `FREE` to false brings it back; the wall's
  own tests run with it off. `public/app.js` has the matching `FREE`:
  `isMember()` is always true, the front page is the dashboard for everyone,
  `#/pricing` and `#/checkout` go home, there are no promos, and no lock boxes
  are drawn.
- Nothing can be bought. `/api/pay/checkout` and `/api/pay/charge` answer 410,
  and `/pricing` redirects (301) to `/`. Whop renewals for memberships
  already held are not cancelled yet; that is the owner's call.
- Speed: on a free site, public reads go without the token, so every reader,
  signed in or not, gets the edge copy and the head's preloads. Signed-in
  reads used to bypass both and go straight to D1.

- Whop renewals: `whop:stop` (engine/src/whopstop.ts) counts the memberships
  still set to renew, and with the argument `confirm` stops each one at the
  end of its paid time. On 17 November there were 3 in all (1 cancelled, 2
  expired), none renewing, so nothing needed cancelling.
- Nothing needs an account now. Following works signed out: the list is kept
  on the device (`ow.follows`, listed in the storage notice) and moves onto
  the account at sign-in. "Today's free call" is now "our surest call today".
  The international-break note and the big-moment cards no longer open over
  the page by themselves; the note waits as its chip. Signing in on a new
  browser now signs out the oldest only past ten devices
  (`maxDevices()` in auth.ts; it was two, to stop shared memberships).

- Colour and layout pass, first round (17 November): win and loss are now
  teal-green `#2dd4bf` and coral `#f45d64`, so red-green colour-blind readers
  can tell them apart (the old pair simulated to near-identical olives).
  Violet text uses `--floodlight-ink` (`#a996ff`), because the fill colour
  failed 4.5:1 on raised surfaces, and `--chalk-3` is lifted to pass
  everywhere. 70 hard-coded rgba colours in base and components now come
  from the tokens. The all-caps tracked labels and middle-dot fact strings
  (results, tags, the book name) are sentence case. On phones the footer
  drops its "This week" and "Next up" columns, the header says "1 live", and
  the floating break chip is gone.

- Front page on phones: the open calls are drawn again straight after the
  day's tally (`openCallsHTML`, `.home-calls-top`; the side column's copy
  hides below 1040px), and the masthead's match centre (countdown, table,
  meetings) is hidden below 680px. Results: each card shows the score, the
  call and one line on how it finished; the scorers, the post-mortem and the
  reason we gave sit behind one tap (`.recap-more`). The phone page went from
  about 13,200px to 9,400px.

- Adverts, built and switched off (17 November). `public/js/lib/ads.js`
  draws hidden markers (`adSlotHTML`) and fills them only when
  `ADSENSE_CLIENT` and `ADSENSE_SLOT` in `worker/wrangler.toml` hold real
  AdSense ids (`adsConfig` in index.ts checks the format). The places are
  home after "Next up"; board after the 2nd call group and the 2nd and 6th
  other groups; results after the 2nd and 5th day; fixture after the call
  panel and at the end. All are below the first screen, labelled
  "Advertisement", reserving 300px, and they close up when unfilled.
  `/ads.txt` is served once a publisher is set. The privacy and cookie
  notices describe Google's adverts.
- To switch adverts on: the owner applies at adsense.google.com with
  offside.win, then (1) turns on the European regulations message in
  Privacy & messaging (Google's certified consent tool; needed for UK and EEA
  readers), (2) under Blocking controls, keeps "Gambling & Betting" blocked
  (never a bookmaker), and (3) creates one responsive display unit. Put the
  `ca-pub-` id and the unit id in wrangler.toml and deploy.

### Fitting the Workers free plan (17 November 2026)

The paid Workers plan lapsed. On the free plan the limits that matter are
100k requests/day, 10 ms CPU per request, 5M D1 rows read/day, 100k rows
written/day and 500 MB per database. `npm run cf:usage` (pg.yml `cf:usage`)
reads the live numbers and the top statements by rows read.

Before this fix, reads ran at 8 to 14 million a day. Two-thirds of that came
from `getPicks`: its summary counted every pick on each request, and its list
had no `(kind, kickoff)` index. What changed:

- The summary is kept in kv `picks:summary` for ten minutes
  (`pickSummary` in `worker/src/d1read.ts`). `settle.ts` deletes the key after
  any settle, so the count updates straight away.
- New indexes in `schema.sql` (deploy applies them): `pick_kind_kickoff`,
  `pick_kind_settled`, `schedule_home_team`, `schedule_away_team`.
- `getLeagues` seeks each tracked league's next game, so it no longer scans
  the whole schedule.
- `clubSeasonStart` (`engine/src/context/players.ts`) reads one row per side
  instead of every game the club has played.

Still open:

- Re-run `cf:usage` after a day to confirm reads are under 5M.
- ~~The DB is 377 of 500 MB and growing (probably `image`).~~ It was, and it filled: see below.

### The database filled up (found 11 December 2026)

From about 6 December every write to D1 failed with `Exceeded maximum DB size`: the slate, settle,
ratings and the deploy's board check all went red, and the site published nothing for five days.
`cf:usage` now sizes every table: `image` held 3,648 share cards (`og/<id>.jpg`, about 80 KB each),
300 of the 500 MB, because the cards run forgot old cards in its manifest but never deleted them.
Fixed: `pruneCards` (`engine/src/cards/sync.ts`) deletes, on every cards run, the cards untouched
for three days whose match is off the board (a late share gets `/og.png`). After the first run the
database was 195 MB. The rest: `fixture` 68 MB, `market_snapshot` 62 MB, `pick` 18 MB, `kv` 11 MB,
`match_deep` 4 MB. Also new: index `pick_fixture_kind`, because the board's lookup of calls by
fixture was scanning every confident call and reads were touching the free 5M a day.
- Re-run `cf:usage` now and then; anything that keeps rows for ever needs a prune like the cards'.

### Ad test: lead events for Whop Ads (3 November 2026, branch `claude/project-thread-p7u2m5`)

Whop Ads would not run a leads campaign on the homepage because the pixel had never sent a `lead`.
`public/app.js` now sends, only with the reader's yes to ad measurement: `lead` when an email is
typed in for a sign-in link (or on a brand-new account's first sign-in, which covers Google), and
`complete_registration` on a new account's first session (`since` under 30 minutes). No email or
name goes to Whop; `event_id` is `lead_<16 hex of sha256(email)>` and `reg_<account id>`, so repeats
count once. The privacy and cookie notices say so (`legal.js`, regenerated `privacy.html` /
`terms.html`, UPDATED 3 November 2026). The pixel still loads only after consent, so Whop sees
nothing from a visitor who ignores the notice. Checked in Chromium against the local server: both
events queue with consent, nothing loads without it.

### Stage 1 is live: the public site runs on Cloudflare D1

Since about 02:20 UTC on 7 October the site reads from D1 and the engine writes to it (PR #154,
merged as 4cd3684; deploy run 37561380007 passed, including its own health and board check).
Checked by hand afterwards: every public `/api/*` endpoint answers 200 from D1, the engine door
answers 404 without its key, and `#/`, `#/board`, a match page, `#/results`, `#/leagues` and
`#/slip` render clean at 390px and 1440px (ui-verify `check.mjs`). The first D1 slate
(run 37561498163) wrote its first pass through the Worker at 02:24.

Not working until stage 2, by design: sign-in and accounts (Supabase Auth is still blocked),
membership and Whop payments, the admin dashboard and support tickets, team photos and share
cards (still in Supabase Storage, to move to R2), and the Worker's crons (Whop sweep, pulled-call
alerts, goodwill), which still call Supabase and fail quietly. Members' calls show locked to all.

**Next: stage 2** (checklist below). Supabase keeps the 6 accounts; the export artifacts
(runs 37557342873 and 37560985337, kept 90 days) hold them too.

### Stage 2: accounts, payments and the rest, on D1

**Part 1, sign-in (live since about 11:50 UTC on 7 October, PR #155):**
- `worker/src/auth.ts`: email link (`POST /api/auth/link`, one use, one hour, 5 an hour per
  address, 300 an hour site-wide), `POST /api/auth/verify`, `POST /api/auth/google` (ID token
  checked against Google's keys, `GOOGLE_CLIENT_ID` and the nonce), `GET /api/auth/me`,
  `POST /api/auth/signout`. Sessions are random tokens stored as SHA-256 in `auth_session`,
  60 days, extended while used; the 10-minute cron clears spent ones.
- Reads are member-aware: `rpc()` turns the bearer token into a `Viewer` and `d1read.ts` takes
  `member` from it. `get_account` and the account settings (`worker/src/profile.ts`) run on D1.
- Front end `public/js/lib/auth.js`: no Supabase SDK; session in `ow.session`; old `sb-*` keys
  cleared on load. Email links land on `/?signin=<token>`, redeemed by a POST from the page.
- `db:accounts` (pg.yml) copied the 6 Supabase accounts into `account` with their ids:
  run 37616517389, 6 accounts, 5 with Google, no membership without an account.

**Part 2, everything else (branch `claude/amazing-galileo-isfeue`, see the PR after #155):**
- `worker/src/paydb.ts`: record_entitlement, revoke_entitlement, stop_entitlement_renewal,
  record_payment, revoke_membership, consent, plans, kv, account deletion. `pay.ts` uses it
  whenever `DB` is bound: checkout, the Whop webhook, the 10-minute sweep, confirm, renewal.
- `worker/src/jobsdb.ts`: goodwill (credit, Whop applied, noted, ended) and pulled-call alerts.
- `worker/src/admindb.ts`: every admin_* function and support_inbound; `admin.ts` and
  `support.ts` call it through their one database helper.
- `worker/src/account.ts`: deleting an account on D1 (stops Whop first, as before).
- Pictures: share cards and team photos go to D1's `image` table (base64) through the engine's
  door (`engine/src/images/store.ts`), served at `/og/<id>.jpg` and `/img/<path>`. Nothing on
  the site reads `team_shot` today; the cards are what readers see.
- The Supabase code paths are still there, used only when `DB` is not bound (the older tests run
  them). Remove them with the rest of Supabase at the end of stage 2.
- Tests: `worker/test/stage2.test.ts` (10, on a SQLite from `schema.sql`, with any call to
  Supabase failing the test) and `worker/test/auth.test.ts` (10). Shared helper `worker/test/d1.ts`.

### The earlier calls back on the results page (owner, 7 October)

The owner asked for the calls made before the 6 October record reset to show again. `record:reset`
now runs on D1 (`undo-dry` counts, `undo` puts the archived pick, pulled_call and slip rows back),
and `pg.yml` runs engine commands against D1 (`db:export` and `db:verify` still use Postgres).
Share cards were redrawn under a new kv key (`cards:keys:d1`), because the old key listed cards
that only existed in Supabase Storage.

### Landing page rebuilt (7 October, branch `claude/amazing-galileo-isfeue`)

The owner called the landing page "vibe coded". Rebuilt as a sport section: dateline, two-line
headline ("Football predictions, argued properly."), today's free call as the lead story, sections
divided by hairline rules, the record as a results table with Landed/Missed in words. Gone: the
glowing day shout, the stadium photo and scrim, the slam-in animations, the ticket card with the
gradient band, the filled W/L squares (three times over), the giant stat numbers, the coloured card
edges. Copy in `public/js/lib/front.js`; styles in the landing block of `components.css`.
Then, on the owner's word: the offer bar with its countdown no longer runs for deals and trials
(only a plain notice can be a bar; offers still show in the popup and at checkout,
`runPromos` in `public/js/lib/promo.js`), and the footer's four stat tiles are gone.

### Depth behind every header (7 October)

The landing page has its stadium photograph back (low, under a scrim heaviest where the words
are, no tint). Every other page header gets a layer too (`headDepth` in `app.js`, styles `.ph-bg`
in `components.css`): a competition page shows the ground of its next game and its crest, large
and faint; a player page its club's crest; the results page the ground of the latest match played;
every other page the ground of today's biggest game. Pages with their own masthead (a match,
the members' front page, the landing page) are left alone.

### Champions League a step above, faster ball, landing depth (7 October)

- **Champions League night** (`body[data-comp="ucl"]`, set in `finishRoute` for league 7 and its
  matches): the page's tokens move to the competition's ultramarine (scoped block in `tokens.css`),
  a fixed star field with a slow twinkle sits behind everything, the competition page gets the
  star ball behind its title (`headDepth`), and UCL games are set apart in any list (night block,
  star by the name: `.league-block.comp-ucl`, `.row.comp-ucl`). A UCL free call puts the night and
  the ball behind the landing header.
- **Ball speed:** first paint is `brand/starball-480.webp` (52KB, was the 205KB still); the full
  still only where WebGL is missing; the shader compiles when the browser is idle; on 3x screens
  it starts at 2x and steps up (`comptheme.js`, `starball.js`).
- **Landing depth:** the ground moves at a third of the scroll speed (`landingDepth`), drifts
  slowly closer, a floodlight falls from the top right, the edges fall into the dark, and the
  lead card is frosted with a deep shade.

### Heroes and the ball, second pass (7 October)

- **Ball smoothness** (`starball.js`): at most 1.5x density on touch screens and 2x elsewhere,
  the box measured on resize rather than every frame, 30fps on phones and 60 elsewhere, and
  sharpness only ever stepped down (it used to flip up and down, which showed as a jump).
- **Masthead** (front page and match pages, `.hero`): the kick-off is a line of type in the figures
  face (no dark box), form is coloured letters (no filled squares), the match-centre labels are in
  sentence case. Match pages now show the match centre (countdown, table, meetings) beside the
  tie on desktop, before kick-off.
- **Sign-in:** two columns on desktop (why, then the form on a frosted panel), no handwriting.
- **Champions League page:** `nightHTML` under the title: the countdown to the next night and
  its ties in kick-off order.
- **Landing:** taller header with the content centred; the free call's countdown on its own line.

### What happened: Supabase blocked the project

Since the night of 6 to 7 October 2026 (between 21:10 and 00:58 UTC), every request to the site's
data has failed. Supabase answers `402 exceed_egress_quota`: the project used more than the free
plan's 5 GB of transfer for the month, and Supabase restricted it.

- **Blocked:** Supabase's REST API (PostgREST) and Auth (GoTrue). The Worker reads everything
  through these, so every `/api/*` call returns 502 and pages open empty. Sign-in is down too.
- **Still working:** the direct Postgres connection (`SUPABASE_DB_URL`, session pooler).
  `supabase-check` confirmed it at 01:07 UTC. The engine's workflows can still read and write.
- **Do not** route the site through the direct connection to get around the block. That evades
  Supabase's restriction and risks the project being suspended outright. Use the connection only
  to get the data out.

**Why it happened.** The database is only 92 MB. The transfer came from the engine re-reading
match history every 15 minutes (`slate.yml` loops for 5.5 hours per run), plus about ten lab
backtests on 6 October that each read the whole history. Visitors barely touch the database:
`/api/*` responses are cached at Cloudflare's edge (`worker/src/edge.ts`).

**Decision (owner, 7 October):** move off Supabase to **Cloudflare D1**. It is included in the
Workers Paid plan the owner already pays ($5/month): 25 billion rows read, 50 million rows written
and 5 GB of storage a month, with **no charge for data transfer**. The owner does not want to pay
for Supabase Pro. Doing it in two stages:

1. **Stage 1: the public site back.** Board, match pages, picks, results, leagues, players,
   teams, bet slip and search are served from D1, and the engine writes to D1. Members' calls show
   locked to everyone until stage 2. No one has paid yet, so no one loses anything.
2. **Stage 2: accounts.** Sign-in (email link and Google), profiles, membership, Whop payments,
   the admin dashboard and support tickets, all without Supabase.

### The data is secured

`db:export` ran at 01:30 UTC on 7 October, run 37557342873.

- **What:** all 40 public tables plus `auth.users` (6) and `auth.identities` (7): 82,807 rows. The
  database is 92 MB on disk.
- **Where:** artifact `offside-export` (ID 11454972318), 14.7 MB, kept until about 5 January 2027.
- **Format:** `tar` of `export/<schema>.<table>.jsonl.gz` plus `export/manifest.json` (columns,
  types, row counts), encrypted with
  `openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt -pass env:EXPORT_KEY`.
- **Key:** `EXPORT_KEY` is the Actions secret `SUPABASE_SERVICE_KEY`. Only a workflow can decrypt
  it. The repository and its artifacts are public, so never upload it unencrypted.
- **To decrypt in a workflow:**
  `openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -pass env:EXPORT_KEY -in offside-export.tar.enc | tar -xf -`.
- **If the data changes before the cutover**, run `pg.yml` with command `db:export` again while
  the direct connection still works. The engine keeps writing picks until it is pointed at D1.

### Cut-over: done on 7 October, about 02:20 UTC (owner approved the merge)

- The old Supabase slate job (run 37526971826) was cancelled first, so nothing more went to Supabase.
- Fresh export: run 37560985337. Imported into D1: run 37561088157, every table's count equal.
- Then PR #154 was merged; deploy.yml points the Worker at D1. Supabase now only holds the
  accounts (sign-in) for stage 2, and the export artifacts are the backup.

### Cut-over: how stage 1 goes live (the steps, kept for reference)

Everything for stage 1 is on branch `claude/offside-win-context-sync-6k7yi7`, open as **PR #154**
(it also carries the support-ticket work, which stays inactive until stage 2). The steps, in order,
all from the phone through Actions:

1. `pg.yml`, command `db:export`, run on the branch: a fresh export, so D1 gets the picks the engine
   has written to Supabase since 01:30. Note the run id.
2. `pg.yml`, command `db:import`, `export_run` = that id: empties and refills D1, then prints each
   table's count exported against its count in D1. Any `MISMATCH` stops here.
3. Optionally `pg.yml` `db:verify` with the same id: expect no `DIFFER` lines.
4. Merge PR #154 (owner's OK first). deploy.yml runs: finds D1, applies `schema.sql`, binds `DB`,
   pushes `ENGINE_DB_KEY`, deploys, then checks `/api/health` and `/api/board`.
5. Dispatch `slate.yml` once so the board refreshes from the engine through D1; check its log for
   `D1 error` and the live site at 390px and 1440px.

Until step 4 the live site still points at Supabase and stays down; nothing on the branch touches
production before the merge (the import writes only to the new, unused D1 database).

### Migration checklist

Tick each line as it lands, with the commit or run that did it.

Stage 1, the public site:
- [x] Encrypted export of every table (`engine/src/dbexport.ts`, run 37557342873).
- [x] `schema.sql` rewritten as the full D1 (SQLite) schema: all 40 tables, 28 indexes, no RLS or
      functions. Generated from `schema.pg.sql` once; hand-maintained from now on. Applies twice
      cleanly on SQLite.
- [x] D1 database created: `offside` (pg.yml `d1:create`, run 37559148025). `worker/wrangler.toml`
      binds it as `DB` with `database_id = "REPLACE_WITH_D1_DATABASE_ID"`, which deploy.yml fills
      in after finding the database by name. The September D1 (secret `CF_D1_DATABASE_ID`) is a
      stale copy in an older schema; it is not used and can be deleted later.
- [x] `db:import`: built (`engine/src/d1import.ts`, statements from `engine/src/d1load.ts`). Run
      `pg.yml` with command `db:import` (input `export_run`, default the run above): it finds or
      creates the D1 database `offside` (`engine/src/d1setup.ts`, `d1:create`), applies
      `schema.sql`, empties and refills every table over the REST API's batch form, and reads the
      counts back. Trial run 37559421357 (export 37557342873): every table landed, counts equal,
      67 seconds. Run it again with a fresh export at the cut-over.
- [x] Engine writes to D1 (live since the merge). Built: the Worker's `POST /api/internal/db` (`worker/src/enginedb.ts`)
      runs a batch of statements on the `DB` binding behind `x-engine-key`; `engine/src/store.d1.ts`
      sends there when `ENGINE_DB_URL` is set (REST API otherwise). Still to do: deploy.yml setting
      `ENGINE_DB_KEY`, and the workflows' env.
- [x] Postgres-only SQL in the engine ported: `archiveSnapshots` has a SQLite version
      (`json_object`, `->`), `restoreCalledFixtures`, the `former_member` purge and settle's
      `UPDATE ... FROM` now run on both. Still Postgres-only, and fine to leave until stage 2:
      `grant.ts`, `trace.ts` (reads auth.users), `recordreset.ts`, and the lab.
      Original note: Known spots: `slate.ts` around line 1590
      (the market snapshot uses `jsonb`, `LATERAL`, `extract(epoch)`), and the `config.dbBackend ===
      'postgres'` branches in `slate.ts` and `settle.ts`.
- [x] Worker serves the public endpoints from D1 (live). Built: `worker/src/d1read.ts` rebuilds every
      get_* function (plus `fixture_preview`, `record_view`, and a signed-out `get_account`);
      `rpc()` in `worker/src/index.ts`, `read()` in `seo.ts` and `social.ts` use it whenever the
      `DB` binding exists. Verify with `pg.yml` command `db:verify` (`engine/src/d1verify.ts`): it
      loads the export into a throwaway Postgres and a local SQLite and compares every answer
      field by field, printing paths only. **Passed on the real export** (run 37560367756): all 658
      fixture pages, 170 player pages, picks, slip, hero, plans, promos, how-sure and previews are
      identical; board, team, competition, pulled and search lists hold the same rows, some in a
      different order where Postgres broke ties arbitrarily (D1 breaks them by id).
      Name order uses case-insensitive sorting, so `get_leagues` may differ in order only.
      Original note: each Postgres function the Worker calls through
      PostgREST is reimplemented over the `DB` binding: `get_board`, `get_fixture`, `get_picks`,
      `get_hero`, `get_health`, `get_slip`, `get_plans`, `get_promos`, `get_model`, `get_league`,
      `get_leagues`, `get_player`, `get_team`, `get_record`, `get_how_sure`, `get_pulled`,
      `search_games`. Verify each by diffing its JSON against the Postgres function on the same
      exported data.
- [x] Workflows switched to `DB_BACKEND=d1` (on main): slate, slate, settle, ratings,
      images, cards, renew, backtest and bootstrap (`ENGINE_DB_URL=https://offside.win/api/internal/db`,
      `CF_API_TOKEN`). The slate loop is every 30 minutes (`SLATE_LOOP_EVERY`), because each query
      is a Worker request and 15-minute passes alone would use the 10M a month in the plan.
      deploy.yml now applies `schema.sql` to D1 and pushes `ENGINE_DB_KEY`. Takes effect on merge.
- [x] Deployed and checked live: every page at 390px and 1440px (`.claude/skills/ui-verify`).

Stage 2, accounts:
- [x] Sessions issued by the Worker (PR #155), and the 6 accounts carried over (`db:accounts`).
- [x] Share cards and team photos off Supabase Storage: D1 `image` table (part 2).
- [x] Membership, Whop webhook and sweep, entitlements, goodwill, pulled-call alerts and
      account deletion over D1 (part 2).
- [x] Admin dashboard and support tickets over D1 (part 2).
- [ ] After part 2 is live: sign in by email and by Google on the phone, open `#/admin`, check
      `/api/pay/status` shows `database: d1` and a recent `last_sweep`, and the next `cards` run
      draws cards.
- [ ] Supabase removed: secrets, `schema.pg.sql` kept for reference or deleted, and docs updated.

### Design for D1, and why

- **The Worker is on the free plan again (30 October 2026): 10 ms of CPU a request**, 50 D1
  queries an invocation, 5M rows read and 100k written a day. Building a response from D1 rows is
  still done, but keep it rare (the edge copies in `edge.ts`) and check `cf:usage` after changes. Keep large
  pre-rendered JSON as stored text (`fixture.bundle_json` and the like) and splice it in rather
  than re-serialising it.
- **The engine reaches D1 through the Worker, not the REST API.** The plan is an internal
  endpoint (`POST /internal/db`) that runs a batch of statements on the `DB` binding, guarded by a
  shared secret derived from an existing Actions secret. No new secret is needed, and the owner
  cannot easily add one from a phone. This avoids the REST API's rate limit and makes one request
  per batch instead of per query.
- **Read less, whatever the database.** The engine should not re-read all match history every
  15 minutes. It should keep what it needs between passes (Actions cache or a summary table) and
  run the full pass less often when no match is near.

### Other things in flight

- **PR #154, support tickets:** open and not merged. It needs Supabase (see stage 2).
- **Support mail:** support@ and hello@offside.win forward to the owner's iCloud through
  Cloudflare Email Routing (set 6 October with `mail:route`). This works and does not depend on
  Supabase.
- **Gemini:** the free daily quota for the analysis writer resets at 08:00 UK time. When it is
  spent, `narrate/rescue.ts` writes a paragraph from the insight reads. Real capacity is about
  140 a day (7 models x 20), and Google refuses some models earlier. Until 10 October the 60
  held back for calls were counted from 200, so previews spent everything by midday and later
  calls got the fallback; `left()` in `narrate/budget.ts` now counts the real remainder.
- **D1 request size (10 October):** a request to the engine door must stay under D1's 32 MiB per
  call. `insertMany` now caps each request at 8 MB as well as 40 statements; a full board write
  reached 33.6 MB and every slate pass failed from 03:06 to 05:44 UTC.
- **Bet slip:** since 6 October it is built surest call first, then the longest prices. Lab study
  `deep slip study`: it came in 67% against 50%.

---

## The owner

- **Works from a phone only.** Never hand back steps that need a computer. Trigger workflows and
  read their logs yourself (GitHub MCP tools, or `gh api`).
- **Wants plain answers.** Say what happened and what it means; keep internals out of replies.
- **Ask before merging a PR, before writing to the live database, and before anything outward-
  facing.** The owner says "merge" when they want a merge.
- **Is cost-sensitive:** prefers free options and declined iCloud+ and Supabase Pro.
- **Commits:** author `xlr8-bl2 <ashleymbah56@gmail.com>`. No model names in commits, PRs or code.
- **Standing rules are in `CLAUDE.md`.** Secrets stay in Actions secrets and never go in chat; the
  repository is public, so logs print shapes, never values. Read the `offside-ui`, `offside-voice`
  and `ui-verify` skills before any user-facing change. There is also the list of dev tooling to
  remove at launch.
- **Never** present backtested results as the published record, and never publish a profit claim.
  The public record restarted with the new engine on 6 October 2026 (`record:reset`; old rows are
  in the `*_archive` tables).

## How it fits together

- **`engine/`** (TypeScript, runs on GitHub Actions) fetches the sports data provider (`BSD_API_KEY`),
  rates teams, analyses upcoming matches, chooses calls, writes the analysis (Gemini, with
  fallbacks), settles results and builds the bet slip. Entry point `engine/src/run.ts`; commands are
  exposed through `pg.yml` (`command` plus `arg`).
- **`worker/`** (Cloudflare Worker `offside-win`) serves `public/` and `/api/*`, the Whop webhook
  and sweep, emails (`mail.ts`), the admin API (`admin.ts`), live scores (`live.ts`) and SEO pages
  (`seo.ts`). Deployed by `deploy.yml` on push to `main` and daily.
- **`public/`** is the front end: plain ES modules, no framework, no build beyond
  `scripts/build-public.mjs` (versioning and minifying into `dist/`). Hash router in `public/app.js`.
- **Database today:** Supabase Postgres, `schema.pg.sql` (40 tables, 62 functions, RLS on every
  table). Being replaced by D1; see above.
- **Workflows** (`.github/workflows`):

  | Workflow | When | What |
  |---|---|---|
  | `slate.yml` | every 15 min, loops for 5.5 h | analysis and calls |
  | `settle.yml` | hourly at :25 | results |
  | `cards.yml` | :07 and :37 | social cards |
  | `ratings.yml` | 04:00 and 16:00 | ratings |
  | `images.yml` | 04:40 | images |
  | `renew.yml` | 06:10 | renewals |
  | `deploy.yml` | push to `main`, 03:15 | deploy |
  | `pg.yml` | manual | any engine command |
  | `ci.yml` | pull requests | tests |

- **Secrets** (names only): `BSD_API_KEY`, `SUPABASE_DB_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`,
  `SUPABASE_SERVICE_KEY`, `SUPABASE_ACCESS_TOKEN`, `CF_API_TOKEN`, `CF_ACCOUNT_ID`,
  `CF_D1_DATABASE_ID` (from September), `GEMINI_API_KEY`, `WHOP_API_KEY`, `WHOP_WEBHOOK_SECRET`,
  `SPORTRADAR_GETTY_KEY`, `BREVO_API_KEY` (empty), `COINFLOW_*` (unused).
  - `CF_API_TOKEN` currently has: Workers Scripts, D1, Zone Settings (edit), Analytics, Email
    Routing Rules (edit), Email Routing Addresses (edit) and DNS (edit).
- **Tests:** `npm test -w engine` and `npm test -w worker`; typecheck with `npm run typecheck -w …`.
  `engine/test/schema.test.ts` enforces RLS and grants on the Postgres schema. It needs a D1
  equivalent once the move is done.

## Recent work, newest first

- **3 November (later): the free call spelled out large on the front page.** The owner wanted a hook
  that keeps a visitor: the landing lead now shows today's free call as a pick in big type, in words
  ("Two or more goals", with "Total Goals: Over 1.5" under it), linked to its match (`freePickHTML`,
  `.ld-pick`). Still no odds on the front page, because ads land there; the price is one tap away.
  Set in its own face, used nowhere else (owner's ask): Unbounded 800, uppercase, self-hosted
  (`public/fonts/unbounded-latin.woff2`, 50 KB, loaded only when the pick is drawn).
- **3 November: tell a friend** (branch `claude/project-thread-b55ubz`). Every account has a link,
  `offside.win/?ref=<code>` (invite tab on `#/account`, share sheet or copy). A new account made
  on it is stored in `referral` (new D1 tables `referral_code` and `referral`, `worker/src/referral.ts`).
  The friend gets 7 free days as a Whop trial on Monthly or 3 months when they have never been a
  member (`friendTrial` in `pay.ts`; stacks with a deal, never with a trial; Whop metadata
  `referral: '1'`). The sharer gets 14 days once the friend's first real payment is in `payment`,
  capped at 10 friends a year, applied by the 10-minute cron (`rewards()`): Whop `add_free_days`
  for a renewing Whop member, a complimentary membership extension otherwise, then
  `referralRewardMail`. The code rides on the email link (`&ref=`) and in the verify/Google body;
  `ow.ref` (30 days) is in the cookie table. Tests: `worker/test/referral.test.ts`.
  Known and not touched: at 390px a signed-in free account's header (Upgrade + menu) overflows
  by 10px.
- **3 November: engine review; the lab runs on D1 again; a point of price slack (thread "Improve
  the prediction engine's picks").** Every lab command had failed since the 7 October move: `loadHistory`
  (`engine/src/lab/run.ts`) used a Postgres LATERAL join for the referee record. It now reads the match
  table once and looks the record up in memory (`refereeLookup`, tested in `test/lab-referee.test.ts`);
  `lab:slices` skips its two Postgres-only slices on D1. New read-only `lab:review` (pg.yml): the
  production rule by market, price band, handicap line, rank and probability over A/B/C, and candidate
  rules scored against it with days resampled. Findings on 5,171 finished games: the lab replays the live
  engine within half a point (`lab:live`); since late September the rule made 4 to 5 calls a day at
  80-82% landed and -3.2% / +0.6% a call, because the value test (best price at or above fair) turned
  away three fixtures in four. Every family at every probability loses 1-5% at the best price over the
  whole history, so there is no edge to tune for, only volume and landing rate. Change: `minEv` -0.02
  and `minSharpEv` -0.01 (was -0.01 and 0), `PROD` in `lab/tune.ts` to match: about 15 calls a day,
  83-85% landed, -0.6% / -0.8% on B / C. Re-check with `lab:review` once a fortnight has settled.
- **3 November: fitted to the free plans (Cloudflare Workers Free since 30 October; the provider's
  7,500 a day).** `cf:usage` now also lists the D1 statements that read and write the most rows
  (last 48 h). Before this change, a week of use: Worker requests 39k to 52k a day (free: 100k),
  CPU p50 3 ms but p99 20 to 60 ms (free: 10 ms), D1 rows read 12M to 71M a day (free: 5M), rows
  written 50k to 103k (free: 100k), database 309 MB (free: 500 MB). What changed:
  - Match preview for an unknown id (`fixturePreview`) and the competitions list scanned the whole
    `kv` table with `LIKE 'league:%:next'` (86M rows read in two days, mostly crawlers asking for
    old match ids). Now a key range (`k >= 'league:' AND k < 'league;'`).
  - Edge copies (`edge.ts`): fresh for 2 minutes (was 30 s), served stale for 30 (was 5) while
    refreshed behind the reader, and 404s are kept too. Fewer refills, and a reader almost never
    waits on the database (the "skeleton for a few seconds" on first load).
  - `regradeSettled`'s score sync walked all of `match` (116k rows a settle): limited to fixtures
    from the last 30 days.
  - Schedule (`schedule.ts`): read every 4 h, not every pass (up to 20 provider requests each), and
    an unchanged row is not rewritten (was ~40k rows written a day).
  - Live scores (`live.ts`): each answer is shared through D1 (`kv` `live:*`), so one data centre's
    copy serves the rest instead of each asking the provider; a match page every 2 min (was 1),
    its stats every 6, and its score from the live list rather than a separate call. Old `live:*`
    rows cleared by the daily cron.
  - Engine door (`enginedb.ts`): at most 50 statements a request (D1's free limit per invocation);
    the engine sends at most 1 MB a request (was 8 MB) so the JSON parse fits 10 ms of CPU.
  - Not changed: `engine/test` cross-form test 86 fails on every branch since 2 November
    (`narrate/facts.ts` uses `Date.now()`); fixed separately on PR #174.

- **3 November: the front page always leads with a match, and draws it at once.** Two causes of
  "no match in the hero": the members' front page (`viewDashboard`) dropped the headline for a plain
  masthead whenever its call had been withdrawn, and the landing page (`viewLanding`) took its lead
  card off when there was no free call yet or its write-up had nothing quotable. Now the lead is
  tonight's biggest game (`/api/hero`, else `biggestOnBoard` from the board), with the free call named
  under it when that is another match (`drawLandingLead`). Slow first load: the lead waited for the
  board, the record (`limit=60`, never preloaded) and the prices, then made a second trip for the
  write-up, about 3 to 5 s on a cold visit. Now the Worker writes the hero into `/` (`ow-boot` JSON,
  `data-lead` on `<html>`, the star ball preloaded on a Champions League night: `homePage` and
  `render` in `seo.ts`); the head preloads the landing's own reads and both write-ups; the 14 modules
  `app.js` imports are `modulepreload`ed. Measured: the match shows in about 0.2 s (was 3 to 5 s),
  its write-up in about 1.3 s. `get_hero`'s fallback now prefers the next 36 hours over rank. No new
  reads on the Worker: `/` already read the hero, and every read stays edge-cached.
- **3 November: calls graded within minutes of full time (branch `claude/project-thread-bbr97i`).**
  Settlement ran from Actions at 25 past the hour, behind the slate, so a call on an 8pm kick-off
  stayed ungraded on the front page, the results and its match page until 10:25 to 11:30. Now:
  - `worker/src/fulltime.ts`, on a new two-minute cron (`*/2 * * * *`, `FULLTIME_CRON` in
    `index.ts`): one indexed read for matches with an unsettled call 100 min to 6 h after
    kick-off (most runs stop there); each asked about at most every 4 min, 3 a run
    (`/api/v2/events/:id/`, a few dozen requests a day); once the provider says finished
    (`isFinishedStatus`), goals-only calls are graded with the engine's own grader and
    post-mortem, the fixture gets its score and `status = 'finished'`, and slips whose legs are all
    in (or one lost) settle. Corners, cards and withdrawn slip legs stay with the engine, which
    still re-grades on the nightly score and refreshes calibration.
  - The pure grader moved to `engine/src/grade.ts` (settleSelection, isFinishedStatus,
    isQuarterLine); `settle.ts` and `price.ts` re-export it, so imports elsewhere are unchanged.
  - The page is told: kv `settled:recent` (`{at, ids}`, six hours, written by the Worker and by
    the engine's settle via `markRecent`) rides on `/api/live` as `settled` (read once a minute per
    data centre). `public/app.js` then adds `s=<at>` to every read address (a fresh edge key) and
    re-reads any copy made before it (the edge now sends `x-edge-at`), redrawing the page.
  - The front page lead and the members' masthead show the score and "Full time" (or live) in
    place of the kick-off, and the free call or our call says Landed / Missed in its colour.
  - **The provider allowance ran out that evening:** 6,770 left at 19:00 UTC, 0 by 19:54, with no
    engine job asking, so nothing could read the final scores. The Worker's match pages were the
    likely drain (`/api/live/:id`: timeline and team numbers, up to ~90 requests an hour per open
    match). The owner chose to drop those: `/api/live/:id` now returns only the score and minute
    from the live list and asks the provider nothing of its own; the timeline and numbers come
    with the full-time report. Below 600 left (`RateLimit` header, `allowanceLow` in `live.ts`)
    the changes feed stops too; the live list and the full-time check keep going. Check
    `/api/live` and the slate log's "provider requests left" on the next big night.
- **3 November: the sports API allowance has priorities and budgets** (after it ran out that
  evening). Order, as floors (ask only while more than this is left), in `worker/src/allowance.ts`:
  results 0 (full-time scores: `fulltime.ts`, and the engine's settle score reads inside
  `asResults` in `bsd.ts`), live scores list 400, fixture changes 1,500, slate 1,800 (slate.yml),
  anything else 2,500 (new engine default, was 500), ratings 3,000. The Worker's uses also have an
  hourly budget for the whole site (results 45, live 40, changes 30, kv `bsd:worker`); over budget
  or below floor, live scores come from the last shared copy (up to 15 min old) instead. What is
  left is shared in kv `bsd:left` ({n, at, by}): the Worker writes it from every answer, slate
  passes, settle and ratings start from it (`engine/src/allowance.ts` syncAllowance) and write it
  back. The admin dashboard's Engine card shows it ("Sports API: N of 7,500 left", amber at 1,500,
  red at 400). **Manual fallback:** `#/admin/calls` lists matches 90+ min past kick-off with calls
  still open, each with a final-score form (`POST /api/admin/score`, `adminScore` in
  `admindb.ts`, `setFinalScore` in `fulltime.ts`): graded with the same rules, logged as
  `final_score` in admin_log; corners and cards calls still wait for the engine.
- **3 November, late: a hand-typed score showed "under way".** The data was right (board and match
  page read `finished` from D1), but `/api/live` answered `{"error":"provider 429"}` with the
  allowance out, so open pages never got `settled` and kept their old copies, and the edge served a
  board up to 30 min old. Now: a refused live list falls back to the last shared list and the body
  still carries `settled` (`matchesNow`/`liveList` in `live.ts`); the edge does not serve a stale
  copy made before the last grading (`gradedAt` passed to `edgeCached`, `edge.ts`); the slate's
  fixture upsert keeps a written score when the feed has none (`slate.ts`, test in
  `schema.test.ts`). When the provider is back, the nightly history's score in `match` wins:
  `regradeSettled` corrects the fixture and goals calls, reopens slips with a leg on a re-graded
  match (`reopenSlips`, so `settleSlips` re-settles them) and marks the matches recent; the
  match report (goals, cards) comes from `writeMissingReports`. Full time (`fulltime.ts`) asks one
  request per competition (`/api/v2/events/?league_id&status=finished`, up to 200 a page) rather
  than one per match, and skips matches the last live list still shows in play.
- **28 October: no engine talk on the public site.** The owner asked that the site stop saying an
  engine or model does the analysis. A sweep of pages, meta tags, `llms.txt`, the Worker's prerendered
  pages, emails and studio captions found two lines, both on `#/results` (`viewResults()`), now neutral.
  Do not replace such wording with claims that people or tipsters make the calls: that would be untrue.
  Left alone on purpose: the terms and privacy pages' AI-assistance disclosure (a legal disclosure, and
  true), and admin-only text.
- **20 October: the provider's free plan.** The owner dropped Football Unlimited ($5): 7,500 requests a
  day for everything, reset midnight UTC, and odds as one average price with no bookmaker named.
  `engine/src/bsd.ts`: a cache with a lifetime per kind of read (`ttlFor`: prices, line-ups and news
  45 min near kick-off and 6 h otherwise, squads/managers/players/tables 24 h), kept across passes and
  across jobs (`BSD_CACHE_FILE`, actions/cache in slate.yml); the `RateLimit` header is read and a job
  stops asking below `BSD_RESERVE` (slate 1800, others 500); `taster_exhausted` is never retried. The
  slate looks 36 h ahead (was 72) every 60 min (was 30), soonest matches first, and skips writing
  fixtures once the allowance is gone. The Worker's live scores: list every 2 min, changes every 15,
  a match every minute, and nothing asked while no board match could be in play. A call with no named
  bookmaker is stored with an empty one and shown without "at ...".
  Priority (`priorityOf` in slate.ts): a match with a standing call, a marquee league (rank up to
  `marqueeRank`) or a kick-off within 3 h is always read; the rest get at most an even share of the
  remaining allowance per pass until midnight UTC, and are left for a later pass when it is spent.
  22 Oct: the allowance is 7,500 in any 24 hours, rolling (the `RateLimit` remaining rose during the
  day as the previous day's requests aged out). The first warm-up day spent ~7,500 (slate ~5,000
  refilling its cache, history catching up 2,369) and ran out at 09:31. Now: each pass spends at most
  `SLATE_PASS_BUDGET` (200; marquee/called/near matches up to 400) and never below the reserve; the
  history step keeps 3,000; the slate re-checks the allowance every pass; the log prints requests by
  kind of read.
  The Worker's `get_hero` falls back to the board's biggest match still to come when the stored hero
  kicked off more than 3 h ago (the slate had stalled for a day and a half on the old code).
- **13 October:** the Champions League star ball is a picture now (`comptheme.js`, starball.webp with
  the 480 for phones); the live shader stuttered on phones however it was tuned, and moved to
  `scripts/hero/starball.js`, where it only renders stills. The full-screen twinkle is still too.
- **22 October:** studio slides redone as a broadcaster's results graphic (owner: the poster look was
  "hot garbage"): club colours split on the diagonal with their crests or the owner's photo, score
  bars in club colours, "Our call landed" with a tick, a violet brand bar (offside.win, LINK IN BIO) on
  every slide. Then redone again on the owner's reference (a frosted card over a match photo:
  competition badge, crests "vs", the score, scorers, our call with odds, OFFSIDE.WIN / LINK IN BIO).
  Photos are found automatically through Openverse (Flickr and Wikimedia, licences allowing
  commercial use only), passed through the Worker's `/media/cc` (those two hosts only), with the
  photographer's credit on the slide; "Next photo" steps through the rest. The owner asked for
  agency photos scraped from anywhere, and for their social cookies to post with; both declined.
- **13 October:** the studio (`#/admin/studio`, `public/js/studio.js`): a day's results as a carousel
  to post, drawn on canvas at 1080x1350 (post) or 1080x1920 (story). Cover gives the day's true
  count ("12 of 13 landed"); one slide per landed call (crests, score, scorers, the call, its odds
  and book); a closing slide with 18+ and BeGambleAware. Any slide takes a photo from the owner's
  phone. "Save all" uses the share sheet on a phone. Captions for X (fitted to 280), Instagram and
  TikTok, and Telegram. Crests come through the Worker's `/media/team/<id>` so the canvas can
  be saved. The owner is bringing a Pinterest design to restyle the slides to.
- **9 October:**
  - Account sharing made harder (`worker/src/auth.ts`, new table `account_session`): a session is
    keyed by the token joined to the kind of browser (`deviceOf`, make and system, no versions),
    so a copied token is no use elsewhere; an account is signed in on at most two browsers
    (a third signs out the least recently used, which is told why: `me` answers `reason:
    device_limit` and the sign-in page says so); at most six sign-ins a day. Old `auth_session`
    rows are moved over on first use, so nobody was signed out by the change. The account page
    lists where it is signed in. Terms 2.1 say it.
  - Members' calls cannot be selected (`.is-members`), the "for @name" mark is stronger and carries
    the code too; `trace` works on D1 again and prints sign-ins, browsers and countries in the last
    30 days.
  - Sign-in page rebuilt: a stage (the lead match's ground, the offside line through it) and one
    card; Google first, a violet email button, a proper "check your inbox" state. The long footer
    is cut to its base on that page.
- **8 October:**
  - "Yesterday's results haven't updated": settle was fine. Every call for 7 October was pulled
    before kick-off, so the record had nothing new. 29 of the 30 calls pulled 3–7 October would
    have landed. The cause: a standing call was re-run through the price tests every pass, so
    when the market came round to our view (price shortened) it read as "too short" or "shorter
    than it deserves" and came down; a market missing from the feed for one pass pulled it too.
    Now (`standingGate` in `select.ts`) a published call comes down only if it falls below the
    floor or the money goes against it (both with the hold slack), or the side it backs is
    rotated. A call whose market is unpriced for a pass stays up as stored. Each pull logs its
    reason in the slate log (match and reason only, never the call).
  - D1 takes at most 100 values per statement: the slate's ground lookup (`context/venue.ts`)
    failed every pass ("too many SQL variables"), so new grounds were not saved and those match
    pages lost their place and their Google event. Chunked by 90, as are `report.ts` and
    `context/players.ts`.
- **6 to 7 October:**
  - Match event markup (`worker/src/seo.ts`): each team carries its page and crest (`url`, `logo`),
    the competition its badge, so Google has pictures to draw in event results. Search Console's
    Events errors (missing location / startDate) were the old nested competition event, gone since
    #149; the owner was told to press "Validate fix". `offers` stays out: we sell no tickets.
  - #154 (open): support tickets.
  - `mail:route`, so support@ and hello@ forward to the owner.
  - #153: the analysis leads with the insight reads, with a fallback paragraph built from them.
    Picks are laid out like a bookmaker's slip (selection, market name, "If the final result
    is / Your bet" table). The bet slip is built surest call first, then the longest prices.
- **6 October:**
  - #152: the results line.
  - #151: the record reset to the new engine.
  - #150: Whop pixel behind consent.
  - #149: SEO events JSON-LD.
  - #148: engine lab findings, the hold rule and honest no-call reasons.

---

## History and things worth not re-deriving

These notes date from September, when the project moved from D1 to Supabase. Some describe
constraints that no longer apply: the 10 ms CPU limit and D1's free-tier write cap are gone on
Workers Paid. They are kept because the reasoning still matters.

**Why it left D1 in September.** D1's *free* tier caps daily row writes, and an 88-league backfill
exhausted it in 27 minutes. On Workers Paid the allowance is 50 million rows written a month, so
that reason no longer holds. `6f8be39` is the cutover commit; its message explains the old read
path.

**Actions is blocked on the original account** (`xlr8-bl`). Runs there end in seconds with no
runner and no logs. That is why the project moved to `xlr8-bl2/offside-win`. It is not a code
problem.

**A workflow must be modified on the default branch before it can be dispatched.** A workflow
file that has never been changed on `main` returns a bare 404 when dispatched. A new workflow file
pushed only on a branch cannot be dispatched until it reaches `main`, so add a command to `pg.yml`
instead; `pg.yml` dispatched with `ref` set to a branch runs that branch's copy.

**The root package.json must forward every script a workflow calls.** Add any new engine command
to both `engine/package.json` and the root `package.json`, and to `pg.yml`'s `options`.

**D1 caps bound parameters at 100 per query.** `insertMany` chunks on that
(`config.d1.maxParams`).

**Rendering the UI in a sandbox:** serve `public/` locally and proxy `/api/*` through Node
(`.claude/skills/ui-verify/scripts/serve.mjs`); Chromium cannot reach the live site through the
egress proxy. Never disable certificate verification.

**Tracking is what everything reads.** `ratings`, `slate` and `backtest` work from
`league.tracked = 1`. If something that worked yesterday reports nothing today, check `tracked`
first.

**The provider's own model is the bookmakers' price.** A head-to-head and a de-vig comparison in
September showed the provider's model sits within one point of the de-vigged market, while ours
was about 8.5 points away. Do not compare our multi-binary log loss (0.62) with their three-way
one (1.01); they are different quantities. The number that decides whether there is a business is
our calls against the closing price, which `pick.closing_odds` and `clv` accumulate as calls
settle.

**Pitch condition is never populated before kick-off.** Leave `PITCH_SCALE_MAX` unset.

**Odds are only served near kick-off.** Before deciding an empty `results: []` means the tier is
not entitled, check how far out the fixture is.
