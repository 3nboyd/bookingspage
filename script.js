initBookingEmail();
initSongRequests();

function initBookingEmail() {
  const button = document.getElementById('copy-booking-email');
  if (!button) return;

  const address = button.querySelector('.booking-email__address');
  const status = document.getElementById('copy-status');
  let resetTimer;

  button.addEventListener('click', async () => {
    clearTimeout(resetTimer);

    try {
      await navigator.clipboard.writeText(address.textContent);
      status.textContent = 'Email copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Copy the selected address.';
    }

    resetTimer = window.setTimeout(() => {
      status.textContent = '';
    }, 4000);
  });
}

function initSongRequests() {
  const form = document.getElementById('song-request-form');
  if (!form) return;

  const eventHeading = document.getElementById('event-name');
  const eventName = (eventHeading.textContent || new URLSearchParams(location.search).get('event') || '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, 80);

  if (eventName) {
    eventHeading.textContent = eventName;
    eventHeading.hidden = false;
    document.title = `${eventName} | Song Requests`;
    form.elements.eventName.defaultValue = eventName;
  }

  const song = document.getElementById('song-request');
  const status = document.getElementById('song-request-status');
  const submit = document.getElementById('song-request-submit');
  const endpoint = window.NBZ_SITE_CONFIG?.songRequestEndpoint?.trim();
  let requestId;
  let previousSubmission;
  let timeout;

  function showStatus(message, type = '') {
    status.textContent = message;
    status.className = type ? `form-status is-${type}` : 'form-status';
  }

  function finish(message, type) {
    clearTimeout(timeout);
    submit.disabled = false;
    submit.textContent = 'Send Song Request';
    requestId = undefined;
    showStatus(message, type);
  }

  window.addEventListener('message', ({ origin, data }) => {
    // Apps Script runs the response inside a nested Google-hosted iframe.
    if (!/^https:\/\/(?:script\.google\.com|(?:[a-z0-9-]+-)?script\.googleusercontent\.com)$/.test(origin)) return;
    if (!requestId || data?.type !== 'song-request-result' || data.requestId !== requestId) return;

    if (data.status === 'success') {
      form.reset();
      previousSubmission = undefined;
      finish('Thanks! Your request was sent.', 'success');
    } else if (data.status === 'error') {
      finish('Your request could not be saved. Try again.', 'error');
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (submit.disabled) return;

    song.value = song.value.trim();
    if (!song.value) {
      showStatus('Enter a song and artist.', 'error');
      song.focus();
      return;
    }

    const genre = form.elements.genre.value;
    if (!genre) {
      showStatus('Pick a genre.', 'error');
      form.elements.genre[0].focus();
      return;
    }

    if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint || '')) {
      showStatus('Song requests are temporarily unavailable.', 'error');
      return;
    }

    if (previousSubmission?.song !== song.value || previousSubmission?.genre !== genre) {
      const randomBytes = crypto.getRandomValues(new Uint8Array(16));
      const id = Array.from(randomBytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
      previousSubmission = { song: song.value, genre, id };
    }

    requestId = previousSubmission.id;
    form.elements.songRequest.value = eventName ? `${song.value} | ${eventName}` : song.value;
    form.elements.requestId.value = requestId;
    form.action = endpoint;
    submit.disabled = true;
    submit.textContent = 'Sending…';
    showStatus('Waiting for confirmation.');
    HTMLFormElement.prototype.submit.call(form);
    timeout = window.setTimeout(() => {
      finish('Delivery could not be confirmed. Try again.', 'error');
    }, 20000);
  });
}
