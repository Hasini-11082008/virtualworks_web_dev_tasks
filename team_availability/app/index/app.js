(() => {
  "use strict";

  const STORAGE_KEY = "virtualworks_team_availability_v1";
  const STATUS_META = {
    available: { label: "Available", className: "is-available" },
    busy: { label: "Busy", className: "is-busy" },
    away: { label: "Away", className: "is-away" },
  };
  const VALID_STATUSES = Object.keys(STATUS_META);

  const DEFAULT_TEAM = [
    {
      id: "m1",
      name: "Maya Lin",
      role: "Frontend Lead",
      department: "Engineering",
      color: "#2563eb",
      status: "available",
    },
    {
      id: "m2",
      name: "Daniel Okafor",
      role: "UI/UX Designer",
      department: "Design",
      color: "#7c3aed",
      status: "busy",
    },
    {
      id: "m3",
      name: "Sofia Alvarez",
      role: "Backend Engineer",
      department: "Engineering",
      color: "#0f766e",
      status: "available",
    },
    {
      id: "m4",
      name: "Liam Chen",
      role: "QA Specialist",
      department: "Quality",
      color: "#b45309",
      status: "away",
    },
    {
      id: "m5",
      name: "Priya Nair",
      role: "Product Manager",
      department: "Product",
      color: "#be185d",
      status: "available",
    },
    {
      id: "m6",
      name: "Noah Becker",
      role: "DevOps Engineer",
      department: "Platform",
      color: "#0369a1",
      status: "busy",
    },
  ];

  const countTotal = document.getElementById("count-total");
  const countAvailable = document.getElementById("count-available");
  const countBusy = document.getElementById("count-busy");
  const countAway = document.getElementById("count-away");
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const searchInput = document.getElementById("team-search");
  const teamList = document.getElementById("team-list");
  const emptyFilterState = document.getElementById("empty-filter-state");
  const resetTeamBtn = document.getElementById("reset-team-btn");
  const liveAnnouncement = document.getElementById("live-announcement");

  let activeFilter = "all";
  let searchQuery = "";
  let members = loadTeamState();

  function loadTeamState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_TEAM.map((m) => ({ ...m }));
      const savedMap = JSON.parse(raw);
      if (!savedMap || typeof savedMap !== "object") {
        return DEFAULT_TEAM.map((m) => ({ ...m }));
      }
      return DEFAULT_TEAM.map((member) => {
        const savedStatus = savedMap[member.id];
        return {
          ...member,
          status: VALID_STATUSES.includes(savedStatus) ? savedStatus : member.status,
        };
      });
    } catch {
      return DEFAULT_TEAM.map((m) => ({ ...m }));
    }
  }

  function saveTeamState() {
    try {
      const statusMap = {};
      for (const member of members) {
        statusMap[member.id] = member.status;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(statusMap));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  function getInitials(name) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return (parts[0]?.slice(0, 2) || "TM").toUpperCase();
  }

  function updateSummaryCounts() {
    const counts = { available: 0, busy: 0, away: 0 };
    for (const member of members) {
      if (Object.prototype.hasOwnProperty.call(counts, member.status)) {
        counts[member.status] += 1;
      }
    }

    countTotal.textContent = String(members.length);
    countAvailable.textContent = String(counts.available);
    countBusy.textContent = String(counts.busy);
    countAway.textContent = String(counts.away);
  }

  function setMemberStatus(memberId, nextStatus) {
    if (!VALID_STATUSES.includes(nextStatus)) return;
    const member = members.find((m) => m.id === memberId);
    if (!member || member.status === nextStatus) return;

    member.status = nextStatus;
    saveTeamState();
    updateSummaryCounts();
    renderTeamList();
    liveAnnouncement.textContent = `${member.name} status updated to ${STATUS_META[nextStatus].label}.`;
  }

  function getFilteredMembers() {
    const query = searchQuery.trim().toLowerCase();
    return members.filter((member) => {
      const matchesFilter = activeFilter === "all" || member.status === activeFilter;
      if (!matchesFilter) return false;
      if (!query) return true;
      return (
        member.name.toLowerCase().includes(query) ||
        member.role.toLowerCase().includes(query) ||
        member.department.toLowerCase().includes(query)
      );
    });
  }

  function renderTeamList() {
    const visible = getFilteredMembers();
    emptyFilterState.hidden = visible.length > 0;
    teamList.innerHTML = "";

    const fragment = document.createDocumentFragment();

    for (const member of visible) {
      const meta = STATUS_META[member.status];

      const li = document.createElement("li");
      li.className = "member-card";
      li.dataset.memberId = member.id;

      const identity = document.createElement("div");
      identity.className = "member-identity";

      const avatar = document.createElement("div");
      avatar.className = "avatar-circle";
      avatar.style.backgroundColor = member.color;
      avatar.setAttribute("aria-hidden", "true");
      avatar.textContent = getInitials(member.name);

      const info = document.createElement("div");

      const nameEl = document.createElement("h2");
      nameEl.className = "member-name";
      nameEl.textContent = member.name;

      const roleEl = document.createElement("p");
      roleEl.className = "member-role";
      roleEl.textContent = `${member.role} · ${member.department}`;

      info.append(nameEl, roleEl);
      identity.append(avatar, info);

      const controls = document.createElement("div");
      controls.className = "member-controls";

      const badge = document.createElement("span");
      badge.className = `status-badge ${meta.className}`;

      const dot = document.createElement("span");
      dot.className = "status-dot";
      dot.setAttribute("aria-hidden", "true");

      const badgeText = document.createElement("span");
      badgeText.textContent = meta.label;

      badge.append(dot, badgeText);

      const toggleGroup = document.createElement("div");
      toggleGroup.className = "status-toggle-group";
      toggleGroup.setAttribute("role", "group");
      toggleGroup.setAttribute("aria-label", `Set availability for ${member.name}`);

      for (const statusKey of VALID_STATUSES) {
        const optionMeta = STATUS_META[statusKey];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `status-option ${optionMeta.className}`;
        btn.textContent = optionMeta.label;
        btn.setAttribute("aria-pressed", String(member.status === statusKey));
        btn.addEventListener("click", () => setMemberStatus(member.id, statusKey));
        toggleGroup.appendChild(btn);
      }

      controls.append(badge, toggleGroup);
      li.append(identity, controls);
      fragment.appendChild(li);
    }

    teamList.appendChild(fragment);
  }

  for (const btn of filterButtons) {
    btn.addEventListener("click", () => {
      const nextFilter = btn.dataset.filter || "all";
      activeFilter = nextFilter;
      for (const tab of filterButtons) {
        const selected = tab === btn;
        tab.classList.toggle("is-active", selected);
        tab.setAttribute("aria-selected", String(selected));
      }
      renderTeamList();
    });
  }

  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    renderTeamList();
  });

  resetTeamBtn.addEventListener("click", () => {
    members = DEFAULT_TEAM.map((m) => ({ ...m }));
    saveTeamState();
    updateSummaryCounts();
    renderTeamList();
    liveAnnouncement.textContent = "All team member statuses reset to defaults.";
  });

  updateSummaryCounts();
  renderTeamList();
})();
