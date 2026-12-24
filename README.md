# Говори́ — learn Russian

An installable phone app (PWA) for learning Russian: a winter journey along the Trans-Siberian railway (Moscow → Vladivostok, 16 stops, one per unit), illustrated dialogue scenes where you talk to characters with your voice, mixed exercises (listening, speaking with pronunciation scoring, reading, typing in Cyrillic, word tiles, matching), short stories, spaced-repetition review, handwriting practice, XP and streaks.

- Live: https://laurent298.github.io/Russian-practice/
- Install: open the link on your phone, then *Add to Home Screen* (iPhone, Safari) or *Install app* (Android, Chrome).
- Works offline after the first visit. Progress is stored on the device.
- Static files only, so it can be hosted anywhere (GitHub Pages, Netlify, Vercel, any web server).

## Files
- `index.html` — app shell
- `css/app.css` — design system
- `js/data.js` — course content (letters, words, phrases, dialogues, pronunciation rules)
- `js/app.js` — state, speech, course structure, spaced repetition
- `js/lesson.js` — exercise types and the lesson player
- `js/world.js` — the winter map of Russia and the Trans-Siberian route
- `js/scene.js` — dialogue scenes: painted settings, characters and voice conversation
- `js/geo.js` — map data (Natural Earth, public domain), projected and simplified
- `js/screens.js` — Review, Practice and Profile screens, sheets, settings
- `sw.js` — offline cache (bump `VERSION` on each release)
- `fonts/` — Unbounded, Onest and Marck Script (SIL Open Font License)
