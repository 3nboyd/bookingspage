const requestFormSlot = document.querySelector('[data-request-form]');
requestFormSlot.innerHTML = `
    <form id="song-request-form" class="request-form" method="post" target="song-request-target" novalidate>
      <label class="form-field" for="song-request">
        <span class="field-label">Song &amp; artist</span>
        <input id="song-request" class="text-input" type="text" placeholder="Levels — Avicii" autocomplete="off" maxlength="160" required>
      </label>

      <fieldset class="form-field">
        <legend class="field-label">Genre</legend>
        <div class="genre-grid">
          <label class="genre-option"><input type="radio" name="genre" value="Pop" required><span>Pop</span></label>
          <label class="genre-option"><input type="radio" name="genre" value="House"><span>House</span></label>
          <label class="genre-option"><input type="radio" name="genre" value="RNB"><span>R&amp;B</span></label>
          <label class="genre-option"><input type="radio" name="genre" value="Latin"><span>Latin</span></label>
          <label class="genre-option"><input type="radio" name="genre" value="Rock"><span>Rock</span></label>
          <label class="genre-option"><input type="radio" name="genre" value="Country"><span>Country</span></label>
        </div>
      </fieldset>

      <div class="visually-hidden" aria-hidden="true">
        <label for="website">Website</label>
        <input id="website" type="text" name="website" tabindex="-1" autocomplete="off">
      </div>
      <input type="hidden" name="songRequest">
      <input type="hidden" name="eventName">
      <input type="hidden" name="requestId">

      <p class="request-hint">Pick a crowd favorite people can dance to.</p>
      <button id="song-request-submit" class="button glow" type="submit">Send Song Request</button>
      <p id="song-request-status" class="form-status" role="status"></p>
    </form>
  <iframe class="visually-hidden" name="song-request-target" title="Song request submission" tabindex="-1" aria-hidden="true"></iframe>
`;
