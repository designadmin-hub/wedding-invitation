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

  // Wedding date and time in India Standard Time (+05:30). The countdown counts down to this.
  date: "2027-02-11T11:30:00+05:30",
  // How long the wedding lasts, in hours. Only used for the end time of the "Save date" calendar entry.
  hours: 2,

  venue: {
    name: "Vayalur Murugan Temple",
    address: "Vayalur, Tiruchirappalli, Tamil Nadu", // added to the calendar entry
    city: "Trichy",                                     // shown after the date and time
    mapQuery: "Vayalur Murugan Temple, Tiruchirappalli" // what "Directions" searches for in Google Maps
  },

  // The line under "Our moments"
  momentsText: "Little glimpses of the days that led us here. Tap a photo to bring its colours to life.",

  // Photos for "Our moments". They start in black and white and turn to colour when tapped. Put the pictures in the assets/photos folder and list them here.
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
  // and couple-standing.webp is the picture of you two standing in it.

  // The music: five short tunes written for this invitation (scores in tools/render-music.js), one for each part of the page.
  // The first starts when the doors open. To change one, put another MP3 in assets/music and name it here.
  // For a single tune everywhere use music: "assets/music/oonjal.mp3"; left empty, the button plays a soft synthesised tanpura drone.
  music: {
    home:    { name: "Mangala Isai", src: "assets/music/mangala-isai.mp3" }, // first screen: nadaswarams
    when:    { name: "Getti Melam",  src: "assets/music/getti-melam.mp3" },  // countdown: wedding drums
    venue:   { name: "Nalangu",      src: "assets/music/nalangu.mp3" },      // venue: playful, with claps
    moments: { name: "Ninaivugal",   src: "assets/music/ninaivugal.mp3" },   // photos: veena, flute and violin
    foot:    { name: "Oonjal",       src: "assets/music/oonjal.mp3" }        // thank you: the wedding swing
  }
};
