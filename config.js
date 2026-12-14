// ─────────────────────────────────────────────────────────────
//  Edit everything about your wedding here. No other file needs
//  to change. Anything left as "" or [] is simply hidden.
// ─────────────────────────────────────────────────────────────
window.WEDDING = {
  bride: "Bride",
  groom: "Groom",
  monogram: "B&G",                       // shown inside the arch until you add a cover photo

  // Invitation wording
  invocation: "",                        // e.g. "ॐ श्री गणेशाय नमः" or "بسم الله الرحمن الرحيم"
  blessingsLead: "With the heavenly blessings of",
  elders: "Grandparents' names",
  hosts: "Parents' names",
  inviteLine: "you to join us in the wedding celebrations of",
  brideFamily: "",                       // e.g. "Daughter of Mrs. … & Mr. …"
  groomFamily: "",                       // e.g. "Son of Mrs. … & Mr. …"

  // Main date — drives the cover date and the countdown (keep the timezone offset)
  dateISO: "2027-01-17T17:00:00+05:30",

  // One card per function. mapsUrl is optional per event.
  events: [
    { name: "Mehendi",   date: "Friday, 15th January 2027",   venue: "Venue Name, City", time: "6pm onwards", mapsUrl: "" },
    { name: "Wedding",   date: "Sunday, 17th January 2027",   venue: "Venue Name, City", time: "5pm to 9pm",  mapsUrl: "" },
    { name: "Reception", date: "Monday, 18th January 2027",   venue: "Venue Name, City", time: "7pm onwards", mapsUrl: "" }
  ],
  mapsUrl: "",                           // main venue Google Maps link → "See the route" button

  // Meet the bride and groom
  story: "We are both so delighted that you are able to join us in celebrating what we hope will be one of the happiest days of our lives. We look forward to seeing you at the wedding.",
  gallery: [],                           // e.g. ["assets/1.jpg", "assets/2.jpg"] — portrait photos, shown as a slideshow

  // Things to know — icon is one of: hashtag, sun, stay, car, dress, gift
  thingsToKnow: [
    { icon: "hashtag", title: "Hashtag", text: "While posting photos on social media please use our hashtag — #BrideAndGroom" },
    { icon: "sun",     title: "Weather", text: "Expect pleasant evenings; a light shawl is a good idea." },
    { icon: "car",     title: "Parking", text: "Valet parking will be available for all guests at the venue." }
  ],

  instagramUrl: "",                      // "Follow the action" button
  quote: "a moment to celebrate a timeless beginning of two pure souls",
  rsvpBy: "",                            // e.g. "Kindly reply by 1st January 2027"

  // Artwork & music (put files in /assets). Missing files fall back gracefully.
  coverPhoto: "assets/cover.jpg",        // portrait image shown inside the cover arch
  music: "",                             // e.g. "assets/music.mp3" → shows a play button

  // Where RSVPs go — set ONE of these (see README):
  rsvpEndpoint: "",                      // Google Apps Script web-app URL or Formspree URL
  whatsappNumber: ""                     // digits with country code, e.g. "919876543210"
};
