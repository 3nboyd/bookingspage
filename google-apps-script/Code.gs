const SPREADSHEET_ID = 'PASTE_YOUR_GOOGLE_SHEET_ID_HERE';
const REQUEST_SHEET_NAME = 'Requests';
const NOTIFICATION_EMAIL = 'noahbboyd@gmail.com';
const ALLOWED_GENRES = ['Pop', 'House', 'RNB', 'Latin', 'Rock', 'Country'];

function doPost(e) {
  const params = e && e.parameter ? e.parameter : {};
  const songRequest = normalizeText_(params.songRequest);
  const genre = normalizeText_(params.genre);
  const eventName = normalizeText_(params.eventName).slice(0, 80);
  const requestId = normalizeText_(params.requestId);
  const validId = /^[0-9a-f]{32}$/.test(requestId) ? requestId : '';
  const respond = (status) => buildIframeResponse_({
    type: 'song-request-result',
    status,
    requestId: validId
  });

  if (normalizeText_(params.website)) return respond('success');
  const eventSuffix = eventName ? ' | ' + eventName : '';
  const songTitle = eventSuffix && songRequest.endsWith(eventSuffix)
    ? songRequest.slice(0, -eventSuffix.length)
    : songRequest;
  const missingFields = validId ? !songTitle || !genre : !songTitle && !genre;
  if (missingFields || songTitle.length > 160 || (genre && !ALLOWED_GENRES.includes(genre))) {
    return respond('error');
  }

  const savedSong = songRequest || 'No specific song provided';
  const savedGenre = genre || 'No genre selected';
  const receivedAt = new Date();

  try {
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);

    try {
      const sheet = getRequestSheet_();
      if (validId && sheet.getLastRow() > 1) {
        const savedRequest = sheet.getRange(2, 5, sheet.getLastRow() - 1, 1)
          .createTextFinder('req-' + validId)
          .matchEntireCell(true)
          .findNext();
        if (savedRequest) return respond('success');
      }

      const requestRange = sheet.getRange(sheet.getLastRow() + 1, 1, 1, 5);
      requestRange.setValues([[
        receivedAt,
        escapeFormula_(savedSong),
        savedGenre,
        escapeFormula_(eventName),
        validId ? 'req-' + validId : ''
      ]]);
    } finally {
      try {
        SpreadsheetApp.flush();
      } finally {
        lock.releaseLock();
      }
    }
  } catch (error) {
    console.error(error);
    return respond('error');
  }

  try {
    MailApp.sendEmail({
      to: NOTIFICATION_EMAIL,
      subject: `New DJ request: ${eventName || savedGenre}`,
      body: [
        `Song: ${songTitle || savedSong}`,
        `Genre: ${savedGenre}`,
        `Event: ${eventName || 'General requests'}`,
        `Timestamp: ${receivedAt.toLocaleString()}`
      ].join('\n')
    });
  } catch (error) {
    // The request is already in the sheet even if email delivery fails.
    console.error(error);
  }

  return respond('success');
}

function getRequestSheet_() {
  if (!SPREADSHEET_ID || SPREADSHEET_ID === 'PASTE_YOUR_GOOGLE_SHEET_ID_HERE') {
    throw new Error('Set SPREADSHEET_ID before deploying the web app.');
  }

  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  const sheet = spreadsheet.getSheetByName(REQUEST_SHEET_NAME) ||
    spreadsheet.insertSheet(REQUEST_SHEET_NAME);

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Timestamp', 'Song Request', 'Genre', 'Event', 'Request ID']);
  } else if (sheet.getLastColumn() < 5) {
    sheet.getRange(1, 4, 1, 2).setValues([['Event', 'Request ID']]);
  }

  return sheet;
}

function buildIframeResponse_(payload) {
  const html = `<!doctype html><meta charset="utf-8"><script>
    window.top.postMessage(${JSON.stringify(payload)}, '*');
  </script>`;

  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function normalizeText_(value) {
  return String(value || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
}

function escapeFormula_(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}
