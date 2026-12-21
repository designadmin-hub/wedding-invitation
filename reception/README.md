# Wedding reception invitation

"An Evening of Forever": the reception invitation for Tanvi & Vignesh, in midnight wine, burgundy and champagne gold. It is a second page of the wedding site.

**Address once online:** https://designadmin-hub.github.io/wedding-invitation/reception/

## What's on the page

1. **Opening:** velvet curtains part after the T & V monogram draws itself. The opening plays once per phone, and guests can skip it.
2. **Names:** the date and time inside a gold arch.
3. **Countdown:** counts down to 6 PM India time.
4. **Venue:** directions in Google Maps, and Save the date for Google, Apple or Outlook calendars.
5. **Gallery:** black-and-white photos in an editorial layout.
6. **Note and guestbook:** guests write a wish and it opens in WhatsApp.
7. **Thank you:** your names write themselves as a signature.

A bar at the bottom has Directions, Save the date and Share. Music stays off until a guest taps **Music**.

## Greet a guest by name

Add `?to=` and their name to the link:

```
https://designadmin-hub.github.io/wedding-invitation/reception/?to=Priya%20%26%20family
```

The page then opens with "Dear Priya & family". (`%20` is a space and `%26` is "&".)

## Change the details

Everything is in [`js/config.js`](js/config.js): names, date, time, venue, photos, the note, the WhatsApp number for wishes and optional music.

If you change the date, time or venue, also update [`reception.ics`](reception.ics), the calendar file for Apple and Outlook, and the preview text near the top of [`index.html`](index.html). That text is what WhatsApp shows under the link.

### Add photos

1. Put the photos in `assets/photos`, ideally as `.webp` files about 1600px on the long side, for example `assets/photos/1.webp`.
2. List them in `photos` in `js/config.js`:
   ```js
   photos: [
     { src: "assets/photos/1.webp", alt: "Tanvi and Vignesh by the sea" },
     "assets/photos/2.webp"
   ]
   ```

The photos are shown in black and white. An empty `""` keeps a placeholder frame.

### Add the venue photo

Put it in `assets`, for example `assets/venue.webp`, and set `venue.photo` in `js/config.js`. Until then the page shows a line drawing labelled as an illustration.

## Link preview

`assets/og-reception.jpg` is the 1200×630 picture WhatsApp shows when the link is shared.
