# Wedding RSVP site

A long-scroll wedding invitation: cover, invitation wording, event cards, route, couple slideshow, RSVP form, things to know and a countdown. Plain HTML/CSS/JS — no build step — so it runs on GitHub Pages as-is.

## Personalise

Everything is in **`config.js`**: names, families, events, map links, story, things to know, Instagram link, quote. Anything left empty is hidden.

**Artwork** — the cover frame and portrait, border strips, floral side panels, paper texture, monogram and the “Venue”/“Time” lettering in `assets/` are cropped from the invitation design. Replace those files to change the art.

**Couple photos** — add portrait photos to `assets/` and list them in `gallery` for the slideshow.

**Music** — add an mp3 to `assets/` and set `music`; a play button appears (browsers don't allow autoplay with sound).

## Collect RSVPs

GitHub Pages is static, so replies need somewhere to go. Set one of these in `config.js`:

### Option A — Google Sheet (free, recommended)
1. Create a Google Sheet with the header row: `time | name | phone | attending | guests | message`
2. Extensions → Apps Script, paste:
   ```js
   function doPost(e) {
     var p = e.parameter;
     SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]
       .appendRow([new Date(), p.name, p.phone, p.attending, p.guests, p.message]);
     return ContentService.createTextOutput("ok");
   }
   ```
3. Deploy → New deployment → Web app → Execute as **Me**, access **Anyone**. Copy the URL into `rsvpEndpoint`.

### Option B — Formspree
Create a form at formspree.io and put its URL in `rsvpEndpoint`.

### Option C — WhatsApp
Set `whatsappNumber` (digits with country code). Submitting opens WhatsApp with the reply pre-filled.

## Publish on GitHub Pages
Repo → Settings → Pages → Source: *Deploy from a branch* → pick the branch, folder `/ (root)` → Save.
