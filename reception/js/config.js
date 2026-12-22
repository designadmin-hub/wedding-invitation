/*
  ───────────────────────────────────────────────
   Edit this file to change the reception invitation.
   The page fills itself in from here.
  ───────────────────────────────────────────────
*/
window.RECEPTION = {
  // Shown as "Tanvi & Vignesh", in this order. The first letters make the T & V monogram.
  couple: { one: "Tanvi", two: "Vignesh" },

  // The line above the names.
  concept: "An Evening of Forever",

  // Start of the reception in India Standard Time (+05:30). The countdown counts down to this.
  date: "2027-02-13T18:00:00+05:30",
  // How the time reads on the page.
  timeText: "6 PM onwards",
  // Only for the end time of the "Save the date" calendar entry (not shown on the page).
  calendarHours: 4,

  venue: {
    name: "Sri Krishnaveni Palace",
    city: "Chennai",
    address: "",                                   // optional: a street address, shown under the city
    mapQuery: "Sri Krishnaveni Palace, Chennai",   // what "Directions" searches for in Google Maps
    // A photo of the venue, e.g. "assets/venue.webp". Left empty, a drawing of a palace is shown,
    // marked as an illustration and not the actual venue.
    photo: ""
  },

  // Photos for the gallery, shown in black and white. Put them in the assets/photos folder and list them here.
  // "alt" describes the photo for guests using a screen reader. "focus" is the part to keep in view when the
  // frame crops the photo: across, then down ("0% 0%" is the top left, "100% 100%" the bottom right).
  // An empty "" keeps a placeholder frame. The layout repeats: full-screen, pair, wide, full-width.
  photos: [
    { src: "assets/photos/1.webp", focus: "75% 50%", alt: "Tanvi and Vignesh smiling in front of a wall of bougainvillea" },
    { src: "assets/photos/2.webp", focus: "50% 50%", alt: "Tanvi and Vignesh hugging, cheek to cheek" },
    { src: "assets/photos/3.webp", focus: "100% 50%", alt: "Vignesh pulling a funny face as Tanvi laughs" },
    { src: "assets/photos/4.webp", focus: "50% 35%", alt: "Tanvi and Vignesh smiling at a table under a wooden roof" },
    { src: "assets/photos/5.webp", focus: "90% 0%", alt: "Tanvi posing with her face framed by her hands, next to Vignesh, both laughing under the trees" }
  ],

  // The note from the couple.
  message: "After we say our vows, we would love to celebrate with everyone we hold dear. Join us for an evening of laughter, light and togetherness as we begin our forever.",

  // The closing words, after "Thank you".
  thanks: "for being part of our story. We can't wait to celebrate this evening with you.",

  // Optional: an MP3 in the assets folder, e.g. "assets/music.mp3". Left empty, the Music button plays
  // a soft synthesised instrumental. Music is always off until a guest turns it on.
  music: "",

  // The address of this page once it is online. Used when guests share the invitation and in the calendar entry.
  url: "https://designadmin-hub.github.io/wedding-invitation/reception/",

  // The link at the bottom to the wedding invitation. Empty "" hides it.
  weddingLink: "../"
};
