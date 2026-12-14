// ─────────────────────────────────────────────────────────────
//  Edit everything about your wedding here. No other file needs
//  to change for names, dates, venue or the RSVP destination.
// ─────────────────────────────────────────────────────────────
window.WEDDING = {
  bride: "Bride",
  groom: "Groom",
  monogram: "B&G",                       // shown inside the arch until you add a photo

  hostLine: "Together with their families",
  inviteLine: "Cordially invite you to celebrate the wedding of",
  brideFamily: "",                       // e.g. "D/o Mr. & Mrs. …"   (leave "" to hide)
  groomFamily: "",                       // e.g. "S/o Mr. & Mrs. …"

  venueName: "Venue Name, City",
  mapsUrl: "",                           // Google Maps link (leave "" to hide the button)

  // ISO date-time with your timezone offset; drives the date text and countdown
  dateISO: "2027-01-17T17:00:00+05:30",
  timeText: "5:00pm to 9:00pm",

  quote: "a moment to celebrate a timeless beginning of two pure souls",
  regards: "",                           // e.g. "Warm regards – Family names"

  rsvpBy: "",                            // e.g. "Kindly reply by 1st January 2027"

  // Artwork (put files in /assets). Missing files fall back to the drawn design.
  coverPhoto: "assets/cover.jpg",        // portrait image shown inside the arch

  // Where RSVPs go — set ONE of these (see README):
  rsvpEndpoint: "",                      // Google Apps Script web-app URL or Formspree URL
  whatsappNumber: ""                     // digits with country code, e.g. "919876543210"
};
