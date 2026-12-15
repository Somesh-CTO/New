// RSVP collector for the Jisha & Razi wedding site.
// Paste this into Extensions → Apps Script of your Google Sheet, then
// Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
// Each reply becomes one row; a guest who changes their reply updates their own row.

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var d = JSON.parse(e.postData.contents);
    var name = clean(d.name), id = clean(d.id);
    if (!name || (d.website && d.event !== "sangeeth")) return reply({ ok: false });            // empty or spam
    var yes = d.attendance === "yes";
    var guests = yes ? Math.min(Math.max(parseInt(d.guests, 10) || 1, 1), 20) : 0;
    var book = SpreadsheetApp.getActiveSpreadsheet(), sheet;
    if (d.event === "sangeeth") {                                    // sangeeth replies go to their own tab
      sheet = book.getSheetByName("Sangeeth") || book.insertSheet("Sangeeth");
    } else {
      sheet = book.getSheets()[0];
    }
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Last updated", "Name", "Attending", "Guests", "Note", "Reply ID"]);
      sheet.setFrozenRows(1);
    }
    var row = [new Date(), name, yes ? "Yes" : "No", guests, clean(d.message), id];
    var ids = sheet.getRange(1, 6, sheet.getLastRow(), 1).getValues();
    for (var i = 1; id && i < ids.length; i++) {
      if (ids[i][0] === id) {
        sheet.getRange(i + 1, 1, 1, row.length).setValues([row]);
        return reply({ ok: true, updated: true });
      }
    }
    sheet.appendRow(row);
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

// Plain text only: trimmed, limited in length, and never treated as a formula.
function clean(v) {
  var s = String(v == null ? "" : v).trim().slice(0, 600);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
