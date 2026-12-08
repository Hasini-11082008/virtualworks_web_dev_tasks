(() => {
  "use strict";

  const DEFAULT_PROFILE = {
    name: "Alex Rivera",
    bio: "Frontend engineering intern building responsive web applications with semantic HTML, CSS3, and modular JavaScript.",
    avatarUrl: "",
  };

  const form = document.getElementById("profile-form");
  const nameInput = document.getElementById("name-input");
  const bioInput = document.getElementById("bio-input");
  const avatarInput = document.getElementById("avatar-input");
  const bioCount = document.getElementById("bio-count");
  const resetBtn = document.getElementById("reset-btn");

  const nameError = document.getElementById("name-error");
  const bioError = document.getElementById("bio-error");
  const avatarError = document.getElementById("avatar-error");

  const previewAvatar = document.getElementById("preview-avatar");
  const previewName = document.getElementById("preview-name");
  const previewBio = document.getElementById("preview-bio");
  const avatarBadge = document.getElementById("avatar-badge");
  const previewNotice = document.getElementById("preview-notice");

  let activeRequestToken = 0;

  /**
   * Build a self-contained SVG data URI avatar with user initials so the card
   * never depends on external network assets to render a crisp fallback image.
   * @param {string} name
   * @returns {string}
   */
  function createFallbackAvatarDataUri(name) {
    const words = name.trim().split(/\s+/).filter(Boolean);
    const initials =
      words.length >= 2
        ? `${words[0][0]}${words[1][0]}`.toUpperCase()
        : (words[0]?.slice(0, 2) || "VW").toUpperCase();

    const safeInitials = initials.replace(/[^A-Z0-9]/g, "") || "VW";

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="Default avatar">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#4f46e5"/>
            <stop offset="100%" stop-color="#0ea5e9"/>
          </linearGradient>
        </defs>
        <rect width="120" height="120" rx="60" fill="url(#g)"/>
        <circle cx="60" cy="46" r="18" fill="rgba(255,255,255,0.22)"/>
        <path d="M26 102c5-18 19-28 34-28s29 10 34 28" fill="rgba(255,255,255,0.22)"/>
        <text x="60" y="68" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-size="34" font-weight="700">${safeInitials}</text>
      </svg>
    `.trim();

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function setFieldError(input, errorEl, message) {
    if (message) {
      errorEl.textContent = message;
      errorEl.hidden = false;
      input.setAttribute("aria-invalid", "true");
      return false;
    }
    errorEl.textContent = "";
    errorEl.hidden = true;
    input.removeAttribute("aria-invalid");
    return true;
  }

  function validateName(value) {
    const trimmed = value.trim();
    if (!trimmed) {
      return "Full Name is required.";
    }
    if (trimmed.length < 2) {
      return "Full Name must be at least 2 characters.";
    }
    if (trimmed.length > 60) {
      return "Full Name must be 60 characters or fewer.";
    }
    return "";
  }

  function validateBio(value) {
    const trimmed = value.trim();
    if (!trimmed) {
      return "Bio is required.";
    }
    if (trimmed.length < 5) {
      return "Bio must be at least 5 characters.";
    }
    if (trimmed.length > 240) {
      return "Bio must be 240 characters or fewer.";
    }
    return "";
  }

  function validateImageUrl(value) {
    const trimmed = value.trim();
    if (!trimmed) {
      return "";
    }

    if (trimmed.startsWith("data:image/")) {
      return "";
    }

    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        return "Image URL must use http://, https://, or a valid data:image/ URI.";
      }
      return "";
    } catch {
      return "Please enter a valid URL (for example, https://example.com/photo.jpg).";
    }
  }

  function setBadge(text, modifierClass) {
    avatarBadge.textContent = text;
    avatarBadge.className = "status-pill";
    if (modifierClass) {
      avatarBadge.classList.add(modifierClass);
    }
  }

  function setNotice(message, tone) {
    if (!message) {
      previewNotice.hidden = true;
      previewNotice.textContent = "";
      previewNotice.className = "preview-notice";
      return;
    }
    previewNotice.textContent = message;
    previewNotice.className = "preview-notice";
    if (tone) {
      previewNotice.classList.add(tone);
    }
    previewNotice.hidden = false;
  }

  function applyFallbackAvatar(name, reasonNotice, isErrorFallback = false) {
    previewAvatar.dataset.isFallback = "true";
    previewAvatar.src = createFallbackAvatarDataUri(name);
    previewAvatar.alt = `${name} fallback avatar`;
    if (isErrorFallback) {
      setBadge("Fallback (Load Failed)", "is-fallback-error");
      setNotice(reasonNotice, "is-warning");
    } else {
      setBadge("Fallback Avatar", "");
      setNotice(reasonNotice, "");
    }
  }

  function renderProfileCard(profile) {
    const cleanName = profile.name.trim() || DEFAULT_PROFILE.name;
    const cleanBio = profile.bio.trim() || DEFAULT_PROFILE.bio;
    const cleanUrl = profile.avatarUrl.trim();

    previewName.textContent = cleanName;
    previewBio.textContent = cleanBio;

    const currentToken = ++activeRequestToken;

    if (!cleanUrl) {
      applyFallbackAvatar(cleanName, "No image URL provided — using local SVG fallback avatar.", false);
      return;
    }

    previewAvatar.dataset.isFallback = "false";
    previewAvatar.alt = `${cleanName} profile avatar`;
    setBadge("Loading Image...", "");
    setNotice("Loading custom avatar image...", "");

    previewAvatar.onload = () => {
      if (currentToken !== activeRequestToken) return;
      if (previewAvatar.dataset.isFallback === "true") return;
      setBadge("Custom Image", "is-custom");
      setNotice("Profile card updated with custom image.", "is-success");
    };

    previewAvatar.onerror = () => {
      if (currentToken !== activeRequestToken) return;
      if (previewAvatar.dataset.isFallback === "true") return;
      applyFallbackAvatar(
        cleanName,
        "The provided image URL could not be loaded. Switched automatically to the local SVG fallback avatar.",
        true
      );
    };

    previewAvatar.src = cleanUrl;
  }

  function updateBioCounter() {
    bioCount.textContent = `${bioInput.value.length} / 240`;
  }

  function handleSubmit(event) {
    event.preventDefault();

    const nameMsg = validateName(nameInput.value);
    const bioMsg = validateBio(bioInput.value);
    const avatarMsg = validateImageUrl(avatarInput.value);

    const nameValid = setFieldError(nameInput, nameError, nameMsg);
    const bioValid = setFieldError(bioInput, bioError, bioMsg);
    const avatarValid = setFieldError(avatarInput, avatarError, avatarMsg);

    if (!nameValid) {
      nameInput.focus();
      return;
    }
    if (!bioValid) {
      bioInput.focus();
      return;
    }
    if (!avatarValid) {
      avatarInput.focus();
      return;
    }

    renderProfileCard({
      name: nameInput.value,
      bio: bioInput.value,
      avatarUrl: avatarInput.value,
    });
  }

  function handleReset() {
    form.reset();
    updateBioCounter();
    setFieldError(nameInput, nameError, "");
    setFieldError(bioInput, bioError, "");
    setFieldError(avatarInput, avatarError, "");
    renderProfileCard(DEFAULT_PROFILE);
    nameInput.focus();
  }

  nameInput.addEventListener("input", () => {
    if (nameInput.getAttribute("aria-invalid") === "true") {
      setFieldError(nameInput, nameError, validateName(nameInput.value));
    }
  });

  bioInput.addEventListener("input", () => {
    updateBioCounter();
    if (bioInput.getAttribute("aria-invalid") === "true") {
      setFieldError(bioInput, bioError, validateBio(bioInput.value));
    }
  });

  avatarInput.addEventListener("input", () => {
    if (avatarInput.getAttribute("aria-invalid") === "true") {
      setFieldError(avatarInput, avatarError, validateImageUrl(avatarInput.value));
    }
  });

  form.addEventListener("submit", handleSubmit);
  resetBtn.addEventListener("click", handleReset);

  updateBioCounter();
  renderProfileCard(DEFAULT_PROFILE);
})();
