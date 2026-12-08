(() => {
  "use strict";

  const STORAGE_KEY = "virtualworks_coffee_ratings_v1";
  const MIN_RATING = 1;
  const MAX_RATING = 5;
  const COOLDOWN_MS = 700;

  const COFFEE_CATALOG = [
    {
      id: "espresso",
      name: "Single-Origin Espresso",
      roast: "Dark Roast",
      notes: "Rich dark chocolate, toasted hazelnut, and velvety crema.",
      accent: "#7c2d12",
      initialScore: 14,
      initialVotes: 3,
    },
    {
      id: "flat-white",
      name: "Velvet Flat White",
      roast: "Medium Roast",
      notes: "Silky microfoam balanced with caramel sweetness.",
      accent: "#9a3412",
      initialScore: 18,
      initialVotes: 4,
    },
    {
      id: "pour-over",
      name: "Ethiopia Yirgacheffe Pour Over",
      roast: "Light Roast",
      notes: "Bright jasmine aroma, bergamot, and juicy peach finish.",
      accent: "#b45309",
      initialScore: 9,
      initialVotes: 2,
    },
    {
      id: "cold-brew",
      name: "18-Hour Kyoto Cold Brew",
      roast: "Medium-Dark",
      notes: "Smooth cacao nibs, low acidity, crisp refreshing body.",
      accent: "#451a03",
      initialScore: 13,
      initialVotes: 3,
    },
  ];

  const coffeeGrid = document.getElementById("coffee-grid");
  const summaryItems = document.getElementById("summary-items");
  const summaryVotes = document.getElementById("summary-votes");
  const summaryTop = document.getElementById("summary-top");
  const feedbackBanner = document.getElementById("feedback-banner");
  const resetRatingsBtn = document.getElementById("reset-ratings-btn");

  const cooldownLocks = new Map();
  let bannerTimer = null;
  let state = loadState();

  function createDefaultState() {
    const initial = {};
    for (const item of COFFEE_CATALOG) {
      initial[item.id] = {
        totalScore: item.initialScore,
        voteCount: item.initialVotes,
        lastUserRating: null,
      };
    }
    return initial;
  }

  /**
   * Sanitize loaded rating totals so negative or out-of-range persisted values
   * cannot corrupt averages or vote counts.
   */
  function loadState() {
    const defaults = createDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return defaults;

      const sanitized = {};
      for (const item of COFFEE_CATALOG) {
        const entry = parsed[item.id];
        if (
          entry &&
          Number.isInteger(entry.voteCount) &&
          entry.voteCount >= 0 &&
          Number.isInteger(entry.totalScore) &&
          entry.totalScore >= entry.voteCount * MIN_RATING &&
          entry.totalScore <= entry.voteCount * MAX_RATING
        ) {
          const last =
            entry.lastUserRating === null || isValidRating(entry.lastUserRating)
              ? entry.lastUserRating
              : null;
          sanitized[item.id] = {
            totalScore: entry.totalScore,
            voteCount: entry.voteCount,
            lastUserRating: last,
          };
        } else {
          sanitized[item.id] = defaults[item.id];
        }
      }
      return sanitized;
    } catch {
      return defaults;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully in memory
    }
  }

  function isValidRating(value) {
    return Number.isInteger(value) && value >= MIN_RATING && value <= MAX_RATING;
  }

  function showBanner(message, isError = false) {
    feedbackBanner.textContent = message;
    feedbackBanner.className = isError ? "feedback-banner is-error" : "feedback-banner";
    feedbackBanner.hidden = false;

    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => {
      feedbackBanner.hidden = true;
    }, 2800);
  }

  function createCoffeeIconSvg(accent) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 48 48");
    svg.setAttribute("width", "32");
    svg.setAttribute("height", "32");
    svg.setAttribute("aria-hidden", "true");

    const steam1 = document.createElementNS(svgNS, "path");
    steam1.setAttribute("d", "M18 13c0-2.5 2-3.5 2-6");
    steam1.setAttribute("stroke", accent);
    steam1.setAttribute("stroke-width", "2.4");
    steam1.setAttribute("stroke-linecap", "round");
    steam1.setAttribute("fill", "none");

    const steam2 = document.createElementNS(svgNS, "path");
    steam2.setAttribute("d", "M26 13c0-2.5 2-3.5 2-6");
    steam2.setAttribute("stroke", accent);
    steam2.setAttribute("stroke-width", "2.4");
    steam2.setAttribute("stroke-linecap", "round");
    steam2.setAttribute("fill", "none");

    const cup = document.createElementNS(svgNS, "path");
    cup.setAttribute("d", "M11 19h21v10a10.5 10.5 0 0 1-21 0V19Z");
    cup.setAttribute("fill", accent);

    const handle = document.createElementNS(svgNS, "path");
    handle.setAttribute("d", "M32 21h3a4 4 0 0 1 0 8h-3");
    handle.setAttribute("stroke", accent);
    handle.setAttribute("stroke-width", "2.8");
    handle.setAttribute("fill", "none");
    handle.setAttribute("stroke-linecap", "round");

    const saucer = document.createElementNS(svgNS, "rect");
    saucer.setAttribute("x", "9");
    saucer.setAttribute("y", "40");
    saucer.setAttribute("width", "26");
    saucer.setAttribute("height", "3");
    saucer.setAttribute("rx", "1.5");
    saucer.setAttribute("fill", accent);

    svg.append(steam1, steam2, cup, handle, saucer);
    return svg;
  }

  function getAverage(entry) {
    if (!entry || entry.voteCount <= 0) return 0;
    return entry.totalScore / entry.voteCount;
  }

  function updateSummary() {
    summaryItems.textContent = String(COFFEE_CATALOG.length);

    let totalVotes = 0;
    let topItem = null;
    let topAverage = -1;

    for (const item of COFFEE_CATALOG) {
      const entry = state[item.id];
      totalVotes += entry.voteCount;
      const avg = getAverage(entry);
      if (entry.voteCount > 0 && avg > topAverage) {
        topAverage = avg;
        topItem = item;
      }
    }

    summaryVotes.textContent = String(totalVotes);
    summaryTop.textContent = topItem ? `${topItem.name} (${topAverage.toFixed(1)})` : "No votes yet";
  }

  function handleRate(coffeeId, rawRating) {
    const coffee = COFFEE_CATALOG.find((item) => item.id === coffeeId);
    if (!coffee) {
      showBanner("Invalid coffee item selected.", true);
      return;
    }

    const numericRating = Number(rawRating);
    if (!isValidRating(numericRating)) {
      showBanner(`Rating must be a whole number between ${MIN_RATING} and ${MAX_RATING}.`, true);
      return;
    }

    const now = Date.now();
    const lockedUntil = cooldownLocks.get(coffeeId) || 0;
    if (now < lockedUntil) {
      showBanner(`Please wait a moment before rating ${coffee.name} again.`, true);
      return;
    }

    cooldownLocks.set(coffeeId, now + COOLDOWN_MS);

    const entry = state[coffeeId];
    entry.totalScore += numericRating;
    entry.voteCount += 1;
    entry.lastUserRating = numericRating;

    saveState();
    renderCoffeeList(coffeeId);
    updateSummary();
    showBanner(`Rated ${coffee.name} ${numericRating} out of 5 stars.`);

    setTimeout(() => {
      if ((cooldownLocks.get(coffeeId) || 0) <= Date.now()) {
        cooldownLocks.delete(coffeeId);
        renderCoffeeList();
      }
    }, COOLDOWN_MS + 20);
  }

  function renderCoffeeList(recentlyRatedId = null) {
    coffeeGrid.innerHTML = "";
    const fragment = document.createDocumentFragment();
    const now = Date.now();

    for (const item of COFFEE_CATALOG) {
      const entry = state[item.id];
      const avg = getAverage(entry);
      const isLocked = (cooldownLocks.get(item.id) || 0) > now;

      const card = document.createElement("article");
      card.className = "coffee-card";
      card.dataset.coffeeId = item.id;

      const top = document.createElement("div");
      top.className = "coffee-top";

      const iconWrap = document.createElement("div");
      iconWrap.className = "coffee-icon";
      iconWrap.appendChild(createCoffeeIconSvg(item.accent));

      const meta = document.createElement("div");
      meta.className = "coffee-meta";

      const roast = document.createElement("span");
      roast.className = "coffee-roast";
      roast.textContent = item.roast;

      const title = document.createElement("h3");
      title.className = "coffee-name";
      title.textContent = item.name;

      meta.append(roast, title);
      top.append(iconWrap, meta);

      const notes = document.createElement("p");
      notes.className = "coffee-notes";
      notes.textContent = item.notes;

      const stats = document.createElement("div");
      stats.className = "rating-stats";

      const avgWrap = document.createElement("div");
      avgWrap.className = "avg-score";

      const avgNum = document.createElement("span");
      avgNum.className = "avg-number";
      avgNum.textContent = entry.voteCount > 0 ? avg.toFixed(1) : "0.0";

      const starGlyph = document.createElement("span");
      starGlyph.className = "avg-star";
      starGlyph.setAttribute("aria-hidden", "true");
      starGlyph.textContent = "\u2605";

      avgWrap.append(avgNum, starGlyph);

      const votes = document.createElement("span");
      votes.className = "vote-count";
      votes.textContent = `${entry.voteCount} ${entry.voteCount === 1 ? "vote" : "votes"}`;

      stats.append(avgWrap, votes);

      const controls = document.createElement("div");
      controls.className = "rate-controls";

      const rateLabel = document.createElement("span");
      rateLabel.className = "rate-label";
      rateLabel.textContent = "Cast your rating:";

      const btnGroup = document.createElement("div");
      btnGroup.className = "star-buttons";
      btnGroup.setAttribute("role", "group");
      btnGroup.setAttribute("aria-label", `Rate ${item.name}`);

      for (let star = MIN_RATING; star <= MAX_RATING; star += 1) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "star-btn";
        if (entry.lastUserRating === star) {
          btn.classList.add("is-selected");
        }
        btn.disabled = isLocked;
        btn.setAttribute("aria-label", `Rate ${item.name} ${star} out of 5 stars`);
        btn.textContent = `${star}\u2605`;
        btn.addEventListener("click", () => handleRate(item.id, star));
        btnGroup.appendChild(btn);
      }

      const cardStatus = document.createElement("p");
      cardStatus.className = "card-status";
      if (recentlyRatedId === item.id) {
        cardStatus.textContent = `Recorded ${entry.lastUserRating}\u2605 rating!`;
      } else if (entry.lastUserRating !== null) {
        cardStatus.textContent = `Your last rating: ${entry.lastUserRating}\u2605`;
      }

      controls.append(rateLabel, btnGroup, cardStatus);
      card.append(top, notes, stats, controls);
      fragment.appendChild(card);
    }

    coffeeGrid.appendChild(fragment);
  }

  function handleResetRatings() {
    cooldownLocks.clear();
    state = createDefaultState();
    saveState();
    renderCoffeeList();
    updateSummary();
    showBanner("All coffee ratings have been reset to defaults.");
  }

  resetRatingsBtn.addEventListener("click", handleResetRatings);

  renderCoffeeList();
  updateSummary();
})();
