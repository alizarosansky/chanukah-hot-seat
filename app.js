(() => {
  const STORAGE_KEY_CUSTOM = "chanukahHotSeat.customPacks.v1";
  const STORAGE_KEY_EDITED_BUILTINS = "chanukahHotSeat.editedBuiltins.v1";
  const STORAGE_KEY_LEADERBOARD = "chanukahHotSeat.leaderboard.v1";
  const STORAGE_KEY_PREFS = "chanukahHotSeat.prefs.v1";

  const state = {
    customPacks: loadCustomPacks(),
    editedBuiltins: loadEditedBuiltins(),
    classes: loadLeaderboard(),
    selectedClassId: "",
    selectedPackId: "chanukah-traditions",
    roundSeconds: 60,
    shuffle: true,
    showCategory: true,
    editingPackId: null,

    // Active game session state
    deck: [],
    deckIndex: 0,
    currentWord: null,
    guessed: [],
    skipped: [],
    timeLeft: 60,
    totalRoundTime: 60,
    timerId: null,
    isPaused: false,
    isWordHidden: true,
    turnState: "waiting",
    activeView: "setup"
  };

  // DOM references
  const views = {
    setup: document.getElementById("setupView"),
    ready: document.getElementById("readyView"),
    play: document.getElementById("playView"),
    summary: document.getElementById("summaryView")
  };

  const els = {
    packList: document.getElementById("packList"),
    previewPackTitle: document.getElementById("previewPackTitle"),
    previewWordChips: document.getElementById("previewWordChips"),
    editSelectedPackBtn: document.getElementById("editSelectedPackBtn"),
    resetPackBtn: document.getElementById("resetPackBtn"),
    classSelect: document.getElementById("classSelect"),
    addClassBtn: document.getElementById("addClassBtn"),
    timerPresets: document.getElementById("timerPresets"),
    customSecondsInput: document.getElementById("customSecondsInput"),
    shuffleToggle: document.getElementById("shuffleToggle"),
    showCategoryToggle: document.getElementById("showCategoryToggle"),
    selectedSummary: document.getElementById("selectedSummary"),
    startGameBtn: document.getElementById("startGameBtn"),

    readyPackBadge: document.getElementById("readyPackBadge"),
    readyMeta: document.getElementById("readyMeta"),
    revealStartBtn: document.getElementById("revealStartBtn"),
    backToSetupFromReadyBtn: document.getElementById("backToSetupFromReadyBtn"),

    playPackName: document.getElementById("playPackName"),
    scoreValue: document.getElementById("scoreValue"),
    timerCluster: document.getElementById("timerCluster"),
    timerDisplay: document.getElementById("timerDisplay"),
    timerBarFill: document.getElementById("timerBarFill"),
    pauseBtn: document.getElementById("pauseBtn"),
    addTimeBtn: document.getElementById("addTimeBtn"),
    hideWordBtn: document.getElementById("hideWordBtn"),
    hiddenCover: document.getElementById("hiddenCover"),
    coverIcon: document.getElementById("coverIcon"),
    coverTitle: document.getElementById("coverTitle"),
    coverSubtitle: document.getElementById("coverSubtitle"),
    unhideWordBtn: document.getElementById("unhideWordBtn"),
    endRoundBtn: document.getElementById("endRoundBtn"),
    wordCard: document.getElementById("wordCard"),
    wordCategoryLabel: document.getElementById("wordCategoryLabel"),
    targetWord: document.getElementById("targetWord"),
    wordProgress: document.getElementById("wordProgress"),
    skipBtn: document.getElementById("skipBtn"),
    gotItBtn: document.getElementById("gotItBtn"),
    menorahContainer: document.getElementById("menorahContainer"),
    menorahMessage: document.getElementById("menorahMessage"),

    summaryEmoji: document.getElementById("summaryEmoji"),
    summaryHeadline: document.getElementById("summaryHeadline"),
    summaryScore: document.getElementById("summaryScore"),
    summaryWordUnit: document.getElementById("summaryWordUnit"),
    summaryLeaderboardNote: document.getElementById("summaryLeaderboardNote"),
    guessedCount: document.getElementById("guessedCount"),
    skippedCount: document.getElementById("skippedCount"),
    guessedList: document.getElementById("guessedList"),
    skippedList: document.getElementById("skippedList"),
    nextPlayerBtn: document.getElementById("nextPlayerBtn"),
    viewLeaderboardFromSummaryBtn: document.getElementById("viewLeaderboardFromSummaryBtn"),
    backToSetupBtn: document.getElementById("backToSetupBtn"),

    leaderboardBtn: document.getElementById("leaderboardBtn"),
    leaderboardModal: document.getElementById("leaderboardModal"),
    closeLeaderboardModalBtn: document.getElementById("closeLeaderboardModalBtn"),
    doneLeaderboardBtn: document.getElementById("doneLeaderboardBtn"),
    quickAddClassForm: document.getElementById("quickAddClassForm"),
    quickClassNameInput: document.getElementById("quickClassNameInput"),
    leaderboardList: document.getElementById("leaderboardList"),
    resetLeaderboardBtn: document.getElementById("resetLeaderboardBtn"),

    customModal: document.getElementById("customModal"),
    customModalTitle: document.getElementById("customModalTitle"),
    openCustomModalBtn: document.getElementById("openCustomModalBtn"),
    closeCustomModalBtn: document.getElementById("closeCustomModalBtn"),
    cancelCustomModalBtn: document.getElementById("cancelCustomModalBtn"),
    customPackForm: document.getElementById("customPackForm"),
    customPackName: document.getElementById("customPackName"),
    customPackWords: document.getElementById("customPackWords"),

    howToModal: document.getElementById("howToModal"),
    howToPlayBtn: document.getElementById("howToPlayBtn"),
    closeHowToModalBtn: document.getElementById("closeHowToModalBtn"),
    gotItHowToBtn: document.getElementById("gotItHowToBtn"),
    fullscreenBtn: document.getElementById("fullscreenBtn"),
    confettiLayer: document.getElementById("confettiLayer")
  };

  /* -------------------- STORAGE HELPERS -------------------- */

  function loadCustomPacks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CUSTOM);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCustomPacks() {
    try {
      localStorage.setItem(STORAGE_KEY_CUSTOM, JSON.stringify(state.customPacks));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  function loadEditedBuiltins() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_EDITED_BUILTINS);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveEditedBuiltins() {
    try {
      localStorage.setItem(STORAGE_KEY_EDITED_BUILTINS, JSON.stringify(state.editedBuiltins));
    } catch {
      // Ignore storage quota errors
    }
  }

  function loadLeaderboard() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_LEADERBOARD);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveLeaderboard() {
    try {
      localStorage.setItem(STORAGE_KEY_LEADERBOARD, JSON.stringify(state.classes));
    } catch {
      // Ignore storage quota errors
    }
  }

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PREFS);
      if (!raw) return;
      const prefs = JSON.parse(raw);
      if (typeof prefs.roundSeconds === "number") state.roundSeconds = prefs.roundSeconds;
      if (typeof prefs.shuffle === "boolean") state.shuffle = prefs.shuffle;
      if (typeof prefs.showCategory === "boolean") state.showCategory = prefs.showCategory;
      if (typeof prefs.selectedPackId === "string" && getPackById(prefs.selectedPackId)) {
        state.selectedPackId = prefs.selectedPackId;
      }
      if (typeof prefs.selectedClassId === "string" && getClassById(prefs.selectedClassId)) {
        state.selectedClassId = prefs.selectedClassId;
      }
    } catch {
      // Ignore malformed stored preferences
    }
  }

  function savePrefs() {
    try {
      localStorage.setItem(
        STORAGE_KEY_PREFS,
        JSON.stringify({
          roundSeconds: state.roundSeconds,
          shuffle: state.shuffle,
          showCategory: state.showCategory,
          selectedPackId: state.selectedPackId,
          selectedClassId: state.selectedClassId
        })
      );
    } catch {
      // Ignore storage errors
    }
  }

  /* -------------------- PACK MANAGEMENT -------------------- */

  function getAllPacks() {
    const builtins = (window.BUILTIN_PACKS || []).map((pack) => {
      const override = state.editedBuiltins[pack.id];
      if (!override) return pack;
      return {
        ...pack,
        title: override.title || pack.title,
        words: Array.isArray(override.words) ? override.words : pack.words,
        isEditedBuiltin: true
      };
    });
    return [...builtins, ...state.customPacks];
  }

  function getPackById(id) {
    return getAllPacks().find((pack) => pack.id === id) || null;
  }

  function getSelectedPack() {
    return getPackById(state.selectedPackId) || getAllPacks()[0];
  }

  function parseWordInput(rawText) {
    const lines = rawText
      .split(/\r?\n/)
      .flatMap((line) => {
        // Split comma-separated lists only when the line isn't a long sentence
        if (line.includes(",") && line.length < 90 && !line.trim().endsWith(".")) {
          return line.split(",");
        }
        return [line];
      })
      .map((item) => item.trim())
      .filter(Boolean);

    // Deduplicate while preserving order
    const seen = new Set();
    const unique = [];
    for (const text of lines) {
      const key = text.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push({ text, category: "Custom" });
      }
    }
    return unique;
  }

  function renderPackList() {
    const packs = getAllPacks();
    els.packList.innerHTML = "";

    packs.forEach((pack) => {
      const isSelected = pack.id === state.selectedPackId;
      const item = document.createElement("div");
      item.className = `pack-item${isSelected ? " selected" : ""}`;
      item.setAttribute("role", "radio");
      item.setAttribute("aria-checked", String(isSelected));
      item.tabIndex = 0;

      const customActions = pack.isCustom
        ? `<div class="pack-custom-actions">
             <button type="button" class="pack-mini-btn edit" data-action="edit" data-id="${pack.id}">Edit</button>
             <button type="button" class="pack-mini-btn delete" data-action="delete" data-id="${pack.id}">Delete</button>
           </div>`
        : "";

      item.innerHTML = `
        <div class="pack-top">
          <span class="pack-emoji" aria-hidden="true">${pack.emoji || "📝"}</span>
          <span class="pack-tag">${escapeHtml(pack.tag || "Custom")}</span>
        </div>
        <h3 class="pack-title">${escapeHtml(pack.title)}</h3>
        <p class="pack-desc">${escapeHtml(pack.description || "Your saved classroom word list.")}</p>
        <div class="pack-meta-row">
          <span>${pack.words.length} ${pack.words.length === 1 ? "prompt" : "prompts"}</span>
          ${customActions}
        </div>
      `;

      item.addEventListener("click", (event) => {
        const actionBtn = event.target.closest("[data-action]");
        if (actionBtn) {
          event.stopPropagation();
          const action = actionBtn.dataset.action;
          if (action === "edit") openCustomModal(pack.id);
          if (action === "delete") deleteCustomPack(pack.id);
          return;
        }
        selectPack(pack.id);
      });

      item.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          selectPack(pack.id);
        }
      });

      els.packList.appendChild(item);
    });

    renderPackPreview();
    renderSelectedSummary();
  }

  function renderPackPreview() {
    const pack = getSelectedPack();
    if (!pack) return;

    els.previewPackTitle.textContent = `Words in "${pack.title}" (${pack.words.length})`;
    els.resetPackBtn.hidden = !pack.isEditedBuiltin;
    els.previewWordChips.innerHTML = "";

    pack.words.forEach((wordObj, index) => {
      const chip = document.createElement("span");
      chip.className = "preview-chip";

      const label = document.createElement("span");
      label.textContent = wordObj.text;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "preview-chip-remove";
      removeBtn.setAttribute("aria-label", `Remove ${wordObj.text}`);
      removeBtn.title = "Remove word";
      removeBtn.textContent = "×";
      removeBtn.addEventListener("click", () => removeSingleWordFromSelectedPack(index));

      chip.appendChild(label);
      chip.appendChild(removeBtn);
      els.previewWordChips.appendChild(chip);
    });
  }

  function removeSingleWordFromSelectedPack(wordIndex) {
    const pack = getSelectedPack();
    if (!pack) return;
    if (pack.words.length <= 2) {
      window.alert("Keep at least 2 words in a pack so your class can play a round.");
      return;
    }

    const updatedWords = pack.words.filter((_, idx) => idx !== wordIndex);
    if (pack.isCustom) {
      const custom = state.customPacks.find((p) => p.id === pack.id);
      if (custom) {
        custom.words = updatedWords;
        saveCustomPacks();
      }
    } else {
      state.editedBuiltins[pack.id] = {
        title: pack.title,
        words: updatedWords
      };
      saveEditedBuiltins();
    }

    state.deck = [];
    state.deckIndex = 0;
    renderPackList();
  }

  function resetSelectedBuiltinPack() {
    const pack = getSelectedPack();
    if (!pack || !pack.isEditedBuiltin) return;
    delete state.editedBuiltins[pack.id];
    saveEditedBuiltins();
    state.deck = [];
    state.deckIndex = 0;
    renderPackList();
  }

  function selectPack(packId) {
    state.selectedPackId = packId;
    // Reset deck whenever switching packs
    state.deck = [];
    state.deckIndex = 0;
    savePrefs();
    renderPackList();
  }

  function deleteCustomPack(packId) {
    const pack = getPackById(packId);
    if (!pack) return;
    if (!window.confirm(`Delete "${pack.title}" from your saved lists?`)) return;

    state.customPacks = state.customPacks.filter((p) => p.id !== packId);
    saveCustomPacks();

    if (state.selectedPackId === packId) {
      state.selectedPackId = getAllPacks()[0].id;
      savePrefs();
    }
    renderPackList();
  }

  function renderSelectedSummary() {
    const pack = getSelectedPack();
    const timerText = state.roundSeconds > 0 ? formatTime(state.roundSeconds) : "No timer (relaxed)";
    els.selectedSummary.innerHTML = `
      <strong>Ready to play:</strong> ${escapeHtml(pack.title)} (${pack.words.length} prompts) ·
      <strong>Timer:</strong> ${timerText}
    `;
  }

  /* -------------------- TIMER & SETTINGS -------------------- */

  function syncTimerControls() {
    const chips = els.timerPresets.querySelectorAll(".chip");
    chips.forEach((chip) => {
      const secs = Number(chip.dataset.seconds);
      chip.classList.toggle("active", secs === state.roundSeconds);
    });

    if (state.roundSeconds > 0) {
      els.customSecondsInput.value = String(state.roundSeconds);
    }
    els.shuffleToggle.checked = state.shuffle;
    els.showCategoryToggle.checked = state.showCategory;
    renderSelectedSummary();
  }

  function formatTime(totalSeconds) {
    const safe = Math.max(0, Math.ceil(totalSeconds));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${mins}:${String(secs).padStart(2, "0")}`;
  }

  /* -------------------- VIEW NAVIGATION -------------------- */

  function showView(viewName) {
    state.activeView = viewName;
    Object.entries(views).forEach(([name, el]) => {
      el.classList.toggle("active", name === viewName);
    });
  }

  /* -------------------- GAMEPLAY -------------------- */

  function buildDeckForPack(pack) {
    const items = pack.words.map((w) => ({ ...w }));
    if (state.shuffle) {
      for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
      }
    }
    return items;
  }

  function prepareReadyCurtain(keepExistingDeck = false) {
    const pack = getSelectedPack();
    if (!pack || pack.words.length === 0) return;

    if (!keepExistingDeck || state.deck.length === 0 || state.deckIndex >= state.deck.length) {
      state.deck = buildDeckForPack(pack);
      state.deckIndex = 0;
    }

    const remaining = state.deck.length - state.deckIndex;
    els.readyPackBadge.textContent = `${pack.emoji || "🕎"} ${pack.title}`;
    const timerLabel =
      state.roundSeconds > 0 ? `${formatTime(state.roundSeconds)} on the clock` : "Relaxed mode (no timer)";
    els.readyMeta.textContent = `${timerLabel} · ${remaining} fresh ${remaining === 1 ? "word" : "words"} ready`;

    showView("ready");
  }

  function trackUsageEvent(path, title) {
    try {
      if (window.goatcounter && typeof window.goatcounter.count === "function") {
        window.goatcounter.count({ path, title, event: true });
      }
    } catch {
      // Ignore analytics errors if blocked or offline
    }
  }

  function startRound(keepExistingDeck = false) {
    const pack = getSelectedPack();
    if (!pack || pack.words.length === 0) return;

    if (!keepExistingDeck || state.deck.length === 0 || state.deckIndex >= state.deck.length) {
      state.deck = buildDeckForPack(pack);
      state.deckIndex = 0;
    }

    trackUsageEvent("round-started", `Session Started: ${pack.title}`);
    state.guessed = [];
    state.skipped = [];
    state.isPaused = false;

    els.playPackName.textContent = pack.title;
    els.scoreValue.textContent = "0";
    els.pauseBtn.textContent = "Pause";
    renderMenorah(0);

    // Configure timer visibility
    const hasTimer = state.roundSeconds > 0;
    els.pauseBtn.hidden = !hasTimer;
    els.addTimeBtn.hidden = !hasTimer;
    els.timerBarFill.parentElement.hidden = !hasTimer;

    showView("play");
    prepareNextTurnWaiting({
      icon: "🙈",
      title: "Word Hidden — Seat the Hot Seat Player!",
      subtitle: "Have the first student sit facing the class with their back to the board, then reveal their word.",
      buttonText: state.roundSeconds > 0 ? "Reveal Word & Start Timer" : "Reveal Word"
    });
  }

  function showNextWord() {
    const pack = getSelectedPack();
    if (state.deckIndex >= state.deck.length) {
      state.deck = buildDeckForPack(pack);
      state.deckIndex = 0;
    }

    state.currentWord = state.deck[state.deckIndex];
    state.deckIndex += 1;

    els.targetWord.textContent = state.currentWord.text;
    els.targetWord.classList.toggle("long-prompt", state.currentWord.text.length > 26);

    if (state.showCategory && state.currentWord.category) {
      els.wordCategoryLabel.textContent = state.currentWord.category;
      els.wordCategoryLabel.hidden = false;
    } else {
      els.wordCategoryLabel.hidden = true;
    }

    els.wordProgress.textContent = `Card ${state.deckIndex} of ${state.deck.length}`;
  }

  function syncTurnControls() {
    const isWaiting = state.turnState === "waiting";
    els.gotItBtn.disabled = isWaiting;
    els.skipBtn.disabled = isWaiting;
    els.hideWordBtn.disabled = isWaiting;
    els.pauseBtn.disabled = isWaiting;
    els.addTimeBtn.disabled = isWaiting;
  }

  function prepareNextTurnWaiting({ icon, title, subtitle, buttonText }) {
    stopCountdown();
    state.turnState = "waiting";
    state.isPaused = false;
    state.timeLeft = state.roundSeconds;
    state.totalRoundTime = state.roundSeconds;
    els.pauseBtn.textContent = "Pause";
    updateTimerDisplay();

    showNextWord();

    els.coverIcon.textContent = icon;
    els.coverTitle.textContent = title;
    els.coverSubtitle.textContent = subtitle;
    els.unhideWordBtn.textContent = buttonText;

    setWordHidden(true);
    syncTurnControls();
  }

  function revealWordAndStartTurn() {
    if (state.activeView !== "play") return;

    if (state.turnState === "waiting") {
      state.turnState = "active";
      state.isPaused = false;
      els.pauseBtn.textContent = "Pause";
      setWordHidden(false);
      syncTurnControls();
      if (state.roundSeconds > 0) {
        startCountdown();
      }
      return;
    }

    // If temporarily hidden mid-turn, unhide and resume timer
    setWordHidden(false);
    if (state.roundSeconds > 0 && state.isPaused) {
      state.isPaused = false;
      els.pauseBtn.textContent = "Pause";
    }
  }

  function handleGotIt() {
    if (state.activeView !== "play" || state.turnState !== "active" || !state.currentWord) return;
    state.guessed.push(state.currentWord.text);
    const total = state.guessed.length;
    els.scoreValue.textContent = String(total);

    els.wordCard.classList.remove("flash-correct");
    void els.wordCard.offsetWidth;
    els.wordCard.classList.add("flash-correct");

    renderMenorah(total);
    launchConfetti(14);

    const candleHeadline =
      total <= 8
        ? `Mazel Tov! Candle #${total} Lit!`
        : `All 8 Candles Lit! (${total} Words Guessed!)`;

    prepareNextTurnWaiting({
      icon: "🕎",
      title: candleHeadline,
      subtitle: "Seat the next student facing the class — the next word is hidden until you're ready.",
      buttonText: state.roundSeconds > 0 ? "Reveal Next Word & Start Timer" : "Reveal Next Word"
    });
  }

  function handleSkip() {
    if (state.activeView !== "play" || state.turnState !== "active" || !state.currentWord) return;
    state.skipped.push(state.currentWord.text);

    prepareNextTurnWaiting({
      icon: "⏭️",
      title: "Word Skipped — Next Word Hidden",
      subtitle: "Ready whenever your student is seated and facing the class!",
      buttonText: state.roundSeconds > 0 ? "Reveal Next Word & Start Timer" : "Reveal Next Word"
    });
  }

  function handleTurnTimeUp() {
    stopCountdown();
    const missedWord = state.currentWord ? state.currentWord.text : "";
    if (missedWord) {
      state.skipped.push(missedWord);
    }

    prepareNextTurnWaiting({
      icon: "⏰",
      title: missedWord ? `Time's Up! The word was: ${missedWord}` : "Time's Up!",
      subtitle: "Seat the next student facing the class — a fresh word is hidden and ready.",
      buttonText: state.roundSeconds > 0 ? "Reveal Next Word & Start Timer" : "Reveal Next Word"
    });
  }

  function setWordHidden(hidden) {
    state.isWordHidden = hidden;
    els.wordCard.classList.toggle("is-hidden", hidden);
    els.hiddenCover.setAttribute("aria-hidden", String(!hidden));
    els.targetWord.setAttribute("aria-hidden", String(hidden));
    els.hideWordBtn.textContent = hidden ? "Show Word" : "Hide Word";
  }

  function toggleHideWordMidTurn() {
    if (state.activeView !== "play" || state.turnState !== "active") return;
    if (state.isWordHidden) {
      revealWordAndStartTurn();
      return;
    }
    els.coverIcon.textContent = "🙈";
    els.coverTitle.textContent = "Word Hidden — No Peeking!";
    els.coverSubtitle.textContent = "Timer is paused while the word is covered.";
    els.unhideWordBtn.textContent = "Show Word Again";
    if (state.roundSeconds > 0) {
      state.isPaused = true;
      els.pauseBtn.textContent = "Resume";
    }
    setWordHidden(true);
  }

  function startCountdown() {
    stopCountdown();
    state.timerId = window.setInterval(() => {
      if (state.isPaused || state.turnState !== "active") return;
      state.timeLeft -= 1;
      updateTimerDisplay();
      if (state.timeLeft <= 0) {
        handleTurnTimeUp();
      }
    }, 1000);
  }

  function stopCountdown() {
    if (state.timerId !== null) {
      window.clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function updateTimerDisplay() {
    if (state.roundSeconds <= 0) {
      els.timerDisplay.textContent = "∞";
      els.timerDisplay.className = "timer-readout";
      return;
    }

    els.timerDisplay.textContent = formatTime(state.timeLeft);
    const pct = state.totalRoundTime > 0 ? Math.max(0, (state.timeLeft / state.totalRoundTime) * 100) : 0;
    els.timerBarFill.style.width = `${pct}%`;

    const isUrgent = state.timeLeft <= 10;
    const isWarning = state.timeLeft <= 20 && !isUrgent;
    els.timerDisplay.className = `timer-readout${isUrgent ? " urgent" : isWarning ? " warning" : ""}`;
    els.timerBarFill.classList.toggle("urgent", isUrgent);
  }

  function togglePause() {
    if (state.roundSeconds <= 0 || state.activeView !== "play") return;
    state.isPaused = !state.isPaused;
    els.pauseBtn.textContent = state.isPaused ? "Resume" : "Pause";
  }

  function addExtraTime(seconds) {
    if (state.roundSeconds <= 0 || state.activeView !== "play") return;
    state.timeLeft += seconds;
    state.totalRoundTime = Math.max(state.totalRoundTime, state.timeLeft);
    updateTimerDisplay();
  }

  function endRound() {
    stopCountdown();
    // Only count the current word as skipped if a student was actively mid-turn
    if (
      state.turnState === "active" &&
      state.currentWord &&
      !state.guessed.includes(state.currentWord.text)
    ) {
      state.skipped.push(state.currentWord.text);
    }

    const score = state.guessed.length;
    trackUsageEvent("round-completed", "Session Completed");
    const savedClass = recordRoundScore(score);
    els.summaryScore.textContent = String(score);
    els.summaryWordUnit.textContent = score === 1 ? "word" : "words";
    els.guessedCount.textContent = String(state.guessed.length);
    els.skippedCount.textContent = String(state.skipped.length);

    if (savedClass) {
      els.summaryLeaderboardNote.textContent = `🏆 Added +${score} to ${savedClass.name} (Total: ${savedClass.totalPoints})`;
      els.summaryLeaderboardNote.hidden = false;
    } else {
      els.summaryLeaderboardNote.hidden = true;
    }

    if (score >= 8) {
      els.summaryEmoji.textContent = "🕎✨";
      els.summaryHeadline.textContent = "All Eight Nights Lit! Amazing Session!";
      launchConfetti(28);
    } else if (score >= 4) {
      els.summaryEmoji.textContent = "🎉";
      els.summaryHeadline.textContent = "Mazel Tov! Great Session!";
      launchConfetti(18);
    } else {
      els.summaryEmoji.textContent = "🕯️";
      els.summaryHeadline.textContent = "Session Complete!";
    }

    renderResultList(els.guessedList, state.guessed, "No words guessed yet — next session is yours!");
    renderResultList(els.skippedList, state.skipped, "None skipped!");

    showView("summary");
  }

  function renderResultList(container, items, emptyMessage) {
    container.innerHTML = "";
    if (items.length === 0) {
      const li = document.createElement("li");
      li.className = "empty-note";
      li.textContent = emptyMessage;
      container.appendChild(li);
      return;
    }
    items.forEach((word) => {
      const li = document.createElement("li");
      li.textContent = word;
      container.appendChild(li);
    });
  }

  /* -------------------- INTERACTIVE MENORAH SVG -------------------- */

  function buildMenorahSvg() {
    // 9 candle positions: 4 left, Shamash in center (higher), 4 right
    const candles = [
      { x: 46, y: 46, isShamash: false, order: 1 },
      { x: 80, y: 46, isShamash: false, order: 2 },
      { x: 114, y: 46, isShamash: false, order: 3 },
      { x: 148, y: 46, isShamash: false, order: 4 },
      { x: 190, y: 32, isShamash: true, order: 0 },
      { x: 232, y: 46, isShamash: false, order: 5 },
      { x: 266, y: 46, isShamash: false, order: 6 },
      { x: 300, y: 46, isShamash: false, order: 7 },
      { x: 334, y: 46, isShamash: false, order: 8 }
    ];

    const candleMarkup = candles
      .map((c) => {
        const bodyHeight = c.isShamash ? 40 : 28;
        const bodyColor = c.isShamash ? "#ffd970" : "#60a5fa";
        const flameY = c.y - 6;
        const litClass = c.isShamash ? "flame lit" : "flame";
        return `
          <g class="candle-group" data-order="${c.order}">
            <g class="${litClass}" data-flame="${c.order}">
              <ellipse cx="${c.x}" cy="${flameY - 8}" rx="8" ry="12" fill="rgba(255, 217, 112, 0.35)" />
              <path d="M${c.x} ${flameY - 18} C${c.x + 6} ${flameY - 9} ${c.x + 5} ${flameY} ${c.x} ${flameY} C${c.x - 5} ${flameY} ${c.x - 6} ${flameY - 9} ${c.x} ${flameY - 18} Z" fill="#ffb703" />
              <path d="M${c.x} ${flameY - 12} C${c.x + 3} ${flameY - 6} ${c.x + 2.5} ${flameY - 1} ${c.x} ${flameY - 1} C${c.x - 2.5} ${flameY - 1} ${c.x - 3} ${flameY - 6} ${c.x} ${flameY - 12} Z" fill="#fff7cc" />
            </g>
            <line x1="${c.x}" y1="${c.y - 4}" x2="${c.x}" y2="${c.y}" stroke="#fef3c7" stroke-width="1.6" />
            <rect x="${c.x - 5}" y="${c.y}" width="10" height="${bodyHeight}" rx="3" fill="${bodyColor}" stroke="#dbeafe" stroke-width="1" />
          </g>
        `;
      })
      .join("");

    els.menorahContainer.innerHTML = `
      <svg viewBox="0 0 380 112" width="380" height="96" role="img" aria-label="Chanukah Menorah">
        <!-- Menorah branches -->
        <path d="M46 74 C46 92 190 92 190 92 C190 92 334 92 334 74" fill="none" stroke="#f5b727" stroke-width="5" stroke-linecap="round" />
        <path d="M80 74 C80 88 190 88 190 88 C190 88 300 88 300 74" fill="none" stroke="#ffd970" stroke-width="4" stroke-linecap="round" />
        <path d="M114 74 C114 84 190 84 190 84 C190 84 266 84 266 74" fill="none" stroke="#f5b727" stroke-width="3.5" stroke-linecap="round" />
        <path d="M148 74 C148 80 190 80 190 80 C190 80 232 80 232 74" fill="none" stroke="#ffd970" stroke-width="3.5" stroke-linecap="round" />
        <!-- Stem & base -->
        <rect x="185" y="72" width="10" height="28" rx="3" fill="#f5b727" />
        <path d="M150 106 L230 106 L220 98 L160 98 Z" fill="#ffd970" />
        ${candleMarkup}
      </svg>
    `;
  }

  function renderMenorah(litCount) {
    const flames = els.menorahContainer.querySelectorAll("[data-flame]");
    flames.forEach((flame) => {
      const order = Number(flame.getAttribute("data-flame"));
      if (order === 0) {
        flame.classList.add("lit");
      } else {
        flame.classList.toggle("lit", order <= litCount);
      }
    });

    if (litCount === 0) {
      els.menorahMessage.textContent = "Shamash is lit! Guess words to light all 8 candles.";
    } else if (litCount < 8) {
      els.menorahMessage.textContent = `${litCount} of 8 candles lit — keep those clues coming!`;
    } else if (litCount === 8) {
      els.menorahMessage.textContent = "All 8 candles are glowing! Full Chanukah miracle!";
    } else {
      els.menorahMessage.textContent = `Full menorah glowing + ${litCount - 8} bonus gelt!`;
    }
  }

  /* -------------------- CLASS LEADERBOARD -------------------- */

  function getClassById(id) {
    return state.classes.find((c) => c.id === id) || null;
  }

  function addClass(name) {
    const clean = name.trim();
    if (!clean) return null;

    const existing = state.classes.find((c) => c.name.toLowerCase() === clean.toLowerCase());
    if (existing) {
      state.selectedClassId = existing.id;
      savePrefs();
      renderClassSelect();
      renderLeaderboard();
      return existing;
    }

    const newClass = {
      id: `class-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: clean,
      totalPoints: 0,
      roundsPlayed: 0,
      bestRound: 0
    };
    state.classes.push(newClass);
    state.selectedClassId = newClass.id;
    saveLeaderboard();
    savePrefs();
    renderClassSelect();
    renderLeaderboard();
    return newClass;
  }

  function removeClass(classId) {
    const cls = getClassById(classId);
    if (!cls) return;
    if (!window.confirm(`Remove "${cls.name}" from the Class Leaderboard?`)) return;

    state.classes = state.classes.filter((c) => c.id !== classId);
    if (state.selectedClassId === classId) {
      state.selectedClassId = "";
      savePrefs();
    }
    saveLeaderboard();
    renderClassSelect();
    renderLeaderboard();
  }

  function recordRoundScore(score) {
    const cls = getClassById(state.selectedClassId);
    if (!cls) return null;
    cls.totalPoints += score;
    cls.roundsPlayed += 1;
    cls.bestRound = Math.max(cls.bestRound, score);
    saveLeaderboard();
    renderClassSelect();
    renderLeaderboard();
    return cls;
  }

  function renderClassSelect() {
    els.classSelect.innerHTML = `<option value="">No class selected (just for fun)</option>`;
    state.classes.forEach((cls) => {
      const opt = document.createElement("option");
      opt.value = cls.id;
      opt.textContent = `${cls.name} (${cls.totalPoints} pts)`;
      els.classSelect.appendChild(opt);
    });
    els.classSelect.value = state.selectedClassId || "";
  }

  function renderLeaderboard() {
    els.leaderboardList.innerHTML = "";
    els.resetLeaderboardBtn.hidden = state.classes.length === 0;

    if (state.classes.length === 0) {
      els.leaderboardList.innerHTML = `
        <div class="leaderboard-empty">
          <strong>No classes on the leaderboard yet!</strong><br />
          Add your classes above (like <em>Grade 4A</em> or <em>Period 2</em>), select a class
          before playing, and their Chanukah Hot Seat scores will appear here.
        </div>
      `;
      return;
    }

    const sorted = [...state.classes].sort(
      (a, b) => b.totalPoints - a.totalPoints || b.bestRound - a.bestRound || a.name.localeCompare(b.name)
    );

    const medals = ["🥇", "🥈", "🥉"];

    sorted.forEach((cls, index) => {
      const row = document.createElement("div");
      const isActive = cls.id === state.selectedClassId;
      row.className = `leaderboard-row${index === 0 ? " rank-1" : ""}${isActive ? " is-active-class" : ""}`;

      const rankLabel = medals[index] || `#${index + 1}`;
      const roundsText = `${cls.roundsPlayed} ${cls.roundsPlayed === 1 ? "round" : "rounds"} · Best: ${cls.bestRound}`;

      row.innerHTML = `
        <div class="lb-rank">${rankLabel}</div>
        <div class="lb-info">
          <div class="lb-name">${escapeHtml(cls.name)}</div>
          <div class="lb-sub">${roundsText}</div>
        </div>
        <div class="lb-score">
          <strong>${cls.totalPoints}</strong>
          <span>${cls.totalPoints === 1 ? "word" : "words"}</span>
        </div>
        <button type="button" class="pack-mini-btn delete" data-remove-class="${cls.id}" aria-label="Remove ${escapeHtml(cls.name)}">
          ×
        </button>
      `;

      row.querySelector("[data-remove-class]").addEventListener("click", () => removeClass(cls.id));
      els.leaderboardList.appendChild(row);
    });
  }

  function openLeaderboardModal() {
    renderLeaderboard();
    els.leaderboardModal.hidden = false;
  }

  function resetAllLeaderboardScores() {
    if (state.classes.length === 0) return;
    if (!window.confirm("Reset all class scores back to 0?")) return;
    state.classes.forEach((cls) => {
      cls.totalPoints = 0;
      cls.roundsPlayed = 0;
      cls.bestRound = 0;
    });
    saveLeaderboard();
    renderClassSelect();
    renderLeaderboard();
  }

  /* -------------------- CELEBRATION CONFETTI -------------------- */

  function launchConfetti(count) {
    const symbols = ["✦", "✧", "✡", "✨", "🪙"];
    const colors = ["#ffd970", "#93c5fd", "#ffffff", "#fbbf24", "#60a5fa"];

    for (let i = 0; i < count; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      piece.style.left = `${8 + Math.random() * 84}%`;
      piece.style.color = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDelay = `${Math.random() * 0.25}s`;
      piece.style.fontSize = `${1 + Math.random() * 0.7}rem`;
      els.confettiLayer.appendChild(piece);
      window.setTimeout(() => piece.remove(), 1650);
    }
  }

  /* -------------------- MODALS -------------------- */

  function openCustomModal(editPackId = null) {
    state.editingPackId = editPackId;
    if (editPackId) {
      const pack = getPackById(editPackId);
      if (!pack) return;
      els.customModalTitle.textContent = "Edit Word List";
      els.customPackName.value = pack.title;
      els.customPackWords.value = pack.words.map((w) => w.text).join("\n");
    } else {
      els.customModalTitle.textContent = "Create a Custom Word List";
      els.customPackName.value = "";
      els.customPackWords.value = "";
    }
    els.customModal.hidden = false;
    els.customPackName.focus();
  }

  function closeCustomModal() {
    els.customModal.hidden = true;
    state.editingPackId = null;
  }

  function handleSaveCustomPack(event) {
    event.preventDefault();
    const title = els.customPackName.value.trim();
    const words = parseWordInput(els.customPackWords.value);

    if (!title) {
      els.customPackName.focus();
      return;
    }
    if (words.length < 2) {
      window.alert("Please enter at least 2 words or prompts so your class can play a round.");
      els.customPackWords.focus();
      return;
    }

    if (state.editingPackId) {
      const existingCustom = state.customPacks.find((p) => p.id === state.editingPackId);
      if (existingCustom) {
        existingCustom.title = title;
        existingCustom.words = words;
        state.selectedPackId = existingCustom.id;
        saveCustomPacks();
      } else {
        const builtinOriginal = (window.BUILTIN_PACKS || []).find((p) => p.id === state.editingPackId);
        if (builtinOriginal) {
          const categoryMap = new Map(
            builtinOriginal.words.map((w) => [w.text.toLowerCase(), w.category])
          );
          const mergedWords = words.map((w) => ({
            text: w.text,
            category: categoryMap.get(w.text.toLowerCase()) || builtinOriginal.tag || "Custom"
          }));
          state.editedBuiltins[builtinOriginal.id] = {
            title,
            words: mergedWords
          };
          state.selectedPackId = builtinOriginal.id;
          saveEditedBuiltins();
        }
      }
    } else {
      const newPack = {
        id: `custom-${Date.now()}`,
        title,
        emoji: "📝",
        tag: "Custom",
        description: "Custom classroom list saved on this device.",
        isCustom: true,
        words
      };
      state.customPacks.unshift(newPack);
      state.selectedPackId = newPack.id;
      saveCustomPacks();
    }

    state.deck = [];
    state.deckIndex = 0;
    savePrefs();
    renderPackList();
    closeCustomModal();
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function escapeHtml(text) {
    return String(text)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  /* -------------------- EVENT LISTENERS -------------------- */

  function bindEvents() {
    els.timerPresets.addEventListener("click", (event) => {
      const chip = event.target.closest(".chip");
      if (!chip) return;
      state.roundSeconds = Number(chip.dataset.seconds);
      savePrefs();
      syncTimerControls();
    });

    els.customSecondsInput.addEventListener("input", () => {
      const val = Number(els.customSecondsInput.value);
      if (Number.isFinite(val) && val >= 10 && val <= 600) {
        state.roundSeconds = Math.round(val);
        savePrefs();
        syncTimerControls();
      }
    });

    els.shuffleToggle.addEventListener("change", () => {
      state.shuffle = els.shuffleToggle.checked;
      savePrefs();
    });

    els.showCategoryToggle.addEventListener("change", () => {
      state.showCategory = els.showCategoryToggle.checked;
      savePrefs();
    });

    els.startGameBtn.addEventListener("click", () => startRound(false));
    els.revealStartBtn.addEventListener("click", () => startRound(false));
    els.backToSetupFromReadyBtn.addEventListener("click", () => showView("setup"));

    els.gotItBtn.addEventListener("click", handleGotIt);
    els.skipBtn.addEventListener("click", handleSkip);
    els.pauseBtn.addEventListener("click", togglePause);
    els.addTimeBtn.addEventListener("click", () => addExtraTime(15));
    els.hideWordBtn.addEventListener("click", toggleHideWordMidTurn);
    els.unhideWordBtn.addEventListener("click", revealWordAndStartTurn);
    els.endRoundBtn.addEventListener("click", () => endRound());

    els.nextPlayerBtn.addEventListener("click", () => startRound(true));
    els.viewLeaderboardFromSummaryBtn.addEventListener("click", openLeaderboardModal);
    els.backToSetupBtn.addEventListener("click", () => showView("setup"));

    els.classSelect.addEventListener("change", () => {
      state.selectedClassId = els.classSelect.value;
      savePrefs();
    });

    els.addClassBtn.addEventListener("click", () => {
      openLeaderboardModal();
      els.quickClassNameInput.focus();
    });

    els.leaderboardBtn.addEventListener("click", openLeaderboardModal);
    els.closeLeaderboardModalBtn.addEventListener("click", () => {
      els.leaderboardModal.hidden = true;
    });
    els.doneLeaderboardBtn.addEventListener("click", () => {
      els.leaderboardModal.hidden = true;
    });
    els.quickAddClassForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (addClass(els.quickClassNameInput.value)) {
        els.quickClassNameInput.value = "";
      }
    });
    els.resetLeaderboardBtn.addEventListener("click", resetAllLeaderboardScores);

    els.openCustomModalBtn.addEventListener("click", () => openCustomModal(null));
    els.editSelectedPackBtn.addEventListener("click", () => openCustomModal(state.selectedPackId));
    els.resetPackBtn.addEventListener("click", resetSelectedBuiltinPack);
    els.closeCustomModalBtn.addEventListener("click", closeCustomModal);
    els.cancelCustomModalBtn.addEventListener("click", closeCustomModal);
    els.customPackForm.addEventListener("submit", handleSaveCustomPack);

    els.howToPlayBtn.addEventListener("click", () => {
      els.howToModal.hidden = false;
    });
    els.closeHowToModalBtn.addEventListener("click", () => {
      els.howToModal.hidden = true;
    });
    els.gotItHowToBtn.addEventListener("click", () => {
      els.howToModal.hidden = true;
    });

    [els.customModal, els.howToModal, els.leaderboardModal].forEach((modal) => {
      modal.addEventListener("click", (event) => {
        if (event.target === modal) modal.hidden = true;
      });
    });

    els.fullscreenBtn.addEventListener("click", toggleFullscreen);

    document.addEventListener("fullscreenchange", () => {
      els.fullscreenBtn.textContent = document.fullscreenElement ? "Exit Full Screen" : "Full Screen";
    });

    // Teacher keyboard shortcuts during gameplay
    document.addEventListener("keydown", (event) => {
      if (!els.customModal.hidden || !els.howToModal.hidden || !els.leaderboardModal.hidden) {
        if (event.key === "Escape") {
          els.customModal.hidden = true;
          els.howToModal.hidden = true;
          els.leaderboardModal.hidden = true;
        }
        return;
      }

      if (state.activeView !== "play") return;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;

      if (state.turnState === "waiting") {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          revealWordAndStartTurn();
        }
        return;
      }

      if (event.key === "Enter" || event.key === "ArrowRight") {
        event.preventDefault();
        handleGotIt();
      } else if (event.key === "s" || event.key === "S") {
        event.preventDefault();
        handleSkip();
      } else if (event.key === " ") {
        event.preventDefault();
        togglePause();
      } else if (event.key === "h" || event.key === "H") {
        event.preventDefault();
        toggleHideWordMidTurn();
      }
    });
  }

  /* -------------------- INIT -------------------- */

  function init() {
    loadPrefs();
    buildMenorahSvg();
    syncTimerControls();
    renderClassSelect();
    renderLeaderboard();
    renderPackList();
    bindEvents();
  }

  init();
})();
