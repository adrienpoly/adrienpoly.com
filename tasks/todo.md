# Recipes section (FR + EN), published from Codex — 2026-12-08

Branch: `feat/recipes`. Ends with a PR, nothing merged.

## Acceptance criteria

- One folder per recipe in `site/src/content/recipes/<id>/` with `fr.md` and `en.md` (structured frontmatter) and an optional photo.
- Pages at `/fr/recettes/<slug>/` and `/en/recipes/<slug>/`, lists at `/fr/recettes/` and `/en/recipes/`, linked to each other with `hreflang`.
- Each recipe page carries valid schema.org `Recipe` JSON-LD (name, image if any, author, dates, yield, ISO times, ingredients, HowToStep instructions).
- Build fails if a recipe misses a language, has an invalid field or a duplicate slug.
- Codex skill `.agents/skills/add-recipe/SKILL.md` (also visible to Claude Code) that adds a recipe and opens a PR.
- First recipe: Soufflé au fromage. Home "Recipes" link; home still fits a 700px-tall window.

## Checklist

- [x] Schema + `lib/recipes.ts` (pairing, URLs, JSON-LD)
- [x] Base/Page: `lang`, alternates, head slot, nav
- [x] List + recipe pages, styles
- [x] Soufflé FR + EN
- [x] Home link
- [x] Skill, dry-run by a fresh agent (crêpes), rules tightened from its report; `restTime` added
- [x] Verify: check, build, JSON-LD parsed, four build failures, screenshots desktop + phone, home at 700px tall and 320px wide
- [x] CLAUDE.md, commit, PR
- [ ] After merge: Google Rich Results Test on the live URL; set up the Codex environment (Node 24, `corepack enable && pnpm install`)

## Working notes

- The glob loader uses a `slug` frontmatter field as the entry id: ids are set with `generateId` (`<folder>/<lang>`) so FR and EN slugs may be equal.
- The home links did not wrap: with four links they overflowed at 320px. They now wrap; desktop unchanged (pixel diff: none).
- In this shell `cp` is `cp -i`: scripts that restore files must use `/bin/cp -f` (and zsh does not word-split `$VAR` commands).

## Results

- `site/src/content/recipes/souffle-au-fromage/{fr,en}.md`: first recipe.
- `site/src/lib/recipes.ts`, `site/src/pages/[lang]/[section]/`: pairing, URLs, labels, JSON-LD, list and recipe pages.
- `Base.astro` (`lang`, `alternates`, head slot), `Page.astro` (localized nav), home "Recipes" link.
- `.agents/skills/add-recipe/SKILL.md` (+ `.claude/skills/add-recipe` symlink).
- Verified: `pnpm check` (0 errors), `pnpm test` (85 passed), `pnpm build`; JSON-LD of both pages read back; build fails on missing language, missing `imageAlt`, bad slug, draft mismatch; with a photo, the JSON-LD image is a 1200px JPEG; screenshots at 1280 and 390 wide.

---

# Astro site with articles + installable PWAs

Full plan: `~/.claude/plans/delightful-puzzling-horizon.md`. Branch: `feat/astro-site-and-pwa`.

## Acceptance criteria

- Home page looks the same as the old `index.html` at desktop and mobile sizes.
- Articles are Markdown files with code blocks, quotes with attribution, footnotes and co-located images.
- Draft articles show in dev and are absent from the production build; the home "Articles" link only shows when a published article exists.
- `apps/timer` is an installable PWA (valid manifest, service worker, works offline) that builds for both `/` and `/timer/`.
- `pnpm -r build`, `astro check` and `tsc --noEmit` pass.
- Nothing reaches `master` or production without an explicit go-ahead.

## Checklist

- [x] 1. Workspace + home page parity
  - [x] Scaffold pnpm workspace and `site/` (Astro)
  - [x] Port `index.html` → `site/src/pages/index.astro`, move `assets/` and `CNAME`
  - [x] Verify: build, `astro check`, screenshot parity (1440×900, 1280×700, 390 wide): 0 differing pixels
- [x] 2. Articles
  - [x] Content collection + schema, list page, article page, RSS, sitemap
  - [x] Prose styles (code, blockquote + attribution, footnotes, figures, tables)
  - [x] Three fake draft articles
  - [x] Verify: drafts absent from prod build, features render at desktop + mobile, bad frontmatter fails the check
- [x] 3. Timer PWA (`apps/timer`) — scope changed on 2026-11-24: build the real app from the design, not a dummy
  - Design: https://claude.ai/artifact/CDZuGPZVqFCM4uSaJLF2gU ("Chrono sportif", hi-fi set A2 "Néon nuit", French UI)
  - [x] Toolchain: Vite + React + Ionic + vite-plugin-pwa + capacitor.config.ts builds, manifest + icons + service worker generated
  - [x] Model + unit tests: timer definition → phases, totals, summary; session engine (clock-based, pause, skip, previous)
  - [x] Screens: timers list, templates sheet, editor, duration sheet, session (portrait + landscape), done
  - [x] Cues: 3-2-1 beeps, voice, vibration, wake lock (written; not verifiable without a device)
  - [x] Verify: tests, typecheck, build, each screen against the design at 390×844 and 844×390, offline reload, `/timer/` sub-path build
- [ ] 4. CI and cut-over (each step needs a go-ahead)
  - [x] Workflows: `ci.yml`, `deploy-site.yml`, `deploy-apps.yml`; `apps/timer/wrangler.jsonc` (checked with `wrangler deploy --dry-run`)
  - [ ] a. Commit + push branch
  - [ ] b. Switch GitHub Pages source to GitHub Actions
  - [ ] c. Merge to `master`, verify live site
  - [ ] d. Cloudflare secrets added, app deployed to `timer.adrienpoly.com`
  - [ ] e. Install on a real iPhone (user)
- [x] 5. Wrap-up: rewrite `CLAUDE.md`, fill in Results below

## Working notes

- Production today: GitHub Pages, legacy build from `master` root, DNS on Cloudflare (proxied). A push to `master` without a root `index.html` breaks the live site while the legacy build is on.
- Versions checked on 2026-11-24: astro 7.4, vite 8.3, react 19.3, @ionic/react 9.0, vite-plugin-pwa 2.0, @capacitor/core 8.6, wrangler 4.168. Node 24, pnpm 9.15.
- Favicon URLs must stay at `/assets/...`.
- Astro 7 renders Markdown with Sätteri, not remark/rehype. Plugins are visitor objects (`site/src/markdown/hast-plugins.mjs`).
- Astro's HTML minifier drops a newline between text and an inline element: use `{" "}` where the space matters.
- Headless Chrome will not render narrower than ~500px. For phone widths, screenshot through an iframe of the exact size.
- `astro dev` detaches by itself when not run in a terminal; stop it with `astro dev stop`.
- `@astrojs/check` needs TypeScript < 7.
- Timer design has no screen for: the Rapide / Historique / Réglages tabs, "Démarrage rapide", the list's "Modifier" mode, count pickers (rounds, cycles), deleting a step. Left out or decided minimally; listed in Results.

## Results

What changed (branch `feat/astro-site-and-pwa`, nothing committed or deployed):

- Repo is a pnpm workspace: `site/` (Astro) and `apps/timer/` (Vite + React + Ionic PWA).
- Home page ported to `site/src/pages/index.astro`; old `index.html`, `assets/`, `CNAME` moved under `site/`.
- Articles: content collection, list and article pages, RSS, sitemap, three draft placeholders.
- Timer: the seven designed screens, working end to end, with 17 unit tests on the timing logic.
- CI and deploy workflows, Cloudflare config, `CLAUDE.md` rewritten.

How it was verified:

- `pnpm check`, `pnpm test` (17 passed), `pnpm build`, `wrangler deploy --dry-run`: all pass.
- Home page: pixel comparison with the original at 1440×900, 1280×700 and a true 390×844: 0 differing pixels.
- Articles: production build has no drafts and no home link; publishing one adds the page, the home link, the RSS item and the sitemap entry, and converts the JPEG to WebP; an invalid date fails check and build; pages reviewed at 1440 and 390 wide.
- Timer, driven in headless Chrome at 390×844: create from a template, edit durations and counts, add / rename a step, save, delete, reload (changes persist), run a session, pause, skip, landscape (844×390 and the rotate button), finish, restart flow back to the list; service worker active; reload works offline, at `/` and at `/timer/`; no console errors.

Not verified (needs a device or a decision):

- On an iPhone: install, sound, voice, vibration, wake lock, behavior after backgrounding, safe areas, wheel feel.
- Drag-to-reorder of steps (touch gesture) and the layout for times of 10:00 and more were not exercised.

Open points for the timer (no screen in the design, so left out or decided minimally):

- Tab bar (Rapide, Historique, Réglages) and "Démarrage rapide": left out.
- "Modifier" on the list: toggles delete buttons (with confirmation). No reordering of timers.
- Rounds / Cycles: same sheet as durations, with one wheel and ×N shortcuts.
- Steps can be deleted from their sheet ("Supprimer l'étape") when a round has more than one.
- Added steps are effort steps; only "Repos" is a rest step.
- Seconds move in steps of 5, as drawn.
- First launch starts with the four timers shown in the design.
- App name: "Chrono sportif" (home screen: "Chrono").

Follow-ups:

- JS bundle is 1.36 MB (304 kB gzipped), mostly Ionic. Fine for a precached app; could be reduced by importing fewer Ionic components.
- iOS splash screens are not generated.
- Site fonts still load from jsdelivr; self-hosting them would remove the third-party request.
- No 404 page on the site.

---

# Timer: language (English / French) and settings — 2026-11-25

Request: announcements (text to speech) and all texts follow a language. Default is the browser's language; it can be changed in a settings screen. English and French, each with its own voice.

## Acceptance criteria

- With no saved choice, the app is in French when the browser prefers French, in English otherwise.
- A settings screen (opened from the timers list) offers Automatic / English / Français; the choice is saved and survives a reload.
- Every text on every screen, the date on the end screen and the spoken announcements follow the language (`en-US` / `fr-FR` voice).
- Names the app gave by itself (starter timers, template names, "Work" / "Rest" steps) follow the language; names the user typed are left alone.
- `pnpm check`, `pnpm test`, `pnpm build` pass.

## Checklist

- [x] Tests first: `detectLanguage`, `localizeNames`, model tests adapted to names passed in
- [x] `src/i18n/`: `en.ts` (source of the `Messages` type), `fr.ts`, language detection, name localization, context
- [x] Model: no text left in `timer.ts` (phase names, default names, templates and colors take their text from the messages)
- [x] Screens, PWA prompts and cues read their text from the messages; `say` takes the voice language
- [x] Settings sheet + gear button on the timers list; choice stored with Capacitor Preferences
- [x] Static shell (`index.html`, manifest) in English, `<html lang>` and title set at runtime
- [x] Deleting a timer (asked on 2026-11-25 while this was in progress): slide a card to the left on the list, and "Delete timer" at the bottom of the editor
- [x] Verify: check, test, build; drive both languages in headless Chrome
- [x] Update `CLAUDE.md` and Results

## Working notes

- No i18n dependency: two typed dictionaries. `fr` is typed as `typeof en`, so a missing or extra key fails the type check.
- Step and timer names are stored data. To keep the voice in the right language, a name that equals one of the app's default names (in any language) is shown in the current language; anything else is untouched. Done when reading the list, not by rewriting storage.
- The web manifest is static, so the installed app name cannot follow the language.
- Ionic React modals capture `<ion-app>` when they are constructed. Wrapping `<IonApp>` in a provider only in the loaded render made React replace the element, and every sheet stopped opening with no error. `<IonApp>` stays the root in every render.
- `IonItemSliding` only moves an `ion-item`, so each card's content sits in one, with its padding moved to an inner div (the item's inner box clips shadows).

## Results

What changed (all in `apps/timer`, nothing committed):

- `src/i18n/`: English and French messages, language detection, localization of default names, `useMessages`.
- `src/storage/useLanguageSetting.ts`, `src/screens/SettingsSheet.tsx` (+ CSS) and a gear button on the list.
- `src/model/timer.ts` no longer contains text; `buildPhases`, `summarize`, `createStep`, `TEMPLATES` and `createStarterTimers` take names as arguments.
- Every screen, `InstallHint`, `UpdatePrompt` and `say` use the messages. `index.html`, the manifest and `capacitor.config.ts` are in English ("Sport Timer" / "Timer").
- Delete: `IonItemSliding` on the list cards, "Delete timer" in the editor (only for a timer that is already saved). The "Edit" button of the list still works.

How it was verified:

- `pnpm check` (0 errors), `pnpm test` (26 passed, 9 new), `pnpm build`.
- Headless Chrome at 390×844, dev server and production build: browser in French → French; browser in German → English; choose Français in settings → French, kept after reload; back to Automatic → English; starter timer and step names follow each switch; session speaks with `en-US` ("Prepare", "Work", "Last round. Work", "Finished"), checked by intercepting `speechSynthesis.speak`; end screen date in the locale; templates and editor in both languages; no console errors.
- Delete: touch swipe opens the card by 92px; cancel closes it and deletes nothing; confirm deletes; delete from the editor closes the editor; both survive a reload; a new unsaved timer shows no delete button.

Not verified:

- The real voices on an iPhone (which voice iOS picks for `en-US` and `fr-FR`), and the feel of the swipe on a touch screen.

Decisions to confirm:

- The installed app name is now "Sport Timer" / "Timer" (it cannot follow the language). It was "Chrono sportif" / "Chrono".
- English wording, in particular "Prepare", "Work", "Rest", "Cool down" (shown large and spoken).
- A name is translated only if it is exactly one of the app's default names; a timer renamed by the user keeps its name in every language.

### Follow-up, 2026-11-25: step name editable in place

- The step sheet no longer has a "Rename" button and alert. The name is a text field in the heading, like the timer name in the editor. It is saved with the duration on "Confirm" (`onConfirm(value, title)`), an empty name keeps the previous one, and closing the sheet without confirming changes nothing.
- Verified: check, 26 tests, build; in headless Chrome: rename + new duration in one confirm, empty name, dismiss without confirming, fixed rows (Prepare, counts) keep a plain heading, a new step opens with its default name in the field; no console errors.
- Not verified: how the iOS keyboard moves the sheet when the field is focused (needs a device).

### Follow-up, 2026-11-25: "Edit" button removed from the list

- Asked by the user. The header keeps the settings and "+" buttons, on the right. Deleting is by sliding a card or from the editor.

### Follow-up, 2026-11-25: home screen header

- Asked by the user: title on one line, subtitle removed, settings button kept at the top, "+" moved to the bottom right as a floating button (`slot="fixed"` in `IonContent`).
- The title is 60px where it fits and shrinks with the screen (`min(60px, 14vw)`). The empty-list message is kept, shown only when there is no timer.
- Verified: check, 26 tests, build; in headless Chrome the title is on one line at 320, 390 and 430 wide in both languages, the last card scrolls clear of the button, the button opens the templates, no console errors.

## Timer: install invitation and opening the installed app — 2026-11-25

Branch `feat/timer-install-prompt`. Asked by the user: outside the installed app, invite the user to install the PWA and show how; make a visit to timer.adrienpoly.com open the installed app.

Acceptance criteria:

- In a browser tab, the home screen shows an install card under the title. Inside the installed app (standalone display, or a native wrapper) it never shows.
- Where the browser offers an install prompt (Chrome, Edge), the card's button opens it. Elsewhere it opens a sheet with the steps for this browser: iPhone/iPad, Safari on a Mac, Android, other desktop browsers.
- The card can be hidden; that choice is kept. The settings sheet keeps an "Install the app" entry while the app is not installed.
- English and French.
- A link that the browser hands to the installed app reuses the open window instead of opening a second one (Chromium only, `launch_handler`).

Checklist:

- [x] Failing tests for the choice of install steps (`installGuide`)
- [x] `src/pwa/`: guide detection, install prompt store, `useInstall`, card and sheet
- [x] Messages in `en.ts` and `fr.ts`; remove the old one-line hint
- [x] Settings entry
- [x] Manifest `launch_handler`
- [x] Verify: check, tests, build; browser walk (iPhone, Android and desktop user agents, simulated install prompt, standalone display, hide + reload, settings entry, both languages)
- [x] Update `CLAUDE.md`, write Results

Working notes:

- A website cannot open an installed PWA by itself. iOS never hands a URL to a Home Screen web app. Android opens the installed app for links tapped in other apps; Chrome and Edge on desktop capture links and show "Open in app" in the address bar. A URL typed in the address bar always stays in the browser.
- `beforeinstallprompt` fires once, early, so its listener is registered when the module loads, not in a component.
- A scripted click is not a user gesture: Chrome then rejects `prompt()`. That showed a tap with no effect, so `promptInstall` takes a fallback that opens the steps.
- CDP's `Emulation.setEmulatedMedia` does not emulate `display-mode` (logged `matches`: false). The installed state is simulated by stubbing what the code reads (`matchMedia`, `navigator.standalone`) before the page loads.

Results:

- New in `apps/timer/src/pwa/`: `installGuide.ts` (+ test), `installStore.ts`, `useInstall.ts`, `InstallCard.tsx`, `InstallSheet.tsx`, `Install.css`. `InstallHint.tsx` and its one-line message are removed.
- `App.tsx` wires the card (through the new `notice` slot of `TimersScreen`), the sheet and the settings entry (`onInstall` on `SettingsSheet`). Messages `install` in `en.ts` and `fr.ts`. Two icons. `launch_handler` in the manifest (`vite.config.ts`).
- The choice to hide the card is kept under the Preferences key `installCardHidden`.

How it was verified:

- `pnpm check` (0 errors), `pnpm test` (32 passed, 6 new), `pnpm build`; the built manifest contains `launch_handler`.
- Headless Chrome, dev server and production build: card under the title in French and English, at 390 and 320 wide; steps sheet for iPhone, Android, Safari on a Mac and desktop, in both languages; hide → gone, still gone after reload; settings entry opens the steps; simulated install event → button "Install", one call to `prompt`, then back to the steps; `appinstalled` → card and settings entry gone; installed display (both ways of detecting it) → no card, no settings entry; no console errors.
- Production build in real Chrome: the real install event arrives and the button reads "Install"; a real tap is accepted; a refused call opens the steps.

Not verified:

- The wording against a real iPhone (where Safari puts Share, the exact label of "Add to Home Screen"), a real Android phone and Safari on a Mac.
- `launch_handler`: only its presence in the manifest. Its effect needs an installed app in Chrome or Edge.

## Timer: no sound on the iPhone — 2026-11-25

Branch `feat/timer-install-prompt`, not committed.

- Report: no sound on the user's iPhone, in Safari.
- Expected vs actual: beeps and voice during a session; nothing was heard.
- Root cause: the iPhone was in Silent Mode (Action button). Silent Mode mutes Web Audio and speech synthesis in Safari, and the page cannot know it. Not a defect in the session code: on the device, a single phrase spoken from a tap was silent too, and beeps only came through an audio file or the "playback" audio session.
- How it was found: a standalone test page served on the local network, with seven isolated variants (the app's sequence, voice alone, Web Audio alone, audio files, "playback" session), run by the user on the phone.
- Fix: nothing changes in how sound is played. On iOS only, the first session shows a reminder once ("No sound? Turn off Silent Mode on your iPhone."), and the editor's options carry a permanent note. iPhone detection moved to `src/platform/ios.ts` (shared with the install steps).
- Regression coverage: unit tests for `isIos`.
- Verification: `pnpm check`, `pnpm test` (35 passed), `pnpm build`; headless Chrome with an iPhone user agent: reminder on the first session in French and English, not on the second nor after a reload, never on Android; note in the editor on iOS only; no console errors.
- Not verified: the reminder and the note on the real iPhone.
- Open decision: make the beeps play in Silent Mode with `navigator.audioSession.type = "playback"`. Not done: the voice would stay muted anyway, and it may stop music playing in another app (not tested). To settle it: play music on the iPhone and run the "playback" variant.
- Follow-up, not done: resume the audio context when its state is "interrupted" (after Safari was in the background), a known iOS behavior that was not reported here.

## Timer: choice of sounds in the settings — 2026-11-25

Branch `feat/timer-install-prompt`. Asked by the user: offer several variants for each sound, in the settings.

Acceptance criteria:

- The settings sheet has a "Sounds" entry that opens a sheet with the three sounds of a session (3-2-1 countdown, start of a phase, end of the session). Each has four variants: Classic (today's sound, the default), Soft, Bell, Arcade.
- Tapping a variant selects it and plays it. The choice is kept on the device and used by every session.
- English and French. No audio files, no new dependency: the variants are synthesized like today's beeps.

Checklist:

- [x] Failing tests: the catalogue of sounds is complete and playable; a stored choice with unknown values falls back to the defaults
- [x] `src/platform/sounds.ts` (catalogue, choice), `cues.ts` plays a list of tones
- [x] `src/storage/useSoundChoice.ts`, `src/screens/SoundsSheet.tsx`, settings entry, session uses the choice
- [x] Verify: check, tests, build; in a browser: every variant renders audible, non-clipping audio; selecting plays and persists; a session plays the chosen variants
- [x] Results

Working notes:

- The sounds get their own sheet: added to the settings sheet, they would not fit the height of Safari on an iPhone.
- I cannot hear the result. The check is on the rendered signal (duration, peak level); how the variants sound is for the user to judge.

Results:

- `src/platform/sounds.ts`: the catalogue (3 sounds × 4 variants, as lists of tones), the choice and `parseSoundChoice`. `cues.ts` now plays a list of tones (`playSound`, `scheduleTones`) and `unlockAudio` is split from `unlockCues` so that a tap in the settings can play a preview.
- `src/storage/useSoundChoice.ts` (Preferences key `sounds`), `src/screens/SoundsSheet.tsx` (+ CSS), a "Sounds" entry in the settings sheet, `SessionScreen` takes the choice as a prop.
- The messages of the Silent Mode reminder moved into the `sounds` section.

How it was verified:

- `pnpm check`, `pnpm test` (41 passed, 6 new), `pnpm build`.
- Headless Chrome, dev server: each of the 12 variants rendered with the app's own code through an `OfflineAudioContext`: audible, peak between 0.24 and 0.50 (no clipping), expected length. The sheet fits at 390×844 and 320×568 in both languages, no label cut. Tapping a variant plays it and selects it; the choice is stored and still there after a reload. A session played the chosen variants at the start of a phase, on the 3-2-1 countdown and at the end. No console errors.

Not verified:

- How the variants sound, and their relative loudness: nobody has listened to them yet.

## Timer: challenges with a history of results — 2026-11-26

Branch `feat/timer-challenges`. Asked by the user: a kind of timer that keeps its results, to follow progress over time (20 push-ups as fast as possible; hanging from a bar as long as possible). Results can be corrected, added by hand and deleted.

Acceptance criteria:

- "Challenge" is a fifth template. A challenge has a name, a color, a preparation time and a goal: the shortest time or the longest time.
- A challenge is in the same list as the timers. Its card shows the best result and, from two results on, a small curve. Tapping its name opens the page of the challenge; the start button starts an attempt.
- An attempt: the preparation counts down with the usual cues, then a stopwatch counts up until the user taps one large button. The result is saved by itself.
- The end screen shows the time and how it compares with the best one, according to the goal. One link discards the result.
- The page of a challenge shows the best, the last, the number of attempts, a chart and the list of results. A result is deleted by sliding it to the left or from its sheet, corrected by tapping it, added with a "+" (date and time).
- Deleting a challenge deletes its results. Timers with intervals behave as before.
- English and French. No new dependency. Results stay on the device (Capacitor Preferences).

Checklist:

- [x] Failing tests: attempt clock, best result by goal, history with the gap to the best so far, reading stored results, dates
- [x] Model: `challenge` on `Timer`, template, `src/model/challenge.ts`
- [x] Storage: `src/storage/useResults.ts`
- [x] Screens: attempt, end, page of the challenge (chart, list), result sheet; editor and home card for a challenge
- [x] Verify: check, tests, build; in a browser: the whole path in both languages and both goals, 390 and 320 wide, landscape, add / correct / delete, delete the challenge, timers unchanged
- [x] Results, `CLAUDE.md`

Working notes:

- A challenge is a `Timer` with a `challenge` field and no steps, not a second type: storage, names, colors, options, the list and its order are shared. The cost is a few unused fields on a challenge.
- Results are stored apart from the timers (key `results`, by timer id), so that saving a timer from the editor can never overwrite them.
- Whole seconds: the tap that stops the stopwatch is not more precise than that, and the result can be corrected.
- The page of the challenge is a layer between the list and the session, held by its own state in `App.tsx`: an attempt started from the page comes back to it.
- With five templates the template sheet was taller than a short screen and its last entries were cut off (it already was at 320 × 568 with four). It now limits its height and scrolls.
- The chart plots the results in the order of the attempts, evenly spaced, not on a time scale: several attempts on the same day would otherwise fall on one point.

Results:

- Model: `challenge?: { goal }` on `Timer`, a "Challenge" template, `canStart`; `src/model/challenge.ts` (attempt clock, record, history, reading stored results, dates of a result).
- Storage: `src/storage/useResults.ts` (Preferences key `results`).
- Screens: `ChallengeSession`, `ChallengeDoneScreen`, `ChallengeScreen`, `ResultSheet`; `src/components/ResultsChart.tsx` (chart and card curve). The editor shows a goal and a preparation for a challenge, in place of the intervals. The home card shows the record and a curve. The stat tiles of the end screen moved to `theme.css` (`.stats`) to be shared.
- `App.tsx`: the page of a challenge (`challengeId`), the attempt and its end screen; deleting a challenge deletes its results.
- Texts in English and French (`challenge` section, `names.challenge`, a template entry).

How it was verified:

- `pnpm check` (0 errors), `pnpm test` (63 passed, 22 new), `pnpm build`.
- Headless Chrome, on the dev server and on the production build, in French at 390 × 844: create a challenge from the template, name it, switch the goal; home card without result, then with a record and a curve; page empty, then with 7 results (record, last, attempts, chart, list with gaps and the record marked); touching the chart and the arrow keys select a result; an attempt (cyan preparation with the button disabled, three beeps, "Go" in lime, voice "Préparer" then "C’est parti"), the result saved on the tap; end screen with "Nouveau record" and the gap; discard removes the result; correct a result with the wheels, delete it from the sheet, delete another by sliding; change the goal to the longest time and the record moves; stop an attempt comes back to the page; deleting the challenge from the editor empties its results; a plain timer still opens its editor and runs. No console errors.
- English at 320 × 568 with 45 results and no preparation, the attempt rotated by hand and in real landscape (844 × 390), a challenge with one result (no chart, no curve), the template sheet at 390 × 664 and 320 × 568 (scrolls up and down, closes when pulled down from the top, last template reachable).

Not verified:

- Anything on a real iPhone: the size of the "Done" button in the hand, the date field of the result sheet (Safari shows its own picker), scrolling the template sheet with a finger, sliding a result to delete it.
- A result of 100 minutes or more: the wheels of the result sheet stop at 99:59, so correcting such a result would cut it down.
