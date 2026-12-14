// ─────────────────────────────────────────────────────────────
//  Edit everything about the wedding here. No other file needs
//  to change. Anything left as "" or [] is simply hidden.
// ─────────────────────────────────────────────────────────────
window.WEDDING = {
  bride: "Jisha",
  groom: "Razi",

  // Invitation wording
  invocation: "",
  hosts: "Mrs. Sakeena Abdulla W/o Late Abdulla Pattikadan",
  inviteWord: "",                        // optional large word, e.g. "Invite"
  inviteLine: "Cordially invites you for the wedding of her daughter",
  brideFamily: "",
  groomFamily: "S/o Mr. Azeez Kakkattil & Mrs. Ramla Azeez",

  // Main date — drives the cover date and the countdown (keep the timezone offset)
  dateISO: "2027-01-17T17:00:00+05:30",

  // One card per function. mapsUrl is optional per event.
  events: [
    { name: "Wedding", date: "Sunday, 17th January 2027", venue: "Vaz Arena, Nilambur", time: "5:00pm to 9:00pm", mapsUrl: "" }
  ],
  mapsUrl: "",                           // venue Google Maps link → "See the route" button

  // Meet the bride and groom
  story: "We are both so delighted that you are able to join us in celebrating what we hope will be one of the happiest days of our lives. We look forward to seeing you at the wedding.",
  gallery: ["assets/couple.jpg"],        // e.g. ["assets/1.jpg", "assets/2.jpg"] — portrait photos, shown as a slideshow

  // Things to know — icon is one of: hashtag, sun, stay, car, dress, gift
  // e.g. { icon: "car", title: "Parking", text: "Parking is available at the venue." }
  thingsToKnow: [],

  instagramUrl: "",                      // "Follow the action" button
  quote: "a moment to celebrate a timeless beginning of two pure souls",
  regards: "Warm regards – Jimshad & Jashim",
  rsvpBy: "",                            // e.g. "Kindly reply by 1st January 2027"

  music: "",                             // e.g. "assets/music.mp3" → shows a play button

  // Where RSVPs go — set ONE of these (see README):
  rsvpEndpoint: "",                      // Google Apps Script web-app URL or Formspree URL
  whatsappNumber: "919020452927"                   // digits with country code, e.g. "919876543210"
};
