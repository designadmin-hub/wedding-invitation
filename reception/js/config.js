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
    // A photo of the venue, e.g. "assets/venue.webp". Left empty, a line drawing is shown,
    // marked as an illustration and not the actual venue.
    photo: ""
  },

  // Photos for the gallery, shown in black and white. Put them in the assets/photos folder and list them here,
  // e.g. { src: "assets/photos/1.webp", alt: "Tanvi and Vignesh at the beach" }.
  // An empty "" keeps a placeholder frame. The layout repeats: full-screen, pair, wide, full-screen.
  photos: ["", "", "", "", ""],

  // The note from the couple.
  message: "After we say our vows, we would love to celebrate with everyone we hold dear. Join us for an evening of laughter, light and togetherness as we begin our forever.",

  // The closing words, after "Thank you".
  thanks: "for being part of our story. We can't wait to celebrate this evening with you.",

  // The guestbook sends wishes through WhatsApp. Put your WhatsApp number here with the country code and
  // only digits (e.g. "919876543210") so the wishes come straight to you. Left empty, guests pick who to send to.
  guestbook: true,
  whatsapp: "",

  // Optional: an MP3 in the assets folder, e.g. "assets/music.mp3". Left empty, the Music button plays
  // a soft synthesised instrumental. Music is always off until a guest turns it on.
  music: "",

  // The address of this page once it is online. Used when guests share the invitation and in the calendar entry.
  url: "https://designadmin-hub.github.io/wedding-invitation/reception/",

  // The link at the bottom to the wedding invitation. Empty "" hides it.
  weddingLink: "../"
};
