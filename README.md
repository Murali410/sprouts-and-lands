# Sprouts and Lands — A Little Magic Awaits

An immersive, responsive promotional website for the fictional cozy pixel-art adventure by Mosslight Studio.

**Live website:** https://sprouts-and-lands.netlify.app

## Official game details
- Release: 24 February 2027, 3:30 PM IST
- Platforms: Steam and Epic Games Store
- Price: Free
- Mode: Single player
- Genre: Cozy Pixel-Art Adventure

## Technology stack
HTML5, CSS3, vanilla JavaScript (ES2020), browser localStorage, CSS animation, native HTML dialog, optimized local WebP graphics. No backend, database, framework, serverless function, login, payment service or external image request. No dependencies to install.

## Run in VS Code
1. Extract the ZIP and open the `sprouts-and-lands` folder.
2. Install the VS Code Live Server extension if needed.
3. Right-click `dist/index.html` and choose **Open with Live Server**.

You can also use Python's static development server:
```bash
cd dist
python -m http.server 8000
```
Then open http://localhost:8000/ in Chrome. The development server simply serves static files, not application backend code. Directly opening index.html may exhibit browser-specific localStorage behavior; use a static server for verification.

## Structure
- `dist/index.html` — all promotional sections
- `dist/style.css` — responsive layout, supplied fonts, motion and pixel styling
- `dist/app.js` — companion poses, stroll, scene switch, environment explorer, gallery, countdown, and booking logic
- `dist/adventure.css` — cinematic motion, interactive garden and explorer journal styling
- `dist/adventure.js` — hero parallax, companion greetings, mini-garden and explorer journal, persistent progress and illustrated badge download
- `dist/assets/` — optimized copies/crops of official supplied assets and original font files
- `references/` — supplied palette and UI reference art

## Deploy
This is buildless static HTML. Deploy the **dist** directory exactly as-is; there is no compilation or npm install step. For Netlify, drag the dist folder into a manual deployment. On Vercel, select Other, leave build command blank, and set output directory to dist. For GitHub Pages, use a GitHub Actions static Pages deployment that publishes dist, or copy its contents to the root of the Pages publishing branch. Relative asset paths work on a repository subpath.

## Booking simulation
The name, email, selected platform, generated SL-XXXXXXXX reference and booking time are stored only in the visitor's localStorage. Records remain across page refreshes and tab closure in the same browser and origin; clearing browser data removes them. No actual orders or email messages are sent. Booking details are retrieved by case-insensitive reference ID, and a text adventure pass can be downloaded. The displayed launch time is timezone-aware.

## Creative design
- Hero uses the official meadow and forest artwork plus animated sprites, pointer-responsive parallax, glowing fireflies, clickable companions, and a day/twilight switch. Motion can be paused and respects the device reduced-motion preference.
- An interactive website mini-garden uses supplied UI assets: choose a seed, plant three plots, water each twice and earn the Gardener Star. The garden, companion choice and discovery progress persist in localStorage.
- Explorer journal allows visitors to collect a stamp in each of the four lands and unlock a downloadable original-composition PNG badge assembled entirely from the supplied artwork and fonts. These are bonus promotional website interactions, not claims about a playable demo or features of the full game.
- All five companions are selectable, with three real supplied poses each and a keyboard/touch-friendly stroll interaction.
- Four landscapes use descriptive promotional nicknames rather than claiming official location names.
- All four gameplay screenshots are fully viewable in a keyboard and touch-friendly lightbox.
- Official logo, palette guidance and Minecraft/DM Serif Text font files are used. Character personality copy, environment nicknames, and taglines are creative promotional additions.

All visual artwork and font files originate from the supplied competition asset pack. Landscape and gameplay files were optimized to WebP; the sprites were cropped from the original character sheets. Original game concept and asset rights remain with their respective owners.

## Verification (enhanced version, Chrome preview)
- All nine mandatory content sections present, plus a bonus interactive mini-garden.
- Hero companion selection, twilight toggle, and animation pause tested.
- All three seed types planted, watered twice and bloomed; Gardener Star earned, saved progress restored after refresh and garden reset verified.
- Four collectible landscape stamps, badge PNG download and journal persistence tested.
- Companion greeting and remembered selection tested.
- All five characters and all fifteen poses selected successfully; stroll control moves the character.
- All four landscape controls and wraparound tested.
- All four gameplay images viewed in the lightbox; next and Escape close tested.
- Required fields, malformed email and missing platform validation tested.
- Steam and Epic Games Store bookings created with distinct IDs.
- Both bookings retrieved after page refresh; invalid lookup correctly rejected; copy ID works.
- Correct release date, IST time, platforms and free price; countdown updates.
- No broken images observed and no application-origin browser console errors observed.
- Mobile-width Chrome iframe previews at 390px and 320px visually inspected; hamburger navigation, mini-garden planting and watering, journal navigation, mobile booking and lightbox tested; no horizontal overflow at 320px or 390px. A physical mobile device was not used.
- No backend or database.

## Competition submission
Create a public GitHub repository with this project source, verify the live URL is accessible to an unauthenticated visitor, and verify the actual live site on desktop and mobile Chrome. Keep the live deployment available for at least five days after the contest ends. Submit the team name, hosted website URL and public GitHub repository URL via the official submission form only after final verification. Do not modify the submitted project afterwards.

