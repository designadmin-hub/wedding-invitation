# Wedding reception invitation

"An Evening of Forever": the reception invitation for Tanvi & Vignesh, in midnight wine, burgundy and champagne gold. It is a second page of the wedding site.

**Address once online:** https://tanviandvignesh.space/reception/

## What's on the page

1. **Opening:** an arched reception card in front of the curtains. A tap splits its seal, and its two doors swing open together with the two curtains. A tap also plays a soft brush of silk with three quiet notes. The card is there every time the page is opened or reloaded, and opens by itself, silently, after 9 seconds. **Open the card again** at the bottom of the page replays it.
2. **Names:** inside a gold arch, under a chandelier.
3. **Countdown:** counts down to 6 PM India time.
4. **Venue:** an illustrated South Indian style hall whose lights come on, the date and time in a gold frame, directions in Google Maps, and Save the date for Google, Apple or Outlook calendars.
5. **Gallery:** black-and-white photos in an editorial layout. Tapping a photo turns it to colour with a small chime; a tapping hand on the first photo says so until a guest has tried it.
6. **Thank you:** your names write themselves as a signature.

A bar at the bottom has Directions, Save the date and Share. There is no music until a guest taps **Music**, an original waltz for piano and strings, written for this page (the score is `tools/tune.js`, and `node tools/render-music.js` records it again after a change). Every tap gives off gold sparks and petals, and tapping the hall sets off fireworks. All of this is turned off for guests whose phone is set to reduce motion.

## Change the details

Everything is in [`js/config.js`](js/config.js): names, the greeting on the opening card, date, time, venue, photos and optional music. After a change, also raise the `?v=` date beside the css and js files in `index.html`, so returning visitors get the new version straight away.

If you change the date, time or venue, also update [`reception.ics`](reception.ics), the calendar file for Apple and Outlook, and the preview text near the top of [`index.html`](index.html). That text is what WhatsApp shows under the link.

### Add photos

1. Put the photos in `assets/photos`, ideally as `.webp` files about 1600px on the long side, for example `assets/photos/1.webp`.
2. List them in `photos` in `js/config.js`:
   ```js
   photos: [
     { src: "assets/photos/1.webp", focus: "50% 30%", alt: "Tanvi and Vignesh by the sea" },
     "assets/photos/2.webp"
   ]
   ```
   `focus` is optional. It sets which part stays in view when a frame crops the photo: across, then down.

The photos are shown in black and white until they are tapped. An empty `""` keeps a placeholder frame.

### Add the venue photo

Put it in `assets`, for example `assets/venue.webp`, and set `venue.photo` in `js/config.js`. Until then the page shows the drawing, labelled as an illustration and not the actual venue.

## Decorations

The chandelier, lanterns, fairy lights, hall and reception card are original drawings in `assets/decor`. The strings of bead lights are drawn by `js/main.js`, which fits their lengths around the arch. They sit at the top of the opening screen, the countdown and the thank-you.

## Link preview

`assets/og-reception.jpg` is the 1200×630 picture WhatsApp shows when the link is shared. After replacing it, raise the `?v=` after its name in the three places near the top of `index.html`, so chat apps fetch the new one.
