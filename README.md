# Tamil wedding invitation

An animated, mobile-first wedding invitation website set in a painted temple courtyard: the couple's names, a countdown, the venue, photos hidden under scratch cards, and a thank-you note.

**Live site:** https://tanviandvignesh.space/wedding/

The page lives in the `wedding/` folder, and every path below is inside it. The `index.html` beside this file only sends visitors to https://tanviandvignesh.space/ on to `/wedding/`, with the same link preview. The reception invitation is separate, in `reception/`.

## Edit the details

Everything on the page comes from [`js/config.js`](wedding/js/config.js): names, date and time, venue, photos and the words under "Our moments" and "Thank you". Change it there and push; the live site updates in a minute or two. Also change the `?v=` date beside the css and js files in `index.html`, so returning visitors get the new version straight away.

Pictures are in `assets/`: `background.webp` is the courtyard painting and `couple.webp` is the couple illustration (not on the page at the moment); `couple-portrait.webp` is the picture of the couple on the first screen and `hero-balcony.webp` the carved balcony they stand behind (`couple-standing.webp` is the earlier full-length picture, not on the page now); `og-wedding.jpg` is the picture shown when the link is shared on WhatsApp, with the names and date drawn into it, so replace it if those change (and raise the `?v=` after its name in both `index.html` files, so that WhatsApp fetches the new one; keep everything important in the middle 630 pixels, because WhatsApp trims the sides). `temple-gate.webp`, `temple-gate-wide.webp` (for wide screens) `temple-door.webp` and `temple-seal.webp` are the temple entrance, its doors and the gold wheel on them. `courtyard-tall.webp` is the same painting with its sky and pillars continued downwards, so the first screen fills any phone, `halo.svg` is the gold lotus ring, and `temple-dawn.webp` is the temple behind the peacock in the venue window.

### Add your photos

1. Put the pictures in the `assets/photos` folder, for example `assets/photos/3.jpg`.
2. List them in `moments` in `js/config.js`. The frames are, in order: large upright, medium upright, wide, small square, small upright, large square. With more than six, the pattern repeats.

Each photo waits under a scratch card: one stroke or a tap takes it off. Another tap opens the photo full size. Photos are cropped to fit their frames. If a face is cut off, write the photo as `{ src: "assets/photos/3.webp", focus: "34%" }`: 0% keeps the top of the picture, 100% the bottom. An empty `""` keeps the placeholder frame.

## The music

`assets/music/muhurtham.mp3` is "Getti Melam", an original piece written for this invitation in the style of a Tamil wedding band just before the thali is tied: two nadaswarams, two thavils, hand cymbals and a drone, in raga Gambhira Nattai. It stays off until a guest taps the music button, then repeats. Set `musicOnOpen: true` in `js/config.js` to start it as the doors open. The door bell and the scratching sound are set in decibels under `sounds` in the same file.

The score and instruments are in `tools/render-music.js`; run `node wedding/tools/render-music.js` on Windows to record it again. To use a different recording, put the MP3 in `assets/music` and name it under `music` in `js/config.js`.

## Run it locally

It's plain HTML, CSS and JavaScript with no build step. Serve the folder with any static server, for example:

```
npx serve .
```

Then open `/wedding/`.
