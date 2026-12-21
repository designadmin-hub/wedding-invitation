/*
  ───────────────────────────────────────────────
   Edit this file to change the invitation.
   Everything on the page is filled in from here.
  ───────────────────────────────────────────────
*/
window.WEDDING = {
  groom: {
    name: "Vignesh AS", // full name, shown large on the main screen and invitation card
    first: "Vignesh"    // short name, used for the initials on the doors and the closing "Vignesh & Tanvi"
  },
  bride: {
    name: "Tanvi S",
    first: "Tanvi"
  },

  // Wedding date and time in India Standard Time (+05:30). The countdown counts down to this.
  date: "2027-02-11T11:30:00+05:30",
  // How long the wedding lasts, in hours. Only used for the end time of the "Add to calendar" entry.
  hours: 2,

  venue: {
    name: "Vayalur Murugan Temple",
    address: "Vayalur, Tiruchirappalli, Tamil Nadu",
    city: "Trichy",                                     // shown next to the time on the main screen
    mapQuery: "Vayalur Murugan Temple, Tiruchirappalli" // what Google Maps searches for
  },

  // Pictures live in the assets folder: background.webp is the courtyard painting and couple.webp is
  // your illustration (transparent background). Replace either file with the same name to change it.

  // Optional: put an MP3 in the assets folder and name it here, e.g. "assets/nadaswaram.mp3".
  // Left empty, the music button plays a soft synthesised tanpura drone.
  music: ""
};
