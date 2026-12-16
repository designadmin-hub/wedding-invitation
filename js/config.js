/*
  ───────────────────────────────────────────────
   Edit this file to make the invitation yours.
   Everything on the page is filled in from here.
  ───────────────────────────────────────────────
  Times use India Standard Time (+05:30) so guests anywhere
  see the right local wedding time.
*/
window.WEDDING = {
  sample: true, // set to false once you've put in your real details (hides the "sample" note)

  groom: {
    en: "Vignesh AS",   // full name, shown large on the main screen and invitation card
    first: "Vignesh",   // used in short places: initials, RSVP message, footer
    ta: "விக்னேஷ்",
    parentsEn: "Thiru. S. Ramanathan & Tmt. R. Lakshmi",   // sample, replace
    parentsTa: "திரு. சு. இராமநாதன் – திருமதி இரா. லட்சுமி", // sample, replace
    note: ""            // optional line under the name, e.g. degree and profession
  },
  bride: {
    en: "Tanvi S",
    first: "Tanvi",
    ta: "தன்வி",
    parentsEn: "Thiru. K. Sundaram & Tmt. S. Valli",       // sample, replace
    parentsTa: "திரு. க. சுந்தரம் – திருமதி சு. வள்ளி",      // sample, replace
    note: ""
  },

  // Traditional Tamil calendar line shown under the invocation (leave "" to hide)
  tamilDate: "பராபவ ஆண்டு, தை மாதம்",

  // The muhurtham — the countdown counts down to this
  muhurtham: "2027-02-11T09:00:00+05:30",

  events: [
    {
      icon: "rings",
      ta: "நிச்சயதார்த்தம்",
      en: "Nichayathartham",
      blurb: "The formal engagement, exchange of thamboolam and blessings of both families.",
      start: "2027-02-10T18:30:00+05:30",
      end: "2027-02-10T21:00:00+05:30",
      place: "Sri Murugan Thirumana Mandapam"
    },
    {
      icon: "kalasam",
      ta: "சுப முகூர்த்தம்",
      en: "Muhurtham",
      blurb: "Tying of the thali amid nadaswaram and the showering of akshathai.",
      start: "2027-02-11T09:00:00+05:30",
      end: "2027-02-11T10:30:00+05:30",
      place: "Sri Murugan Thirumana Mandapam"
    },
    {
      icon: "lamp",
      ta: "வரவேற்பு",
      en: "Reception",
      blurb: "An evening of music, dinner on banana leaf and celebration with the couple.",
      start: "2027-02-11T19:00:00+05:30",
      end: "2027-02-11T22:00:00+05:30",
      place: "Sri Murugan Thirumana Mandapam"
    }
  ],

  venue: {
    name: "Sri Murugan Thirumana Mandapam",
    nameTa: "ஸ்ரீ முருகன் திருமண மண்டபம்",
    address: "12 Temple Road, Mylapore, Chennai, Tamil Nadu 600004",
    city: "Chennai", // shown on the main screen
    mapQuery: "Mylapore, Chennai", // what Google Maps searches for
    notes: "Parking inside the mandapam. Lunch is served on banana leaf right after the muhurtham."
  },

  // RSVP replies open WhatsApp with a ready message to this number (country code, digits only)
  rsvpWhatsApp: "915555501234",
  rsvpBy: "2027-01-31",

  // Pictures live in the assets folder: background.webp is the courtyard painting and couple.webp is
  // your illustration (transparent background). Replace either file with the same name to change it.

  // Optional: put an MP3 in the assets folder and name it here, e.g. "assets/nadaswaram.mp3".
  // Left empty, the music button plays a soft synthesised tanpura drone.
  music: ""
};
