# Tamil wedding invitation

An animated, mobile-first wedding invitation website set in a painted temple courtyard: the couple's names, a countdown, the venue, photos that turn to colour when tapped, and a thank-you note.

**Live site:** https://tanviandvignesh.space/

## Edit the details

Everything on the page comes from [`js/config.js`](js/config.js): names, date and time, venue, photos and the words under "Our moments" and "Thank you". Change it there and push; the live site updates in a minute or two. Also change the `?v=` date beside the css and js files in `index.html`, so returning visitors get the new version straight away.

Pictures are in `assets/`: `background.webp` is the courtyard painting and `couple.webp` is the couple illustration (not on the page at the moment); `couple-standing.webp` is the picture of the couple on the first screen; `og-wedding.jpg` is the picture shown when the link is shared on WhatsApp, with the names, date and venue drawn into it, so replace it if those change. `temple-gate.webp`, `temple-gate-wide.webp` (for wide screens) `temple-door.webp` and `temple-seal.webp` are the temple entrance, its doors and the gold wheel on them. `courtyard-tall.webp` is the same painting with its sky and pillars continued downwards, so the first screen fills any phone, `halo.svg` is the gold lotus ring, and `temple-dawn.webp` is the temple behind the peacock in the venue window.

### Add your photos

1. Put the pictures in the `assets/photos` folder, for example `assets/photos/3.jpg`.
2. List them in `moments` in `js/config.js`. The frames are, in order: large upright, medium upright, wide, small square, small upright, large square. With more than six, the pattern repeats.

Each photo is cropped to fit its frame and opens full size when tapped. If a face is cut off, write the photo as `{ src: "assets/photos/3.webp", focus: "34%" }`: 0% keeps the top of the picture, 100% the bottom. An empty `""` keeps the placeholder frame.

## The music

Five short original tunes, written for this invitation, follow the visitor down the page:

| Part | Tune | Raga | Feel |
|---|---|---|---|
| First screen | Mangala Isai | Hamsadhwani | Stately nadaswarams after a conch |
| Countdown | Getti Melam | Madhyamavati | Fast wedding drums |
| Venue | Nalangu | Harikambhoji | Playful, with claps |
| Our moments | Ninaivugal | Kalyani | Gentle veena, flute and violin |
| Thank you | Oonjal | Mohanam | The wedding swing |

The scores and instruments are in `tools/render-music.js`. Run `node tools/render-music.js` on Windows to record them again, or add a name (`nalangu`) to record one. Which tune plays where is set under `music` in `js/config.js`.

## Run it locally

It's plain HTML, CSS and JavaScript with no build step. Serve the folder with any static server, for example:

```
npx serve .
```
