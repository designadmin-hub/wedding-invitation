/*
  ───────────────────────────────────────────────
   Edit this file to change the invitation.
   Everything on the page is filled in from here.
  ───────────────────────────────────────────────
*/
window.WEDDING = {
  // The main screen shows the first names in this order: "Tanvi & Vignesh".
  bride: {
    name: "Tanvi S",
    first: "Tanvi"
  },
  groom: {
    name: "Vignesh AS",
    first: "Vignesh"
  },

  // The words on the temple doors. "word" is cut in two because it parts with the doors.
  doors: {
    greeting: "Dear family & friends",
    line: "You are invited",
    word: ["Wed", "ding"]
  },

  // Wedding date and start time in India Standard Time (+05:30). The countdown counts down to this.
  date: "2027-02-11T10:30:00+05:30",
  // How long it lasts, in hours: 1.5 makes it 10:30 AM to 12 Noon. Shown with the venue and used for the "Save date" calendar entry.
  hours: 1.5,

  venue: {
    name: "Vayalur Murugan Temple",
    address: "Vayalur, Tiruchirappalli, Tamil Nadu", // added to the calendar entry
    city: "Trichy",                                     // shown after the date and time
    mapQuery: "Vayalur Murugan Temple, Tiruchirappalli" // what "Directions" searches for in Google Maps
  },

  // The line under "Our moments"
  momentsText: "Smiles, laughter and a whole lot of love.",

  // Photos for "Our moments". They wait under gold and maroon scratch cards. Put the pictures in the assets/photos folder and list them here.
  // An empty "" shows a placeholder frame. The frames come in different sizes, in this order.
  // If a face is cut off, write the photo as { src: "...", focus: "34%" }: 0% keeps the top, 100% the bottom.
  moments: [
    "assets/photos/1.webp",                          // large, upright
    "assets/photos/2.webp",                          // medium, upright
    { src: "assets/photos/3.webp", focus: "34%" },   // wide
    "assets/photos/4.webp",                          // small square
    "assets/photos/5.webp",                          // small, upright
    "assets/photos/6.webp"                           // large square
  ],

  // The words under "Thank you"
  note: "We can't wait to begin this new chapter surrounded by the people we love. Your presence and blessings mean the world to us.",

  // Pictures live in the assets folder: background.webp is the courtyard painting and couple.webp is
  // your illustration (not on the page at the moment). courtyard-tall.webp is the painting with extra sky, for the first screen,
  // couple-portrait.webp is the picture of you two in it and hero-balcony.webp is the carved balcony in front of you.

  // The music: "Getti Melam", nadaswaram and thavil written for this invitation (its score is in tools/render-music.js).
  // It stays off until a guest taps the music button, then repeats. To change it, put another MP3 in assets/music and name it here.
  // A part of the page can also have its own tune: add when, venue, moments or foot beside home, written the same way.
  // With music: "" the button plays a soft synthesised tanpura drone.
  music: {
    home: { name: "Getti Melam", src: "assets/music/muhurtham.mp3?v=3" }
  },
  // true starts the music by itself as the doors open; false leaves it off until a guest taps the button.
  musicOnOpen: false,

  // How loud the small sounds are, in decibels: 0 is the loudest possible, and every 6 lower halves the level.
  sounds: { doorBell: -24, scratch: -30 },
};
