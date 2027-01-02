<div align="center">

<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/favicon.png" alt="GZ Arena Logo" width="160" />

# GZ ARENA

### Play • Compete • Level Up

**An Arabic gaming hub for mini-games, friendly competition, and community challenges.**

<br>

<a href="https://g-z-arena.github.io/">
<img src="https://img.shields.io/badge/PLAY%20NOW-GZ%20ARENA-7C3AED?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Play GZ Arena">
</a>

<a href="https://github.com/g-z-arena/g-z-arena.github.io">
<img src="https://img.shields.io/badge/SOURCE-GITHUB-24104A?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Repository">
</a>

<br><br>

<img src="https://img.shields.io/badge/ARABIC-FIRST-8B5CF6?style=for-the-badge&logo=googletranslate&logoColor=white" alt="Arabic First">
<img src="https://img.shields.io/badge/LAYOUT-RTL-6D28D9?style=for-the-badge" alt="RTL">
<img src="https://img.shields.io/badge/DESIGN-RESPONSIVE-A78BFA?style=for-the-badge" alt="Responsive">
<img src="https://img.shields.io/badge/STATUS-LIVE-22D3EE?style=for-the-badge" alt="Live">

</div>

---

<div align="center">

<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/og-image.jpg" alt="GZ Arena Main Banner" width="100%">

</div>

## 🛜 Local play (no internet) — Android host

In the Android app, **Games → "لعب محلي بدون إنترنت"** starts a tiny LAN server on the host phone (`app/lan/android/LanHub.java`, no third-party libraries).
Other players join the host's hotspot and open `http://<host-ip>:8080` in **any browser** — the whole site is served from the host's phone, no internet needed.

- The server only relays messages and serves the bundled `www`; all room logic runs in the host's page (`app/lan/firebase-lan.js` replaces Firebase, `app/lan/supabase-lan.js` replaces Supabase broadcast).
- Local mode uses a device-local guest profile; XP/points are **not** saved to the online account.
- The build copies the shims to `www/vendor/` and `app/patch-android.mjs` adds the plugin, `MainActivity` registration, cleartext permission and `allowNavigation` for `127.0.0.1`.

## ⚡ Welcome to GZ Arena

**GZ Arena** is a browser-based gaming platform that brings together mini-games, skill challenges, party games, and player competition in one place.

Built around an Arabic-first experience, a right-to-left interface, and a dark gaming-inspired design, GZ Arena lets players jump into challenges, track their progress, unlock achievements, and compete with others.

<div align="center">

### 🎮 [ENTER THE ARENA](https://g-z-arena.github.io/)

*Your next challenge starts here.*

</div>

---

## 🕹️ Game Modes

Every game has its own banner and lobby. Room games support up to 8 players (Operation Zero up to 6, Arena Clash up to 12), spectators who join mid-round, and an in-room chat with reactions.

<table>
<tr>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/quiz.webp" alt="Gamer Quiz" width="100%"><br>
<b>🧠 Gamer Quiz</b> · <sub>Solo</sub><br>
<sub>Answer themed question sets, build streaks, and climb the score ladder.</sub>
</td>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/reaction.webp" alt="Reaction Test" width="100%"><br>
<b>⚡ Reaction Test</b> · <sub>Solo</sub><br>
<sub>Hit the button the instant it turns green — quick rounds that measure your reflexes.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/typing.webp" alt="Typing Challenge" width="100%"><br>
<b>⌨️ Typing Challenge</b> · <sub>Solo</sub><br>
<sub>Race the clock for speed and accuracy. Copy-paste is blocked, so every word is yours.</sub>
</td>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/snake.webp" alt="Snake" width="100%"><br>
<b>🐍 Snake</b> · <sub>Solo</sub><br>
<sub>The arcade classic: eat, grow, and don’t bite your own tail.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/g2048.webp" alt="2048" width="100%"><br>
<b>🔢 2048</b> · <sub>Solo</sub><br>
<sub>Slide and merge tiles to reach 2048 — swipe or use the arrow keys, with 3 undos per game.</sub>
</td>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/space.webp" alt="🚀 Space War" width="100%"><br>
<b>🚀 Space War</b> · <sub>Solo</sub><br>
<sub>Vertical shooter: waves of enemies, power-ups (shield, triple shot, rapid fire) and score chasing.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/flap.webp" alt="🦅 Flappy Bird-style" width="100%"><br>
<b>🦅 Flappy Bird-style</b> · <sub>Solo</sub><br>
<sub>Tap to fly through the pipes — it speeds up and the gap shrinks as you score.</sub>
</td>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/xo.webp" alt="⭕ X O" width="100%"><br>
<b>⭕ X O</b> · <sub>Solo</sub><br>
<sub>Tic-tac-toe vs the computer with 3 levels (the hardest one is unbeatable).</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/guess.webp" alt="Guess the Game" width="100%"><br>
<b>🎯 Guess the Game</b> · <sub>Rooms</sub><br>
<sub>Decode emoji clues and name the game before your friends do.</sub>
</td>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/memory.webp" alt="Memory Duel" width="100%"><br>
<b>🧩 Memory Duel</b> · <sub>Rooms</sub><br>
<sub>Flip cards, remember positions, and out-match your opponents.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/spy.webp" alt="Outside the Story (Spy)" width="100%"><br>
<b>🕵️ Outside the Story (Spy)</b> · <sub>Rooms</sub><br>
<sub>One player has no idea what the topic is. Bluff, question, and expose the spy.</sub>
</td>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/who.webp" alt="Guess the Character" width="100%"><br>
<b>🎭 Guess the Character</b> · <sub>Rooms</sub><br>
<sub>Ask yes/no questions and work out who the secret character is.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/chess.webp" alt="Chess" width="100%"><br>
<b>♟️ Chess</b> · <sub>Solo · Rooms</sub><br>
<sub>Play locally, against the bot, or online in a room with spectators.</sub>
</td>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/zero.webp" alt="Operation Zero" width="100%"><br>
<b>💣 Operation Zero</b> · <sub>Solo · Co-op rooms</sub><br>
<sub>A co-op bomb-defusal game: the Defuser, the Expert and the Observer must talk to each other to crack the code before time runs out.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/imp.webp" alt="The Best Impostor" width="100%"><br>
<b>🤖 The Best Impostor</b> · <sub>Rooms · 4–8 players</sub><br>
<sub>A pixel-art social-deduction game on three maps (a haunted mansion, a spaceship, an underground bunker or an Egyptian alley; host's choice): free real-time movement, tasks, kills, sabotage, emergency meetings and voting. Includes a walkable lobby, cinematic role-reveal / kill / meeting cutscenes, real sound effects, and host settings (task count, impostor count, kill cooldown, speed, vision). Art is generated by <code>tools/impostor-art.js</code>.</sub>
</td>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/det.webp" alt="The Detective" width="100%"><br>
<b>🕵️‍♂️ The Detective (المحقق)</b> · <sub>Local pass-and-play (4–8) or online rooms (4–9)</sub><br>
<sub>A story-driven mystery: a narrator (a player or the automatic system) reads the case file, every player gets a secret character card (one is the culprit), then each round reveals a new clue, players defend themselves around a circular table and vote someone out. 8 full cases (hotel, museum, yacht, archive file, will, lab, theatre, corporate fraud) each with its own banner in <code>assets/detective/cases/</code> with 10 clues each. Case data lives in <code>assets/detective/cases.json</code>.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/run.webp" alt="Shadow Escape" width="100%"><br>
<b>🏃 Shadow Escape (هروب الظل)</b> · <sub>Solo</sub><br>
<sub>Side-scrolling parkour across 6 levels — auto-run, jump, slide, wall-run and ledge grab while a security squad chases you.</sub>
</td>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/race.webp" alt="Street Race" width="100%"><br>
<b>🏎️ Street Race</b> · <sub>Solo</sub><br>
<sub>Dodge traffic across 3 lanes, grab nitro and see how far you can drive.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/slice.webp" alt="Fruit Slice" width="100%"><br>
<b>🍉 Fruit Slice</b> · <sub>Solo</sub><br>
<sub>Swipe to slice the fruit, dodge the bombs and chase a high score.</sub>
</td>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/hunt.webp" alt="The Chase (Hunt)" width="100%"><br>
<b>🔎 The Chase (الملاحقة)</b> · <sub>Rooms · 3–8 players</sub><br>
<sub>Pixel-art hide and seek: one or two seekers wait blindfolded while everyone else hides. When the timer ends the chase begins — anyone caught becomes a seeker too, and the last hider standing wins. Host picks the map, timings and speed; includes cutscenes for round start, catches, the last hider and the finish.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/arena.webp" alt="Arena Clash" width="100%"><br>
<b>🏟️ Arena Clash (صراع الأرينا)</b> · <sub>Rooms · 4–12 players</sub><br>
<sub>A Stumble-Guys-style elimination party game with a 2.5D camera and jelly-bean characters: parkour race, shrinking-platform brawl, star collecting and crumbling tiles. Every round knocks players out until one champion remains. Each challenge has its own themed world (candy, lava, cosmos, ice).</sub>
</td>
<td width="50%" valign="top" align="center">
<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/banners/devil.webp" alt="Level Devil" width="100%"><br>
<b>😈 Level Devil (ليفل ديفل)</b> · <sub>Solo</sub><br>
<sub>Single-screen pixel platformer full of treacherous traps — hidden spikes, crumbling floors, falling ceilings, runaway doors, saws and reversed controls. Part 1 (Hell 🔥) has 8 levels and Part 2 (Desert 🏜️) has 8 more (wind, patrolling scorpions, rolling boulders, quicksand, mirages), with a progress map and XP for each first clear; Part 3 (Night) is coming soon.</sub>
</td>
</tr>
</table>

---

## 🏆 Player Progression

- **Player Accounts** — sign up and log in.
- **Player Profiles** — display names and avatars.
- **XP & Levels** — earn experience and progress.
- **Achievements** — unlock badges through milestones.
- **Player Statistics** — track scores and performance.
- **GZ Coins & Shop** — swap XP for **GZ**, the site’s official currency (10 XP = 1 GZ), and spend it on frames, titles, name colors and avatars. Limited-time sales and stock are supported.
- **Friends & Invites** — add friends, review incoming/outgoing requests, view friends in a compact avatar grid in the Android app, and invite them straight into a room.
- **Leaderboard** — one general ranking by total XP (top 13), plus your own rank (e.g. #18) if you are outside the top.
- **Expanded Cosmetics Shop** — 36 additional cosmetic items across avatar frames, player titles and name colors, alongside the existing avatar bundles and limited-time offers.
- **Private Rooms** — pick *public* or *private* when creating a room. Private rooms are never listed; players join with an 8-character code or the room link.
- **Events & Tournaments** — participate in community activities.
- **Admin Dashboard** — manage content, games, events, the shop, anti-cheat limits, and view usage statistics (daily players, games played, shop and GZ economy).

---

<div align="center">

<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/assets/Banner2.png" alt="GZ Arena Secondary Banner" width="100%">

</div>

## ✨ Experience & Design

- Arabic-first interface with RTL support.
- Responsive layouts for mobile and desktop.
- Dark interface with gaming-inspired colors.
- Touch-friendly controls for supported games.
- Clear game navigation and player progression.
- Interactive elements and dynamic game experiences.
- Unified in-code SVG icon set (`js/icons.js`) — no dependency on an external icon font; nav icons are inlined in `index.html`.
- Polished header (gradient accent line, active-page indicator), a responsive footer with **Sponsor Us 💜**, **Star us on GitHub ⭐**, and **Download App 📲** actions, plus a floating back-to-top button.
- Footer download always points to the latest published Android APK release; administrators can monitor release download counts in the statistics dashboard.
- Centered footer attribution linking to the project developer.
- **Daily quests, weekly challenge & news** (home page): 3 daily quests (easy/medium/hard → 25/50/100 XP) and a weekly challenge (250–450 XP) are generated deterministically from the date (`js/daily.js`); progress is tracked on the device after each finished round, and **claiming** writes a stamp to `users.qc` (guarded by `qcOk()` in `firestore.rules`: one new key per update, only today's/this week's keys, XP capped at 500). Days roll over at 00:00 UTC, weeks start Saturday 00:00 UTC. Admins can override the weekly challenge and publish **news** (optionally with a push notification) from **Admin → News**.
- **Automatic notifications** (`worker/gz-push.js`): with a Cron Trigger (`* * * * *`) the Worker schedules Cairo-time campaigns — new daily quests, evening reminder, weekly-challenge start (Sat) / last day (Fri), optional weekend invite (Thu) — respecting quiet hours and a max of 2 automatic notifications per day, and sends them in batches (set `BATCH_SIZE` on a paid plan). Toggles and hours are managed from **Admin → Notifications**.
  - Event-driven automatic notifications (toggle in Admin → Notifications): **new shop items** (adds are batched; one push after 10 quiet minutes, max 2/day), **overtaken in the top 5** (the client reports the overtake, the Worker re-verifies against Firestore `users` by XP and rate-limits to once per 6 h per player), **event starts in 1 hour** (cron queries `events.date`, once per event). Friend room invites already notify via the existing `invite` push.
- **Zen — the site assistant** (`js/zen.js`): a floating two-colour (purple + yellow) bot icon (drawn in SVG) on the right edge, level with the back-to-top arrow, opens a chat with *Zen*, GZ Arena's mascot. It starts with suggested questions and answers about the games, XP/GZ, shop, rooms, the app and the site owner from a built-in Arabic knowledge base, with fuzzy matching for free-typed questions. Hidden inside games/rooms. An optional AI endpoint can be plugged in later via `initZen({ai:url})` for questions outside the knowledge base.
- **Seasons** (`js/season.js`, `config/season`, publicly readable): time-limited site-wide themes that are **data-driven** — the doc holds name/emoji/blurb, colours (`th`), particle effect (`fx.k` = rise/fall/twinkle + colours) and an optional banner, so a new season can be started from Admin → Shop → 🎨 Seasons with **no app update** (presets: Aura Warriors ⚡, Frost ❄️, Neon Racer 🏎️, Galaxy 🚀, or custom). First season: **Aura Warriors**, 10 days, with 12 exclusive shop items (3 art frames in `js/frames-art.js`, name colour, title, 6 original avatars from `tools/gen_aura_avatars.py`, a bundle). Items carry `se` + `until`, so they vanish after the season while owners keep them. During a season the hero banner is replaced by `banner` (`assets/seasons/aura.webp`). In the Android app, any `assets/*` image missing from the installed build is fetched from the live site automatically, so new banners/avatars show up without an APK rebuild (new *code*, e.g. new art frames, still needs one).
- Bottom navigation on mobile with consistent icons and a per-icon animation (respects *reduced motion*).
- The admin link lives in the admin's own profile page instead of the public header.
- Profile page uses collapsible sections (titles, recent matches, achievements, edit profile), a friends avatar grid and a larger avatar picker, on both the website and the app.
- Avatar loading is hardened: images that finished loading before the page attached listeners are revealed immediately, failed requests are retried once, and a short fallback prevents blank slots.
- Shop catalogue: frames, titles and name colours (48 default items across all rarities), avatar packs, level-reward avatars and exclusive avatars. Admins seed missing defaults with **Shop → Seed default items** and official packs with **Seed official packs**; **Check avatar/pack images** verifies every image reference.
- Frames: classic circle / rounded-square / octagon rings with animated effects (glow, pulse, spin, dashed orbit, double ring, fire, neon flicker, hue spectrum), plus **5 premium anime/action art frames** drawn entirely in code (`js/frames-art.js`, original SVG art with CSS animation): *Ink Brush*, *Royal Gold*, *Blue Soul Flame*, *Thunder* and *Crimson Samurai* (priced at ~10× the classic top frame). They extend slightly outside the avatar. Admins add them via **Shop → Seed defaults**; any frame's effect can be switched in the admin form.  Name colours support animated effects too.
- **Multi-account switching**: a signed-in player can add up to 5 accounts on the same device (Profile → *Switch account*). Each account keeps its own independent Firebase session, so switching needs no password; removing an account signs it out on that device.
- Shop v2: hero balance header, collapsible XP→GZ converter, sticky category tabs with search, sort and *hide owned* filters, sectioned *All* view (deals, packs, frames, colours, titles, avatars), avatars grouped by pack, rarity-coloured cards with shine for epic/legendary. Admin **Seed official packs** also repairs broken/placeholder (`ph-*`) avatar items and completes missing pack members.
- Accounts list survives app reinstall: linked accounts (email, name, avatar only — never passwords) are stored in `users/{uid}/accs`; after reinstalling and signing in to one account, the others reappear in *Switch account* as 🔑 *Sign in* entries with the email prefilled. Requires the updated `js/firestore.rules`.
- Shop purchase errors are reported precisely (quota exhausted, offline, conflict, rules not published) instead of failing silently.

---

## 🧩 Technology Stack

<div align="center">

<img src="https://img.shields.io/badge/HTML5-7C3AED?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
<img src="https://img.shields.io/badge/CSS3-6D28D9?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
<img src="https://img.shields.io/badge/JavaScript-5B21B6?style=for-the-badge&logo=javascript&logoColor=white" alt="JavaScript">
<img src="https://img.shields.io/badge/Firebase-4C1D95?style=for-the-badge&logo=firebase&logoColor=white" alt="Firebase">
<img src="https://img.shields.io/badge/Firestore-3B1B70?style=for-the-badge&logo=firebase&logoColor=white" alt="Cloud Firestore">
<img src="https://img.shields.io/badge/Supabase-31205A?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase Realtime">
<img src="https://img.shields.io/badge/GitHub%20Pages-24104A?style=for-the-badge&logo=githubpages&logoColor=white" alt="GitHub Pages">

</div>

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive layouts |
| Vanilla JavaScript (ES Modules) | Game logic and application behavior |
| Firebase Authentication | User authentication |
| Cloud Firestore | Player, room and game-related data |
| Supabase Realtime (Broadcast) | Ephemeral live data — The Best Impostor player positions — with an automatic Firestore fallback |
| Google Fonts | Cairo and Changa typography |
| GitHub Pages | Static website hosting |

---

## 🚀 Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/g-z-arena/g-z-arena.github.io.git
cd g-z-arena.github.io
```

### 2. Configure Firebase

GZ Arena uses Firebase Authentication and Cloud Firestore.

1. Create a project in the Firebase Console.
2. Register a Firebase Web App.
3. Enable Email/Password authentication.
4. Create a Cloud Firestore database.
5. Configure the Firebase web-app settings in the application.
6. Configure administrator permissions in the application and Firestore Security Rules.
7. Add the development and production domains to Firebase Authentication's authorized domains.

> Never publish private credentials, service-account keys, or personal account details in public documentation.

### 3. Start a local server

The application uses JavaScript ES Modules, so run it through a local HTTP server.

```bash
python -m http.server 8000
```

Open the following address in your browser:

```text
http://localhost:8000
```

---

## 🌐 Deployment

GZ Arena is designed to run as a static website using GitHub Pages.

1. Open the repository's **Settings**.
2. Navigate to **Pages**.
3. Select **Deploy from a branch**.
4. Choose the `main` branch and `/ (root)` folder.
5. Save your settings and wait for deployment.

### Live Website

**https://g-z-arena.github.io/**

---

## 🗂️ Project Structure

```text
g-z-arena.github.io/
│
├── index.html            # app shell, styles, router, rooms, shop, admin
├── chess.js              # chess engine + UI (lazy-loaded)
├── quiz.js · quizdata.js # quiz mode and built-in questions
├── ui.js                 # themed modals and custom dropdowns
├── sw.js                 # service worker (caches avatars, logo, game banners, impostor assets)
├── 404.html              # SPA redirect for GitHub Pages
├── robots.txt · sitemap.xml
├── Logo.png · favicon.* · apple-touch-icon.png
├── capacitor.config.json · package.json   # Android app (Capacitor) configuration
│
├── js/
│   ├── icons.js          # in-code SVG icon set (auto-replaces <span class="ms">name</span>)
│   ├── daily.js          # daily quests + weekly challenge logic
│   ├── season.js         # time-limited seasons: theme, embers FX, countdown, exclusive items
│   ├── onboarding.js     # 5-step animated tour for new players
│   ├── zen.js            # Zen assistant (floating icon, chat UI, knowledge base)
│   ├── frames-art.js     # premium anime/action avatar frames (SVG generated in code)
│   ├── firestore.rules   # Firestore Security Rules (publish in Firebase Console)
│   └── games/            # guess, spy, memory, who, quiz, snake, g2048, xo, space, flap, race, slice, run, reaction, typing, zero, impostor, detective
│
├── assets/
│   ├── banners/          # one banner per game (webp)
│   ├── impostor/         # mansion map + ship/ (spaceship map, built by tools/gen_ship.py) + bunker/ (underground base, built by tools/gen_bunker.py) + alley/ (Egyptian alley, built by tools/gen_alley.py), bots, data and sfx/ sound effects for The Best Impostor
│   ├── detective/        # cases.json — case files for The Detective
│   ├── games/            # sprites used by solo games (fruits.png for Fruit Slice)
│   ├── avatars/
│   ├── gz-coin.png       # GZ currency icon
│   └── og-image.jpg      # social-sharing preview
│
├── app/                  # Android app: build script, native bridge, push, local-network (LAN) mode
├── worker/gz-push.js     # push-notification Worker (scheduled campaigns + event-driven pushes)
├── tools/                # asset generators (banners, maps, avatars) and one-off patch scripts
├── resources/            # app icon and splash source images
├── patches/              # .patch files applied by the "Apply patch" workflow
└── .github/workflows/    # android.yml, apply-patch.yml, apply-push-patch.yml
```

The core of the frontend lives in `index.html`; each game is a lazy-loaded module under `js/games/` that plugs into the room system through a small `install(ctx)` contract.

---

## 📱 Android app (APK)

GZ Arena is also distributed as a native Android app built with **Capacitor 6**. The website is packaged inside the APK rather than loaded from the live website. The build bundles Firebase and Supabase locally, downloads and vendors the Cairo/Changa and Material Symbols fonts, and includes the native bridge. This keeps the app independent of the browser address bar and lets supported features run without an internet connection.

**[⬇ Download the latest GZ Arena APK](https://github.com/g-z-arena/g-z-arena.github.io/releases/latest/download/GZ-Arena.apk)** — this stable URL always targets the latest published GitHub Release (the APK asset is named `GZ-Arena.apk`). The website footer's **Download App** button uses the same latest-release destination.

### In-app updates

On Android the app checks the latest GitHub Release (at most once a day, or manually from App Settings) and shows an **update screen** with the size and release notes. *Update now* downloads the APK with a progress bar (`AppUpdatePlugin.java`), verifies it is a valid APK of the same package, then opens Android's installer. Android requires the user to confirm the install (one tap; a one-time "install unknown apps" permission is requested), after which the app restarts on the new version — silent updates are not possible outside Google Play/system apps. Write `[force]` in the Release description to make an update mandatory (no *Later* button). The APK must be signed with the same key as the installed one.

### Offline support


When the device has no internet connection:
- **Available offline:** solo Snake, Reaction Test, Typing Challenge and Gamer Quiz, plus local chess (vs bot / pass-and-play).
- **Requires internet:** sign-in, online rooms, leaderboards, events, the shop and other account-backed features. The app displays an offline/connection state for online features.
- Results played offline by a signed-in player are stored on the device and synced automatically when the connection returns.
- **Your profile opens offline** from the cached copy (with cached avatars/shop items). Name and avatar edits made offline are saved on the device, shown immediately, and pushed to Firestore (becoming public) as soon as the connection returns. Username claims, friends and other players' profiles still need internet.
- Solo games available offline also include 2048, X O, Space War and Flappy-style.

### Native features and app settings

The Android app includes:
- Native splash screen and Android status-bar styling.
- Haptic feedback for button interactions and win/lose events; it can be switched off.
- Android back-button handling and a native share sheet for sharing rooms and player profiles.
- Network-state detection and an offline notice.
- A dedicated **App Settings** panel (gear icon) with controls for vibration, keeping the screen awake during games/rooms, immersive full-screen gameplay, and a daily local reminder with a configurable time.
- App version/build information and manual update checking. The app also checks for a newer GitHub Release periodically (at most once per day) and notifies the player when an update is available.
- App and website share the same profile experience: collapsible profile sections (state remembered per device), a compact friends avatar grid, and an improved avatar picker.

### Build and publish the APK (GitHub Actions)

1. Add these repository secrets (Settings → Secrets and variables → Actions): `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
2. Create a signing keystore once, for example:
   ```bash
   keytool -genkeypair -v -keystore gz.keystore -alias gzarena -keyalg RSA -keysize 2048 -validity 12000
   base64 -w0 gz.keystore
   ```
   **Back up the keystore securely. Every update to an installed release must use the same signing key. Never commit the keystore or its passwords.**
3. Run **Actions → Build Android APK → Run workflow**. The workflow can publish a GitHub Release, or build an artifact only. Alternatively, push a version tag such as `app-v1.0.4` to trigger a release build.
4. Download `GZ-Arena.apk` from the generated Release or workflow artifact and install it on an Android device.

If signing secrets are absent, the workflow creates a **debug-signed** APK for testing. It cannot update an app installed with a differently signed release APK. For public distribution and seamless in-place updates, configure the release signing secrets first.

### App download statistics

The admin dashboard's **Statistics** tab reads APK download counts from the repository's GitHub Releases and displays the total and per-release counts. These are GitHub asset download counts, not unique-player or install counts. The footer download button follows the latest release automatically, so its URL does not need to be changed for each version.

### Android build files

```text
capacitor.config.json         # Android app ID, app name, splash/status-bar/notification settings
package.json                  # Capacitor plugins and build dependencies
app/build-www.mjs             # prepares www/, bundles Firebase/Supabase/native bridge, vendors fonts
app/firebase-entry.js         # Firebase bundle entry point
app/supabase-entry.js         # Supabase bundle entry point
app/native.js                 # native bridge: splash, haptics, notifications, wake lock, share, updates
app/patch-android.mjs         # version code/name, optional signing, registers native plugins + manifest
app/lan/                      # local-network (hotspot) mode: JS shims + Java LanHub/LanHostPlugin
app/lan/android/AppUpdatePlugin.java  # in-app APK download + installer launch
resources/                    # app icon and splash source images
resources/ic_stat_icon.png    # Android notification small icon
.github/workflows/android.yml # automated APK build and GitHub Release publishing
```

### Applying patch files from GitHub

The **Apply patch** workflow (`.github/workflows/apply-patch.yml`) applies a `.patch` file stored in the repository and commits the result to `main`, so no local git commands are needed: upload the file to `patches/`, open **Actions → Apply patch → Run workflow**, and keep or change the patch path (default `patches/gz-arena-updates.patch`). The patch file is deleted after it is applied. `apply-push-patch.yml` is an older one-off workflow that runs the scripts in `tools/apply-*-patch.mjs`.

> Add `localhost` to Firebase Authentication → Settings → Authorized domains (the app runs on `https://localhost`) and ensure the Firebase Web API key restrictions allow the app's localhost origin.

---

## 🩺 Diagnostics

Open **`/diag`** while signed in (admins also get a shortcut button in the admin panel). It runs real checks against your own account: Firestore permissions (profile, room create/update/chat), the **shop** (read + purchase-shaped transaction without changing data) and **Supabase Realtime** (HTTP, raw WebSocket, and a broadcast send/receive round-trip with latency).

> If a Firestore check returns `resource-exhausted`, the Spark plan's daily quota is used up; it resets automatically.

---

## ⚙️ Realtime & Firestore usage

- Firestore's free (Spark) plan has daily read/write quotas. To reduce usage, The Best Impostor sends player positions over **Supabase Realtime Broadcast** (channel `gz-imp-<roomId>`) with dead-reckoning (updates only on meaningful change); if Supabase is unreachable it falls back to Firestore.
- The Supabase **anon** key in the client is public by design; never put a `service_role` key in the repository.
- Game timers use a corrected clock (synced from the site's HTTP `Date` header) so players with a wrong device clock don't see broken cooldowns or vote timers.

---

## 🔐 Security

- Publish `js/firestore.rules` in the Firebase Console (Firestore → Rules) after every update, and set your admin e-mail inside it. Private rooms rely on the `pv` flag and 8-character code rules in that file.
- Restrict administrative operations to authorized accounts.
- Do not rely on client-side checks as the only authorization mechanism.
- Never publish service-account credentials or private keys.
- Avoid including personal account identifiers in public documentation.
- Review database permissions before deploying changes.

---

## 🤝 Contributing

Contributions, suggestions, and bug reports are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test the application locally.
5. Submit a pull request with a clear description.

---

## 📄 License

No license file was identified in the repository during this review.

Until a license is added, reuse, modification, and redistribution permissions should not be assumed.

---

## 🆕 Recent updates
- **📊 عدّاد قراءات/كتابات Firestore (من غير دفع)** — Cloud Monitoring محتاج تفعيل الدفع، فبدّلناه بعدّاد تقديري: الموقع بيعدّ قراءاته وكتاباته (`getDoc`/`getDocs`/`onSnapshot`/`setDoc`… ) ويبعتها للـWorker كل دقيقتين (`POST /usage`) فتتخزّن في D1 (جدول `usage`) بالساعة وباسم المجموعة. كارت «صحة الموقع» بيعرض آخر 24 ساعة ونسبتها من حد 50,000 وأكتر المجموعات قراءةً. مش بيحسب قراءات قواعد الأمان ولا قراءات الـWorker؛ الرقم الرسمي في Firebase Console ← Firestore ← Usage.
- **🟢 حالة الأونلاين عبر Supabase Presence** — حالة الأصحاب (أونلاين / بلعب إيه / في غرفة) بقت بتتبادل عبر Supabase Realtime بدل قراءات وكتابات Firestore (كانت نبضة كتابة كل ≥90 ثانية + حتى 30 قراءة كل ~2 دقيقة لكل لاعب). لو الاتصال فشل أو وصلنا حد الاتصالات بيرجع تلقائي للطريقة القديمة. الاتصال بيتقفل بعد دقيقة من إخفاء التاب. عدّاد «أونلاين دلوقتي» في لوحة الأدمن بقى بيقرأ من نفس القناة.
- 😈 **Level Devil icon**: redesigned as a grinning purple devil face that matches the other game icons.
- ⚡ **Fewer Firestore reads**: events page is bounded (last 30 days, max 40), the open-rooms list pauses after a minute in a hidden tab, and the purchase diagnostic no longer reports `spent > xp` (the published rules already tolerate it).
- 🧪 **Admin preview** for Arena and Hunt: the host (when admin) can start a room alone from the lobby — Arena loops endless rounds without elimination; Hunt runs as seeker or hider. Preview rounds give no XP and no results.
- 📰 **/news page nav**: sticky pill tab bar with per-type icons and counts, a sliding highlight, and staggered card animations (respects reduced-motion).
- 📰 **News**: the home news section is now a horizontal carousel (latest 8, arrows on desktop) and «عرض المزيد من الأخبار» opens a dedicated news page at `/news` with all news and tag filters. Also removed the last Level Devil quip from the win card.
- 🧹 **Level Devil**: removed the taunt pop-ups (level intro and on-death messages).
- ↔️ **Home carousels** (مميز النهارده / المتجر): left/right arrow buttons for mouse users on desktop (hidden on touch devices, which keep swiping).
- 😈 **Level Devil — 12 new levels**: Part 1 (Hell) grows to 8 levels and Part 2 (Desert 🏜️) is live with 8 levels and its own sand theme. New traps: wind zones, patrolling scorpions, rolling boulders, quicksand pits. Every level is checked by an automated solver (solvable) and naive runs die.
- **ملء الشاشة التلقائي للألعاب الأفقية**: ليفل ديفل وهروب الظل بيدخلوا ملء الشاشة الحقيقي + قفل أفقي أول ما المرحلة تبدأ ويخرجوا لما ترجع للقايمة. صراع الأرينا والملاحقة والمخادع الأفضل بيدخلوا تلقائي عند بدء اللعب (لو المتصفح طلب لمسة، أول لمسة بتدخّله) ويخرجوا عند الرجوع للوبي، وشريط الحالة/الريأكت محجوز له مكانه فوق مساحة اللعب. (`js/fullscreen.js`)
- 😈 **Level Devil (ليفل ديفل)** — new solo pixel platformer (`js/games/devil.js` + `devil-core.js`): 4 original levels in Part 1 (Hell), 8 trap types, mobile buttons + keyboard, level map with saved progress, XP on first clear, leaderboard score from levels cleared and deaths. Every level is verified solvable by an automated A* solver. Parts 2 and 3 are marked «coming soon». Added to Zen, banners and Firestore rules (`scores.devil`).
- 📰 **Home news shows all your posts**: the feed used to fetch only the 6 newest posts and show 4. It now fetches up to 40 (pinned first), shows 6 and a «عرض كل الأخبار» button that expands the rest.
- 🎮 **Home shows 7 games** (Arena, Chase, Best Impostor, Detective, Spy, Chess + one more) with a «عرض مزيد من الألعاب» button to the full Games page.
- ⬇️ **App update screen redesigned**: logo with a live progress ring, big percentage, downloaded/total MB, three-step chips (download → check → install), release notes in a scroll box, and matching permission / failed / ready screens. The progress screen now updates in place instead of re-rendering on every percent.
- 📷 **Custom avatar hardening**: an unrecognised `img:` avatar value never shows as raw text any more (falls back to 😎), the image retry keeps its `?v=` cache key, and the stored-value check accepts longer ids/versions.
- 🖼️ **بنر صراع الأرينا + خلفية هيدر المتجر**: بنر اللعبة في الاستراحة والكروت، وبنر المتجر خلفية لهيدر المتجر مع تظليل يحافظ على قراءة النص.
- 🏟️ **صراع الأرينا — تطوير بصري**: ثيم مخصص لكل تحدي (حلوى، حمم، فضاء، جليد) بخلفيات وجبال وجزر وبالونات وكواكب وأعمدة، أرضية متحركة، جسيمات (بتلات/شرر/ثلج)، أسطح بتزيين وحواف مشطوفة، إكسسوار مختلف لكل لون، غبار الجري، رذاذ السقوط، واهتزاز كاميرا عند الضرب. كله مرسوم بالكود بدون ملفات خارجية.

- **New game: صراع الأرينا (Arena Clash)** — a Stumble-Guys-style elimination party game for 4–12 players. 2.5D perspective camera behind a new jelly-bean character, drawn on canvas (`js/games/arena-engine.js`, game/room logic in `js/games/arena.js`). Four challenges — parkour race (spinning bars, moving platforms, sliding walls, wind beams, stepping stones, checkpoints), push-off battle on a shrinking disc with spinners, star scramble, and falling tiles — with every obstacle a pure function of the synced clock, so all players see the same thing without syncing it. Each round qualifies the top ~half; the last round leaves one champion. Eliminated players spectate. Positions go over Supabase Realtime (`gz-arn-<room>`), round state lives in the room doc. XP by final placement. Lobby options: mixed challenges or a single one, qualification ratio. `arena` added to `gamesOk`/`statGames` in `firestore.rules` (redeploy rules).

- 📷 **Custom avatar** — a one-time shop item «أفاتار مخصص» (`cu_avatar`, 10,000 GZ, type `cav`). Owners pick any image from their device (≤ 5 MB), choose the square area in a visual cropper (drag the box, drag the corner handles, slider or wheel to resize, live circle/square preview) and upload. The crop is exported as a 320×320 WebP and sent to the Worker (`POST /cavatar {op:'put'}`), which checks ownership (`inv`), the image magic bytes and size (≤ 150 KB), rate-limits (20 s), stores it in D1 table `cav` and writes `cuAv` on the user doc. Images are served publicly from `GET /cav/<uid>?v=<n>` with immutable edge caching (no Firestore reads). `avatar` can only be set to `img:cu/<uid>-<n>` when it equals `cuAv` (rules). Entry points: shop card, bag → avatars tab, studio group «📷 صورتي». The owner can delete their picture; the admin can delete anyone's from the player modal. **Needs:** Worker redeploy, rules deploy, and the shop seed so `cu_avatar` exists in Firestore.

- ⭐ **Exclusive avatars: visual picker** — in admin → players → a player, «أفاتار حصري» now shows a grid of every image in `assets/avatars/exclusive/` (listed live via the GitHub contents API, 5-min cache, 🔄 to refresh). Tap one to select it; tiles already granted to someone show 👤 (✔️ if this player has it) with the owner's name on hover. The manual file-name box stays as a fallback.
- 🖼 **Image frames (no code drawing)** — a new shop frame style `fx:'img'`: the frame is a transparent PNG/WebP/GIF/APNG in `assets/frames/` laid over the avatar (`img` file + `fsc` size 100–200%, default 130%). Admin → shop → frame → «🖼 صورة جاهزة» shows a picker of the files in `assets/frames/` (marks the ones already used), a size slider and a live preview. Frames render everywhere through `frWrap` (shop, bag, profile, leaderboards, rooms).

- 🕶️ **Zen updated**: the season answer is now **dynamic** — it reads the active season from the same `gz_season` cache the site uses (name, emoji, blurb, days left, theme), so it shows «ليالي الثلوج» now and any future season automatically (a no-season answer when none is running). New knowledge entries: الملاحقة, Ghost mode, lucky wheel, gift codes, gifts + wishlist, profile studio; the games lists now include Hunt.

- 🎬 **الملاحقة — Cutscenes:** مشهد بداية للهارب (كشّاف وروبوت بيجري) وعيون الملاحِق وهي بتتفتح، صفّارة إنذار لما الملاحقة تبدأ، مشهد لحظة الإمساك للماسك والمتمسك، نبض أحمر وتنبيه لما يفضل هارب واحد، عدّاد آخر 5 ثواني، ومشهد نهاية (دايرة كشّاف بتضيق على الملاحِقين / شروق شمس للهاربين) قابل للتخطّي بالضغط. بيحترم تقليل الحركة.
- **New game: الملاحقة (Hunt)** — hide-and-seek for 3–8 players on the Impostor maps. 1–2 seekers wait blindfolded while the others hide in marked spots (✦); then a timed chase: seekers search spots or tag exposed players, caught players become seekers, last hiders standing win (or the seekers if everyone is found). Host options: map, seekers, hide/chase time, speed, vision. Needs the updated `firestore.rules` (adds `hunt` to the allowed games).
- **Visitor landing refresh**: compact 2-column game wall with readable text, tighter hero (stats visible on first screen), compact steps/features on mobile, a 👻 Ghost shortcut, and a fix for the games marquee showing icon names as plain text.
- **Admin shop tab redesign**: KPI strip, smart alerts (stale / expired-but-visible / low stock / ending soon) with one-click actions, best sellers + revenue by category, search + type/status/rarity filters + sorting, a visual catalog with multi-select bulk actions (sale, end sale, hide, show, delete), and the editor / packs / tools tucked into collapsible drawers.
- **Room leave guard + game-preference stats**: clicking any internal link (bottom nav, header, footer) or pressing Back while inside a room now asks for confirmation and, if accepted, really leaves the room (before, it only left visually). Admin → الإحصائيات: new «🎯 تفضيل اللاعبين للألعاب» card ranks every game by plays with share %, trend vs the previous period and «favourite» / «candidate for replacement» badges (games with zero plays included). Removed the daily-games and daily-signups charts, the hardest-questions card and the top-5 XP card (this also removes two full-collection reads), and simplified the daily bar chart labels.
- **Site health dashboard + fewer Firestore reads**: admin → الإدارة → «🩺 صحة الموقع» shows Worker cron heartbeat, Firestore/Auth latency through the Worker, online now / DAU / total users, D1 counters, and real Firestore reads/writes for the last 24h (Cloud Monitoring, needs the *Monitoring Viewer* role on the Worker service account) with a free-tier quota bar. Read savings: quiz questions and guess puzzles are cached (20 min in memory, 1 h in the browser) instead of being re-read on every game start, and the quiz-games list is refreshed every 30 min instead of 5.
- **Impostor robot cosmetics**: 10 hats (`rh_*`) and 6 movement trails (`rt_*`) drawn in code (`js/botfx.js`, no images), sold in the shop under «🎩 قبعات الروبوت» / «✨ آثار الروبوت», equipped from the bag, and shown on every player's robot in the Impostor lobby and in-game (player ids travel in `rooms/{id}.players[uid].hat/.trl`). Needs the new `eqOk` rules published, then admin → المتجر → «تهيئة العناصر الافتراضية» to create the items.
- **Gift codes + Ghost cleanup**: players redeem a code from a new card in their own profile (one use per player, enforced atomically in the Worker/D1, 8 wrong tries per 10 min, not for guests/Ghost). Admin tab «🎟️ أكواد الهدايا» creates single/bulk codes (GZ, XP, shop items, max uses, expiry, note), toggles, deletes and shows who used each code. Admin → الأمان has a Ghost cleanup card (OFF by default, min 14 days idle, preview, run now, 4 accounts per 5-min cron run, only `@ghost.gzarena.app` accounts). Needs `worker/gz-push.js` redeploy; no rules change.
- **Admin lucky-wheel tab rebuilt**: stats cards + 14-day bar chart + top gifted items; a visual slice editor (colour, icon, label, kind, amounts, rarities, weights, mystery-box pool) with live probabilities, average payout per spin, warnings and a live wheel preview with a test spin; cooldown days, a pause switch, ×0.5/×1.5/×2 amount scaling; reopen the wheel for one player (by username) or everyone; last 15 spins; JSON kept under “advanced”. The Worker gained `stats` extras, `recent`, `reset` and `off` (paused) — **redeploy `worker/gz-push.js`**.
- **Ghost mode** (play without an email): from the login modal, “👻 العب كـ Ghost” gives a random identity (name like `Gamer209`, username like `@gz_gamer290`) and asks only for a password. Behind the scenes it is a normal Firebase email/password account whose internal email is `<username>@ghost.gzarena.app` (never emailed). Ghosts can play, chat and add friends, but no XP, stats, shop, quests, streaks, wheel or gifts, and they cannot change their name/username. This is enforced in `firestore.rules` (`ghostMail()`/`ghostOk()`, the `gz_` username prefix is reserved for Ghosts) and in the Worker (`/wheel` returns `ghost`). A Ghost can link a real email from the profile page (verification link) to become a full account and keep its friends. **Publish `js/firestore.rules` and redeploy `worker/gz-push.js`.** There is no password recovery for Ghosts.
- **5 new girls avatar packs (31 avatars)**: مقاتلات من كل مكان (7, 750), فتيات السحر والنجوم (6, 650), مغامرات وذكاء (6, 650), رومانسيات الأنمي (6, 650), أجواء هادية ونجمات (6, 650). 120 per avatar, epic, resized to 320×320 webp. A duplicated Kaoru image across the two zips was added once.
- **Season banners**: added `assets/seasons/{neon,frost,space}.webp` (1600×900) and wired them into the ready-made season templates (Neon Racer, Frost Nights, Galaxy Trip), so choosing a template in admin → shop → seasons fills in its banner.
- **Impostor top bar fix**: its `.bar` class collided with the global progress-bar rule (10px high, overflow hidden) which clipped the exit, role, sound and fullscreen buttons; renamed to `.ibr` and made it taller.
- **Clean in-game room screen**: once a group game starts, the default room controls (exit, title, sound, link, delete) disappear like in Shadow Escape. Only the reaction bar stays on top, plus a small ☰ menu (sound, copy link, host: end round / delete room, exit with confirmation). Impostor also hides the score chips; other games keep a compact scoreboard. Everything returns in the lobby.
- **Impostor lobby interactions**: while waiting in the lobby, players can sit on chairs/benches/stool and stand up, do emotes from a small icon-only bar (dance, wave, cheer, spin, sleep, love; keys 1-6) and press the table button for fun (no vote happens). Works on all four maps, lobby only. State travels over the existing Supabase broadcast (new `x` event + `s/st/e/et` fields), so it adds zero Firestore reads/writes; in the Firestore fallback it stays local.
- **Impostor meeting UI fixes**: player names in the vote cards were squashed into a 26 px circle at the bottom edge of each card because the game's `.pn` class collided with the global podium-badge rule (`.pn{position:absolute;bottom:-10px;…}` in `index.html`) — renamed to `.ipn` inside `js/games/impostor.js`. The green «x/y صوّتوا» progress bar clipped its text (inline span + inherited line-height inside an 18 px `overflow:hidden` box) — the bar is now 24 px with the label centred. Scanned the other games' classes for the same kind of collision: none found.
- **Profile Studio ✏️ (profile editing rebuilt)**: the old collapsible «تعديل البروفايل» (a long avatar grid + a name box, with frames/colors/titles/backgrounds equipped one-by-one from the bag) is replaced by a full-screen studio opened from the profile (button on the card, a CTA card, or `/profile?edit=1`). It has a **live preview card** (avatar + frame + name colour + title + background + level) that updates as you pick, tabs for الهوية (name with counter + avatar search with pack-grouped, lazily-expanded groups) / الإطار / لون الاسم / اللقب / الخلفية (owned items, a «none» option, and a link to what's still in the shop), a «غير محفوظ» indicator, 🎲 random mix, ↩️ reset, Esc / close with a discard confirmation, and a **single `updateDoc`** with only the changed fields (before: one write per equip). Offline it still saves name/avatar to the offline queue (equipping needs a connection); a `permission-denied` runs the rules diagnostic. Layout: sticky compact preview on mobile, two-column (sticky preview + editor) from 900px, safe-area aware. Classes are namespaced `pfs-*` (an existing `.pst` class is used by the podium bars). The 🎒 bag modal is unchanged for quick equip.
- **Fewer Firestore reads + legacy admin rule removed**: (1) the shop catalog (100+ docs) is now re-read only when the admin changed it — the admin bumps `config/shopv` (auto, when a forced refresh finds a different catalog signature) and players check that single doc every 20 min, with a full re-read at most every 6 h to refresh `sold`; (2) friends' presence polling is every 2 min (was 40 s) and never in a background tab, max 30 friends; (3) chat history window 60 → 40 messages; (4) home top-players/events cached. Also removed the `LEGACY` email-admin rule and the `l` probe from `js/firestore.rules` (admin is now the `admin` claim only) — publish the rules, then press «افحص تاني» in the admin Security tab. The «فحص الصلاحيات» chat-message test now sends the `f` (frame) field like the real chat, so it no longer fails with `permission-denied` for an admin who wears a frame.
- **Rules now validate the change, not the old state + fewer home reads**: in `js/firestore.rules`, `gzOk` (spent ≤ xp, gzSpent ≤ gz), the shop/exclusive-avatar wear checks and `eqOk` (equipped items must be owned) are enforced only when that value is *changed* in the write. Before, a legacy account with an inconsistent value (e.g. admin lowered XP so `spent > xp`, or a worn item no longer in `inv`) had **every** self-write rejected — purchases, quest/streak claims and game XP alike. Any new spend or new equip is still validated; `giveOk` now also requires the gifted item not to stay equipped. The home page's top-players and events reads are cached in memory (3 / 5 min). Rules were desk-checked only (the Firestore emulator can't be downloaded in the build sandbox) — publish and test on a real account.
- **10 new profile backgrounds, 2 retired**: added `bg_nebula` (200), `bg_snow` (150), `bg_gold` (420), `bg_synth` (330), `bg_desert` (160), `bg_forest` (240), `bg_prism` (440), `bg_candy` (170), `bg_midnight` (180), `bg_ice` (280) — all within the existing 140–450 GZ range, each with its own animated CSS layer (`.pcard[data-bg=…]::after`) plus a static `.bgp` preview, and listed in the admin «نمط الخلفية» picker (`BGX`). `bg_ocean` (الأعماق) and `bg_circuit` (الدائرة) moved from `DEF_SHOP` to `RET_SHOP`: gone from the shop (the «تهيئة العناصر الافتراضية» button deletes them), but their definitions and CSS stay so anyone who already owns/equips them keeps the look.
- **Lucky wheel 🎡 (every 3 days)**: a «🎡 عجلة الحظ» button in the shop opens a wheel each signed-in player can spin once per cooldown (default 3 days, set in admin). The spin and the prize are decided in the Worker (`POST /wheel`, ops `status`/`spin`/`stats`) with `crypto` randomness, never on the client. The cooldown lives in D1 (`wheel` table, atomic claim) so it can't be reset from the user doc; a failed apply restores the slot. Prizes: GZ, XP, shop items (an item already owned falls back to GZ) and mystery boxes. XP/GZ/items are written by the Worker through a Firestore REST `transform` (`increment` / `appendMissingElements`), so no rules change is needed; the Worker's service account must be able to write to Firestore. The cron sends a push when the wheel opens (`/shop?wheel=1`). Admin → 🎡 عجلة الحظ edits slices/weights/cooldown (`config/wheel`) and shows spin stats. Tested against a mocked Firebase/D1 (23 checks incl. concurrency and cooldown); not yet on the real Worker/Firestore.
- **Wishlist, friend gifts, smarter shop filters**: (1) 🤍/💖 on every shop card saves an item to `users/{uid}.wish` (max 60); a «💖 أمنياتي» tab lists them, owned items drop off automatically, and a toast tells you when a wished item's price went down since you last saw it (`gz_wp` in localStorage). (2) **Gifts**: from a friend's sheet «🎁 اهديه عنصر» you can give a frame / name colour / title / background / singly-bought avatar you own (items already owned by the friend are disabled, items on their wishlist come first). The item leaves your inventory in the same transaction that writes `gifts/{from}_{item}`; the friend gets an in-app toast + a push (`/notify` type `gift`) and claims it from «🎁 هدايا» in the shop (sender can take it back until it's claimed). New rules: `giveOk`/`takeOk` in `shopOk` and a `gifts` collection block — **js/firestore.rules and worker/gz-push.js must be republished**. (3) **Filters**: rarity chips, «💰 أقدر أشتريه», pack/series picker, price ranges, and Arabic-normalised multi-word search (ignores tashkeel, أ/إ/آ, ى/ي, ة/ه).
- **Shop cache + preview before buying**: the shop catalog (100+ docs) is now cached in `localStorage` (`gz_shopc`) for 20 minutes, so opening the shop no longer re-reads every item from Firestore each time (a new «🔄 تحديث المتجر» button forces a refresh, throttled to once per 30 s). After a purchase or rejection only that one item is re-read (`shOne`). Admin edits still refresh immediately for the admin; other players see them within 20 minutes or on manual refresh. Every shop card now opens a **👁️ preview** modal showing the item applied to the player's own avatar, name, title and background (packs show all their avatars) with a buy button; it needs no extra reads.
- **New avatar pack «أبطال هانتر × هانتر» 🎴** (Netero, Chrollo, Alluka, Meruem, Gon, Kurapika, Hisoka; epic, 120 GZ each, 750 GZ for the pack, family perk «هانتر محترف»). 320×320 webp in `assets/avatars/shop/`; run «تهيئة العناصر الافتراضية» in the admin to create it in the live shop.
- **New avatar pack «عالم بوكيمون» ⚡** (Eevee, Greninja, Ash, Charizard; epic, 120 GZ each, 430 GZ for the pack, family perk «عاشق بوكيمون»). 320×320 webp in `assets/avatars/shop/`; run «تهيئة العناصر الافتراضية» in the admin to create it in the live shop.
- **New avatar pack «بطلات هانتر» 🎀** (Biscuit, Shizuku, Machi, Pakunoda; epic, 120 GZ each, 430 GZ for the pack, family perk «عاشق هانتر»). 320×320 webp in `assets/avatars/shop/`; run «تهيئة العناصر الافتراضية» in the admin to create it in the live shop.
- **Three new avatar packs (20 avatars)**: «فارسات الأنمي» ⚔️ (Kanao, Shinobu, Nezuko, Rukia, Erza, Nobara, Hinata; 750 GZ), «الجنود والعميلات» 🎖️ (Mikasa, Sasha, Annie, Hange, Riza, Yor, Makima; 750 GZ) and «ساحرات وأميرات الحكايات» 🌸 (Nausicaä, San, Kiki, Violet, Frieren, Noelle; 650 GZ). Epic, 120 GZ per avatar, family perks «عاشق الأنمي» / «عاشق الجنود» / «عاشق الحكايات». Images are 320×320 webp in `assets/avatars/shop/`; run «تهيئة العناصر الافتراضية» in the admin to create them in the live shop.
- **New avatar packs «أبطال يوجي يو» 🃏** (Marik, Bakura, Yugi, Kaiba, Joey) **and «أبطال المحقق كونان» 🔍** (Kaito Kid, Conan, Ran, Haibara, Gin): epic, 120 GZ per avatar, 550 GZ per pack (instead of 600), family perks «عاشق يوجي يو» / «عاشق كونان». Images are 320×320 webp in `assets/avatars/shop/`. Use «تهيئة العناصر الافتراضية» in the admin to create them in the live shop.
- **Admin security system (new «🔐 الأمان» tab)**: admin identity moves from the email to a Firebase custom claim `{admin:true}` plus the uid stored in D1 (`kv.admin_uid`), so changing or losing the admin email can't hand admin to someone who registers with the old address. The Worker now has `/admin/claim`, `/admin/seen`, `/admin/devices`, `/admin/device` (trust/remove) and `/admin/revoke` (sign out everywhere). The tab shows a status checklist, the admin's devices (IP, country, first/last seen, trusted), push-token devices, an event log and Auth info (last login, password changed); a new device triggers a push alert; admin can change email and password (re-auth required; email change is unlocked only once the claim, the Worker binding and the rules probes confirm it's safe), set an idle auto-logout (`gz_aidle`, default 60 min), and the panel refuses to render inside an iframe. Firebase keeps no session history, so only devices seen after deploy are logged. Deploy: Worker + IAM role «Firebase Authentication Admin» for its service account → log in as admin (or «فعّل الحماية») → publish `js/firestore.rules` → once the status is all ✅ delete the `LEGACY` blocks in the rules and republish.
- **Claim/purchase rejection diagnostics**: when a daily-quest, weekly or streak claim is denied by Firestore (`permission-denied`), the app now checks the player's own document (equipped items not owned, `spent > xp`, bad `eq` keys, avatar not owned, clock skew) and shows the first failing condition; if none fails it says the published `js/firestore.rules` is probably outdated. Other errors now show their code instead of a generic message.
- **New avatar pack «أبطال دورايمون» 🔔** (Doraemon, Gian, Suneo, Nobita; epic, 100 GZ each, 290 GZ for the pack, family perk «عاشق دورايمون»). The existing Doraemon avatar (`action-doraemon.webp`) moved here from «أبطال الأكشن والأنمي» via `AVMOVE` — the admin seed button migrates the live shop docs; owners keep it because ownership is stored on the player's profile (`shAv`). New images are stored as 320×320 webp (`assets/avatars/shop/doraemon-*.webp`).
- **New avatar pack «أبطال دراجون بول» 🐉** (12 avatars: Cell, Buu, Beerus, Broly, Frieza, Whis, Gohan, Trunks, Piccolo, Vegeta and two Gogeta). Images in `assets/avatars/shop/dragonball-*.webp` (320×320), defined in `AVPK` (epic, 130 GZ each, 850 GZ for the whole pack, family perk title «عاشق دراجون بول»). To show it in the shop: admin → shop → «تهيئة العناصر الافتراضية».
- **Owner tile fix**: the owner avatar on the leaderboard tile now renders as a proper circular image (the `.ownq-av` box had no size rules for the `.avfr`/`.aimg` wrapper, so the picture collapsed).
- **Shop de-duplication**: the two frames that shared the id `fr_sakura` are now separate (`fr_sakura_lite` = simple 85 GZ ring, `fr_sakura` = glowing art frame 5800 GZ). Nine look-alike items were retired from the default shop — frames: Rainbow, Aurora, Lava, Galaxy; name colours: Ice, Sky, Aurora, Lime, Lava. Their definitions stay in `RET_SHOP` so players who already own them still see them; the admin button «تهيئة العناصر الافتراضية» now also removes them from the live shop (and migrates the old `fr_sakura` doc if it was the simple one).
- **7 new art frames** (all drawn in code in `js/frames-art.js`, original artwork, priced inside the existing 2600–5800 GZ range): 🪐 Blue Planet (2700), 🔮 Violet Nebula (2900), 🌫️ Shadow Smoke (3100), ⛓️ Barbed Metal (3500), 🗡️ Blade Flames (3900), 🌹 Crimson Rose (4300), 🪶 Raven Wing (4800). Added to `DEF_SHOP` (ord 210–216), the admin frame-effect picker and `.fa-*` CSS. Existing shops need the admin button «تهيئة العناصر الافتراضية» once to seed them.
- **Offline multiplayer = hotspot only**: when the device has no internet (and is not inside a host's LAN session) creating rooms, entering a room code or joining public rooms is blocked and shows a modal that points to the local-hotspot flow (discover a host / become the host). Solo games and chess vs bot / same device stay available offline.
- **Best Impostor — map picker back in the control room**: the host picks the map from visual cards (real map previews + random) at the top of ⚙ غرفة التحكم; other players see it locked.
- **Android CI**: Gradle now tries a Google-hosted Maven Central mirror first (`app/gradle-mirror.init.gradle`) and the build retries up to 4× — fixes `429 Too Many Requests` from repo.maven.apache.org on GitHub runners.
- **Leaderboard owner tile**: the site owner (`OWNER_UID` in `index.html`) is removed from every leaderboard / home top-5 / overtake push and shown as a small square tile (crown, avatar, name) next to the «المتصدرين» title that opens his profile; other players' ranks are adjusted accordingly. Zen's «حساب عبيدة» button now opens the owner's profile on the site (not Facebook).
- **Detective = Local + Online** (listed under «فردي وجماعي»): the card asks for a mode — 👥 **local pass-and-play** on one device with real players (host adds 4–8 names in the lobby; each player taps their name to see their secret card / cast a secret vote, then passes the phone; no XP; needs a connection to prepare the room) or 🌐 an online room. Simulated players remain an **admin-only** testing tool (admin preview box in any lobby).
- **هروب الظل** card icon redrawn (parkour runner leaping between rooftops under the moon).
- **Friend card actions**: the ✕ is gone — tapping a friend's card opens a sheet: **👋 poke** (in-app toast + push, `users/{uid}/pokes/{fid}`, one per 5 min; Worker `/notify` type `poke` re-checks friendship + a fresh poke doc), join their open lobby, invite them to your room, open profile, copy profile link, quick XP comparison and **delete** (with confirmation). **Needs**: publish `js/firestore.rules`, redeploy the Worker.
- **🎒 حقيبتي (My Bag)** on the profile card: everything the player owns (frames, backgrounds, name colours, titles, shop/exclusive/level-reward avatars, packs) in tabs, with one-tap wear/unwear (same `eq.*` / `avatar` writes as the shop). **Monthly stats** card upgraded: ▲▼ vs last month, win-rate, XP/game, end-of-month projection, best month, and a XP / games / wins chart toggle with value labels.
- **Admin → «🔄 تحديث إجباري»** (header button): unregisters the service worker, clears caches, re-fetches the page + its JS/CSS with `cache:'reload'` and reloads with a one-time `?_r=` cache-buster (removed from the URL after load) — use it if the admin panel shows a stale version. Also fixed the XP-rewards row overflowing on ≤360 px screens.
- **Room reactions + profile backgrounds + richer admin stats**: (1) 😀 button in every room (above the chat button) → 10 emoji reactions float up on everyone's screen (`rooms/{id}/rx/{uid}`, one doc per player, rule: members only, fixed emoji list, server time, ≥0.9 s between reactions). (2) **Profile backgrounds**: new shop type `bg` (`bg_*`, equipped in `eq.bg`), 8 animated styles (aurora, stars, sunset, ocean, sakura, flames, circuit, storm) shown on the profile card / share card colours; add them with Admin → Shop → «تهيئة العناصر الافتراضية» (or create custom ones: type «خلفية بروفايل»). (3) **Admin → Stats**: «🟢 الآن» card (online / in rooms / top games, from `presence`, admin-readable), ▲▼ change vs the previous period for plays/XP/purchases, and a red warning when some numbers failed to load. **Needs**: publish `js/firestore.rules`.
- **Streak 🔥 + friends status + comeback push**: (1) daily **streak** card on Home (`users/{uid}.st = {n,l,b}`, +15 XP growing to +45, +100 bonus on every 7th day; Firestore rule `stOk()` enforces once-per-UTC-day, consecutive-day logic and the XP cap). (2) **Friends status**: `presence/{uid}` heartbeat (`{t,g,r,s}`, readable only by the owner and their friends) → green dot, what they play and a **انضم** button for open lobbies; players can hide their status with a checkbox on the friends card. (3) **Comeback push** (`worker/gz-push.js` `processComeback`): players whose devices were last seen 3–14 days ago get one personal push per 7 days at the configured Cairo hour (Admin → Notifications → «وحشتنا»). **Needs**: publish `js/firestore.rules`, redeploy the Worker.
- **Exclusive rooms (🛜 الغرف الحصرية)**: players in the Android app who are on the host's hotspot see the host's open rooms automatically (Home + Games page) and join with one tap — no room code, no internet on the host. Host page publishes a room summary to `LanHub` (`POST /__pub`, loopback only → `GET /__lan` `rooms`); `LanHostPlugin.discover()` probes the Wi-Fi gateway/candidates through `LanScan.java` (bound to the Wi-Fi network so it works when Wi-Fi has no internet), `go()` binds the process to Wi-Fi and loads the host page in the same WebView, `release()` unbinds on app start. LAN-mode player name = the app profile name (`?ln=`), no onboarding tour in LAN mode.
- **News**: images on news items (compressed in the browser to ≤170 KB WebP and stored on the doc; tap to zoom) and an ✏️ edit button for existing news in Admin → News. Header fixes (long usernames are ellipsized, guest buttons never wrap) and admin fixes (checkbox sizing, XP rows no longer overflow).

- **Seasons** (`js/season.js`, `config/season` = `{id,start,end,on}`, publicly readable): time-limited, site-wide themes. First season: ⚡ **Aura Warriors** (محاربو الهالة), 10 days. While active: warm fire theme (CSS variables + `html.sn`), rising-ember canvas (`#snfx`), header glow, countdown bars on Home/Landing/Shop, and 12 exclusive shop items (3 art frames `auraG/auraB/auraR` in `js/frames-art.js`, name colour, title, 6 original warrior avatars in `assets/avatars/shop/aura-*.webp` generated by `tools/gen_aura_avatars.py`, and a bundle). Items carry `se:'aura'` + `until` = season end, so they disappear after the season while owners keep them. Admin → Shop → "⚡ المواسم" starts/ends the season (and seeds the items); everything also switches off automatically at `end` on every client.
- **Landing page (logged-out)**: stats strip (+1000 play hours, +500 rooms opened, +8 new games) with a smooth count-up when it scrolls into view, a scrolling games ticker, and a 3-step "how to start" section. The three numbers are editable from Admin → Stats (🌐 card) and stored in `config/landing` (publicly readable per `js/firestore.rules`).
- **Permissions (Android)**: asked once, on the first launch (notifications, then the install-from-this-source permission for in-app updates). If the player refuses, they're only asked again when the feature needs it (daily reminder → notifications, update → install permission).
- **Room chat**: redesigned (gradient header with player/message count, grouped bubbles, host crown, quick-reply chips, jump-to-latest button with new-message count, character counter, better empty state).
- **Impostor**: third map 🕳️ Underground Bunker (`tools/gen_bunker.py`, 11 rooms, 22 tasks); fourth map 🏘️ Egyptian Alley (`tools/gen_alley.py`: bakery, pharmacy, workshop, sabil, ahwa, attara, grocery, omda's house, barber, Um Ali's house, fuul shop; 22 tasks); mini-games made easier (e.g. the dial now has ➖/➕ buttons and finishes on the target); redesigned meeting screen (countdown ring, phase banner, vote progress, player cards) and result screen (ejection animation, vote tally with voter avatars).
- **zen chat**: redesigned (avatar on replies, status dot, category grid, menu/restart buttons, faster replies). Free-text input is locked until the AI endpoint is wired (`initZen({ai})` re-enables it automatically); only the suggested questions work for now. Fixed the chat closing by itself on mobile after tapping a suggestion.
- **Onboarding**: new players (account < 3 days old, no games/XP yet) get a 5-step animated tour (`js/onboarding.js`: welcome from zen, games coverflow, XP ring + coins, live frame showcase, daily quests/friends). Shown once per account (`localStorage gz_onb1_<uid>`), can be replayed by asking zen for a tour or opening `/?onb=1`; reduced-motion aware, swipe/keyboard navigation, tuned for short/landscape screens. Room lobbies now compact on short screens.
- **Frames**: two new art frames, ❄️ Crystal Frost (5400 GZ) and 🌸 Glowing Sakura (5800 GZ), drawn in code in `js/frames-art.js`. Badges that sit on top of avatars (level diamond, podium rank, crown) now render above art frames instead of behind them, and art frames are no longer clipped inside list avatars.
- **Solo games**: 🏎️ Street Race (`js/games/race.js`) and 🍉 Fruit Slice (`js/games/slice.js`, cartoon sprites from Noto Emoji, Apache 2.0, in `assets/games/fruits.png`). Score caps live in `js/firestore.rules` (race ≤ 8000, slice ≤ 2500). A floating 🏠 button leaves any solo game.
- **Responsive game pages**: on `/play/*` the banner shrinks or hides on short screens, and a small script at the end of `index.html` sizes every game canvas to the visible area (screen height minus header, bottom nav and the content above/below it, measured after layout). In short landscape phones the site header and title are hidden so the board fits. 2048 grid is capped by screen height too. The reactions row in rooms wraps on narrow screens.
- **Shadow Escape (هروب الظل)** (`js/games/run.js`): 🏃 side-scrolling parkour with 6 levels (rooftops at dawn, neon night, office corridors, factory, metro tunnel, command tower). Auto-run, jump / double-jump, slide, wall-run, ledge grab, pipe swinging and a security squad chasing the player. All art is drawn in canvas; levels are generated from a fixed seed per level. On-screen icon buttons (jump / slide / grab) plus keyboard (Space/↑, ↓, Shift). Level unlocks and stars are kept in `localStorage` (`gz_run_p`); the leaderboard score is the sum of each level's best (cap 20000 in `js/firestore.rules`). Banner: `tools/gen_banner_run.py`.
  - 🔄 Overhaul: full-screen stage that fits any screen (landscape hint on portrait), level picker only **before** a run (during play only 3 icon buttons: jump / slide / grab), combo multiplier, shield pickup, mid-level checkpoint with one revive, 3-2-1 countdown, contextual first-run hints, auto-pause when the tab is hidden.
- **Profile & economy**: XP and GZ shown everywhere are the *current balance* (level and ranking still use lifetime XP); big numbers are compact (`4.58K`, `2M`). The shared player card matches the on-screen card (tier colours, progress ring, responsive stat boxes).
- **Leaderboard**: a single general ranking replaced the per-game tabs.
- **Zen assistant**: blue bot icon, expanded knowledge base (new games, frames, quests, news, notifications, settings).
- **Android app**: asks for notification permission at launch (splash still visible); new animated gamepad loader; more settings (font size, accent colour, reduce motion, Zen bubble, sound, clear cache) synced to `users/{uid}.ac` and restored after reinstall.
- **Reliability**: sign-outs the player didn't request are logged to `localStorage.gz_lo` and announced with a notice.
- **Banners**: `tools/gen_banners_solo2.py` is only a fallback generator; the shipped race/slice banners are the owner's artwork.

<div align="center">

<img src="https://raw.githubusercontent.com/g-z-arena/g-z-arena.github.io/main/Logo.png" alt="GZ Arena Logo" width="90">

### Ready to Play?

<a href="https://g-z-arena.github.io/">
<img src="https://img.shields.io/badge/OPEN%20GZ%20ARENA-PLAY%20NOW-7C3AED?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Open GZ Arena">
</a>

**GZ Arena — Built for the love of gaming.**

</div>
