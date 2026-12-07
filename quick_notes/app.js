(() => {
  "use strict";

  const STORAGE_KEY = "virtualworks_quick_notes_v1";
  const MAX_LENGTH = 1000;

  const form = document.getElementById("note-form");
  const noteInput = document.getElementById("note-input");
  const charCount = document.getElementById("char-count");
  const errorEl = document.getElementById("note-error");
  const clearInputBtn = document.getElementById("clear-input-btn");
  const clearAllBtn = document.getElementById("clear-all-btn");
  const notesList = document.getElementById("notes-list");
  const notesCount = document.getElementById("notes-count");
  const emptyState = document.getElementById("empty-state");
  const statusBanner = document.getElementById("status-banner");

  let notes = loadNotes();
  let bannerTimer = null;

  /**
   * Read and validate persisted notes from localStorage.
   * @returns {Array<{id: string, text: string, createdAt: string}>}
   */
  function loadNotes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.text === "string" &&
          item.text.trim().length > 0 &&
          typeof item.createdAt === "string"
      );
    } catch {
      return [];
    }
  }

  function persistNotes() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
      return true;
    } catch {
      showError("Could not save notes to browser storage.");
      return false;
    }
  }

  function createNoteId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return `note_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function formatTimestamp(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "Just now";
    return date.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
    noteInput.setAttribute("aria-invalid", "true");
  }

  function clearError() {
    errorEl.textContent = "";
    errorEl.hidden = true;
    noteInput.removeAttribute("aria-invalid");
  }

  function showStatus(message) {
    statusBanner.textContent = message;
    statusBanner.hidden = false;
    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => {
      statusBanner.hidden = true;
    }, 2600);
  }

  function updateCharCount() {
    const length = noteInput.value.length;
    charCount.textContent = `${length} / ${MAX_LENGTH}`;
  }

  function renderNotes() {
    notesCount.textContent = String(notes.length);
    emptyState.hidden = notes.length > 0;
    clearAllBtn.hidden = notes.length === 0;
    notesList.innerHTML = "";

    const fragment = document.createDocumentFragment();

    for (const note of notes) {
      const li = document.createElement("li");
      li.className = "note-item";
      li.dataset.id = note.id;

      const textEl = document.createElement("p");
      textEl.className = "note-text";
      textEl.textContent = note.text;

      const footer = document.createElement("div");
      footer.className = "note-footer";

      const timeEl = document.createElement("time");
      timeEl.dateTime = note.createdAt;
      timeEl.textContent = `Saved ${formatTimestamp(note.createdAt)}`;

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "delete-btn";
      deleteBtn.textContent = "Delete";
      deleteBtn.setAttribute("aria-label", `Delete note saved ${formatTimestamp(note.createdAt)}`);
      deleteBtn.addEventListener("click", () => handleDeleteNote(note.id));

      footer.append(timeEl, deleteBtn);
      li.append(textEl, footer);
      fragment.appendChild(li);
    }

    notesList.appendChild(fragment);
  }

  function handleSaveNote(event) {
    event.preventDefault();
    const rawValue = noteInput.value;
    const trimmed = rawValue.trim();

    if (!trimmed) {
      showError("Please enter some text before saving. Empty or whitespace-only notes are not allowed.");
      noteInput.focus();
      return;
    }

    if (trimmed.length > MAX_LENGTH) {
      showError(`Note must be ${MAX_LENGTH} characters or fewer.`);
      noteInput.focus();
      return;
    }

    clearError();

    const newNote = {
      id: createNoteId(),
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    notes.unshift(newNote);
    if (persistNotes()) {
      noteInput.value = "";
      updateCharCount();
      renderNotes();
      showStatus("Note saved.");
      noteInput.focus();
    } else {
      notes.shift();
    }
  }

  function handleDeleteNote(id) {
    const previousLength = notes.length;
    notes = notes.filter((note) => note.id !== id);
    if (notes.length !== previousLength) {
      persistNotes();
      renderNotes();
      showStatus("Note deleted.");
    }
  }

  function handleClearAll() {
    if (notes.length === 0) return;
    notes = [];
    persistNotes();
    renderNotes();
    showStatus("All notes deleted.");
  }

  noteInput.addEventListener("input", () => {
    updateCharCount();
    if (noteInput.value.trim().length > 0) {
      clearError();
    }
  });

  clearInputBtn.addEventListener("click", () => {
    noteInput.value = "";
    updateCharCount();
    clearError();
    noteInput.focus();
  });

  clearAllBtn.addEventListener("click", handleClearAll);
  form.addEventListener("submit", handleSaveNote);

  updateCharCount();
  renderNotes();
})();
