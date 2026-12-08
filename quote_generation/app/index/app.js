(() => {
  "use strict";

  const API_URL = "https://dummyjson.com/quotes/random";
  const STORAGE_KEY = "virtualworks_quote_history_v1";
  const REQUEST_TIMEOUT_MS = 6000;
  const MAX_HISTORY = 50;

  const FALLBACK_QUOTES = [
    {
      quote: "Simplicity is prerequisite for reliability.",
      author: "Edsger W. Dijkstra",
    },
    {
      quote: "Programs must be written for people to read, and only incidentally for machines to execute.",
      author: "Harold Abelson",
    },
    {
      quote: "Make it work, make it right, make it fast.",
      author: "Kent Beck",
    },
    {
      quote: "Details matter, it's worth waiting to get it right.",
      author: "Steve Jobs",
    },
    {
      quote: "The best way to predict the future is to invent it.",
      author: "Alan Kay",
    },
  ];

  const fetchQuoteBtn = document.getElementById("fetch-quote-btn");
  const copyQuoteBtn = document.getElementById("copy-quote-btn");
  const clearHistoryBtn = document.getElementById("clear-history-btn");
  const loadingIndicator = document.getElementById("loading-indicator");
  const quoteDisplay = document.getElementById("quote-display");
  const quoteText = document.getElementById("quote-text");
  const quoteAuthor = document.getElementById("quote-author");
  const quoteSourceBadge = document.getElementById("quote-source-badge");
  const apiAlert = document.getElementById("api-alert");
  const historyCount = document.getElementById("history-count");
  const historyEmpty = document.getElementById("history-empty");
  const historyList = document.getElementById("history-list");

  let history = loadHistory();
  let currentQuote = null;
  let isFetching = false;
  let fallbackIndex = 0;

  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.quote === "string" &&
          item.quote.trim().length > 0 &&
          typeof item.author === "string" &&
          typeof item.fetchedAt === "string"
      );
    } catch {
      return [];
    }
  }

  function saveHistory() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  function createEntryId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return `q_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function formatTime(isoString) {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "Just now";
    return date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  }

  function setLoading(loading) {
    isFetching = loading;
    fetchQuoteBtn.disabled = loading;
    fetchQuoteBtn.textContent = loading ? "Loading..." : "Fetch New Quote";
    loadingIndicator.hidden = !loading;
    quoteDisplay.hidden = loading;
    quoteDisplay.setAttribute("aria-busy", String(loading));
  }

  function showAlert(message) {
    if (!message) {
      apiAlert.hidden = true;
      apiAlert.textContent = "";
      return;
    }
    apiAlert.textContent = message;
    apiAlert.hidden = false;
  }

  function renderFeaturedQuote(entry) {
    currentQuote = entry;
    quoteText.textContent = `\u201C${entry.quote}\u201D`;
    quoteAuthor.textContent = `\u2014 ${entry.author}`;
    copyQuoteBtn.disabled = false;

    if (entry.source === "api") {
      quoteSourceBadge.textContent = "Live API";
      quoteSourceBadge.className = "source-badge is-api";
    } else {
      quoteSourceBadge.textContent = "Offline Fallback";
      quoteSourceBadge.className = "source-badge is-fallback";
    }
  }

  async function copyText(text, triggerBtn) {
    const originalLabel = triggerBtn.textContent;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error("Clipboard API unavailable");
      }
      triggerBtn.textContent = "Copied!";
    } catch {
      triggerBtn.textContent = "Copy unsupported";
    }
    setTimeout(() => {
      triggerBtn.textContent = originalLabel;
    }, 1500);
  }

  function renderHistory() {
    historyCount.textContent = String(history.length);
    historyEmpty.hidden = history.length > 0;
    clearHistoryBtn.hidden = history.length === 0;
    historyList.innerHTML = "";

    const fragment = document.createDocumentFragment();

    for (const item of history) {
      const li = document.createElement("li");
      li.className = "history-item";

      const textP = document.createElement("p");
      textP.className = "history-quote";
      textP.textContent = `\u201C${item.quote}\u201D`;

      const meta = document.createElement("div");
      meta.className = "history-meta";

      const metaLeft = document.createElement("div");
      metaLeft.className = "history-meta-left";

      const authorSpan = document.createElement("strong");
      authorSpan.textContent = item.author;

      const sourceSpan = document.createElement("span");
      sourceSpan.className =
        item.source === "api" ? "mini-badge" : "mini-badge is-fallback";
      sourceSpan.textContent = item.source === "api" ? "Live API" : "Fallback";

      const timeSpan = document.createElement("time");
      timeSpan.dateTime = item.fetchedAt;
      timeSpan.textContent = formatTime(item.fetchedAt);

      metaLeft.append(authorSpan, sourceSpan, timeSpan);

      const copyItemBtn = document.createElement("button");
      copyItemBtn.type = "button";
      copyItemBtn.className = "history-copy-btn";
      copyItemBtn.textContent = "Copy";
      copyItemBtn.setAttribute("aria-label", `Copy quote by ${item.author}`);
      copyItemBtn.addEventListener("click", () =>
        copyText(`"${item.quote}" — ${item.author}`, copyItemBtn)
      );

      meta.append(metaLeft, copyItemBtn);
      li.append(textP, meta);
      fragment.appendChild(li);
    }

    historyList.appendChild(fragment);
  }

  function addToHistory(entry) {
    history.unshift(entry);
    if (history.length > MAX_HISTORY) {
      history = history.slice(0, MAX_HISTORY);
    }
    saveHistory();
    renderHistory();
  }

  function getNextFallbackQuote() {
    const lastText = currentQuote?.quote;
    let candidate = FALLBACK_QUOTES[fallbackIndex % FALLBACK_QUOTES.length];
    if (candidate.quote === lastText && FALLBACK_QUOTES.length > 1) {
      fallbackIndex += 1;
      candidate = FALLBACK_QUOTES[fallbackIndex % FALLBACK_QUOTES.length];
    }
    fallbackIndex += 1;
    return {
      id: createEntryId(),
      quote: candidate.quote,
      author: candidate.author,
      source: "fallback",
      fetchedAt: new Date().toISOString(),
    };
  }

  async function fetchRandomQuote() {
    if (isFetching) return;

    setLoading(true);
    showAlert("");

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(API_URL, {
        method: "GET",
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Quote API responded with status ${response.status}`);
      }

      const data = await response.json();
      if (!data || typeof data.quote !== "string" || !data.quote.trim()) {
        throw new Error("Received an unexpected payload from the quote API");
      }

      const entry = {
        id: createEntryId(),
        quote: data.quote.trim(),
        author: typeof data.author === "string" && data.author.trim() ? data.author.trim() : "Unknown",
        source: "api",
        fetchedAt: new Date().toISOString(),
      };

      renderFeaturedQuote(entry);
      addToHistory(entry);
    } catch (error) {
      const reason =
        error && error.name === "AbortError"
          ? "Request timed out"
          : error?.message || "Network error";

      const fallbackEntry = getNextFallbackQuote();
      renderFeaturedQuote(fallbackEntry);
      addToHistory(fallbackEntry);
      showAlert(
        `Live quote API unavailable (${reason}). Showing a local fallback quote instead.`
      );
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  }

  fetchQuoteBtn.addEventListener("click", fetchRandomQuote);

  copyQuoteBtn.addEventListener("click", () => {
    if (!currentQuote) return;
    copyText(`"${currentQuote.quote}" — ${currentQuote.author}`, copyQuoteBtn);
  });

  clearHistoryBtn.addEventListener("click", () => {
    history = [];
    saveHistory();
    renderHistory();
  });

  renderHistory();
  if (history.length > 0) {
    renderFeaturedQuote(history[0]);
  } else {
    fetchRandomQuote();
  }
})();
