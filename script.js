/*
  WHERE AM I? — THE LOST MEMORY FACILITY
  Edit the RECORDS array below to add your own collection items.
  Each record can have its own fields. Images can be local paths or image URLs.
*/
const RECORDS = [
  {
    id: "001",
    title: "The Familiar Stranger",
    subtitle: "A face remembered from a dream that never belonged to you.",
    category: "character",
    typeLabel: "SUBJECT",
    tags: ["UNKNOWN", "DREAM RESIDUE", "HUMAN?"],
    image: "images/stranger.jpg",
    color: "#e6d9e4",
    fields: [
      { label: "NAME", value: "The Familiar Stranger" },
      { label: "FIRST SIGHTING", value: "Somewhere near the end of a corridor" },
      { label: "APPEARANCE", value: "A figure with a face that feels almost recognizable. Details become unclear when recalled." },
      { label: "NOTES", value: "They seemed to know the visitor. No matching entry exists in the staff directory.", wide: true }
    ]
  },
  {
    id: "002",
    title: "Room 0A",
    subtitle: "An empty room with a window facing an impossible afternoon.",
    category: "other",
    typeLabel: "LOCATION",
    tags: ["LIMINAL", "LOCATION", "RESTRICTED"],
    image: "images/room.jpg",
    color: "#d5e5d8",
    fields: [
      { label: "LOCATION", value: "North wing / Level 0" },
      { label: "CONDITION", value: "Accessible — status uncertain" },
      { label: "DESCRIPTION", value: "A quiet room with pale walls, a low table and a window. Outside the window is always the same soft afternoon." },
      { label: "OBSERVATION", value: "The room appears larger from the inside than it does from the corridor.", wide: true }
    ]
  },
  {
    id: "003",
    title: "A Sky Without Weather",
    subtitle: "Visual fragment recovered from an unlabelled file.",
    category: "artwork",
    typeLabel: "VISUAL",
    tags: ["SKY", "FRAGMENT", "UNSORTED"],
    image: "images/sky.jpg",
    color: "#d9e5ed",
    fields: [
      { label: "FILE TYPE", value: "Visual record" },
      { label: "RECOVERED", value: "Date unavailable" },
      { label: "DESCRIPTION", value: "A sky that does not change. No wind, no clouds moving, no visible sun." },
      { label: "PERSONAL NOTES", value: "Replace this placeholder with your artwork description, prompt, or production notes.", wide: true }
    ]
  },
  {
    id: "004",
    title: "The Last Playground",
    subtitle: "Audio not available. The swings are still moving.",
    category: "other",
    typeLabel: "LOCATION",
    tags: ["CHILDHOOD", "ECHO", "AFTER HOURS"],
    image: "images/playground.jpg",
    color: "#f0dce4",
    fields: [
      { label: "LOCATION", value: "Outdoor sector / Unknown" },
      { label: "TIME", value: "17:42 — repeating" },
      { label: "DESCRIPTION", value: "An empty playground under a pale sky. The equipment appears clean despite the absence of maintenance records." },
      { label: "WARNING", value: "Do not wait for the lights to turn on.", wide: true }
    ]
  },
  {
    id: "005",
    title: "Blue Memory",
    subtitle: "A small fragment with an unusually strong sense of nostalgia.",
    category: "artwork",
    typeLabel: "VISUAL",
    tags: ["COLOR STUDY", "MEMORY", "BLUE"],
    image: "images/pool.jpg",
    color: "#d7e1ef",
    fields: [
      { label: "MAIN COLOR", value: "Pale blue" },
      { label: "ORIGIN", value: "Unknown / Possibly personal" },
      { label: "DESCRIPTION", value: "A memory that cannot be connected to a real event, yet feels deeply familiar." },
      { label: "NOTES", value: "Use this entry for an illustration, moodboard, generated image, or any visual collection item.", wide: true }
    ]
  },
  {
    id: "006",
    title: "Visitor No. 000",
    subtitle: "The first visitor. Or perhaps the one who never left.",
    category: "character",
    typeLabel: "SUBJECT",
    tags: ["VISITOR", "IDENTITY LOST", "FILE ERROR"],
    image: "images/visitor.jpg",
    color: "#e6e5cf",
    fields: [
      { label: "IDENTITY", value: "Not registered" },
      { label: "ARRIVAL DATE", value: "Before the facility opened" },
      { label: "STATUS", value: "Present — location unknown" },
      { label: "STAFF COMMENT", value: "The visitor number on your access card appears to match this record.", wide: true }
    ]
  }
];

const screens = {
  entrance: document.getElementById("entrance"),
  archive: document.getElementById("archive"),
  detail: document.getElementById("detail"),
  restricted: document.getElementById("restricted")
};
const overlay = document.getElementById("transition-overlay");
const grid = document.getElementById("record-grid");
const toast = document.getElementById("toast");
let currentRecord = null;
let activeFilter = "all";
let searchTerm = "";
let transitionBusy = false;

const pad = n => String(n).padStart(2, "0");
function updateClock() {
  const now = new Date();
  document.getElementById("facility-clock").textContent =
    `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}
updateClock();
setInterval(updateClock, 1000);

document.getElementById("visitor-id").textContent =
  `${String(Math.floor(100 + Math.random() * 899))}-${String(Math.floor(100 + Math.random() * 899))}`;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function setScreen(name) {
  Object.entries(screens).forEach(([key, el]) => {
    const active = key === name;
    el.classList.toggle("active", active);
    el.setAttribute("aria-hidden", String(!active));
  });
  window.scrollTo({ top: 0, behavior: "instant" });
}

function transitionTo(name, label, callback) {
  if (transitionBusy) return;
  transitionBusy = true;
  overlay.querySelector("span").textContent = label;
  overlay.classList.remove("active");
  void overlay.offsetWidth;
  overlay.classList.add("active");
  setTimeout(() => {
    callback();
    setTimeout(() => {
      overlay.classList.remove("active");
      transitionBusy = false;
    }, 160);
  }, 420);
}

function createCard(record, index) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "record-card";
  card.style.animationDelay = `${Math.min(index * 70, 420)}ms`;
  card.setAttribute("aria-label", `Open record ${record.id}: ${record.title}`);

  const imageMarkup = record.image
    ? `<img src="${escapeAttribute(record.image)}" alt="${escapeAttribute(record.title)}" loading="lazy">`
    : `<div class="card-placeholder" style="--card-color:${escapeAttribute(record.color || "#d6e2d4")}"><span>MEMORY<br>FRAGMENT</span></div>`;

  card.innerHTML = `
    <div class="card-image">
      ${imageMarkup}
      <span class="card-index">NO. ${escapeHTML(record.id)}</span>
      <span class="card-type">${escapeHTML(record.typeLabel || "RECORD")}</span>
    </div>
    <div class="card-info">
      <div><h3>${escapeHTML(record.title)}</h3><p>${escapeHTML(record.subtitle || "")}</p></div>
      <span class="card-arrow">OPEN</span>
    </div>
    <div class="card-bottom"><span>ARCHIVE / ${escapeHTML(record.id)}</span><span>OPEN FILE +</span></div>`;
  card.addEventListener("click", () => openRecord(record.id));
  return card;
}

function renderRecords() {
  const filtered = RECORDS.filter(record => {
    const matchesFilter = activeFilter === "all" || record.category === activeFilter;
    const haystack = [record.id, record.title, record.subtitle, record.typeLabel,
      ...(record.tags || []), ...(record.fields || []).flatMap(f => [f.label, f.value])]
      .join(" ").toLowerCase();
    return matchesFilter && haystack.includes(searchTerm.toLowerCase());
  });

  grid.innerHTML = "";
  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state">NO MATCHING RECORDS.<br><br>Perhaps this memory has not been stored yet.</div>`;
  } else {
    filtered.forEach((record, index) => grid.appendChild(createCard(record, index)));
  }
  document.getElementById("showing-count").textContent = String(filtered.length).padStart(2, "0");
  document.getElementById("total-count").textContent = String(RECORDS.length).padStart(2, "0");
  document.querySelector('[data-filter="all"] span').textContent = String(RECORDS.length).padStart(2, "0");
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function escapeAttribute(value) { return escapeHTML(value); }

function openRecord(id) {
  const record = RECORDS.find(item => item.id === id);
  if (!record) return;
  currentRecord = record;
  transitionTo("detail", "RECALLING RECORD...", () => {
    populateDetail(record);
    setScreen("detail");
  });
}

function populateDetail(record) {
  document.getElementById("detail-breadcrumb-id").textContent = `FILE ${record.id}`;
  document.getElementById("detail-number").textContent = `FILE NO. ${record.id}`;
  document.getElementById("detail-title").textContent = record.title;
  document.getElementById("detail-subtitle").textContent = record.subtitle || "";
  document.getElementById("detail-category").textContent = (record.typeLabel || record.category || "RECORD").toUpperCase();
  document.getElementById("detail-figure").textContent = record.id;
  document.getElementById("detail-footer-id").textContent = `RECORD ${record.id} / ${String(RECORDS.length).padStart(3,"0")}`;

  const image = document.getElementById("detail-image");
  image.innerHTML = record.image
    ? `<img src="${escapeAttribute(record.image)}" alt="${escapeAttribute(record.title)}">`
    : `<div class="placeholder-art" style="background:linear-gradient(145deg,${escapeAttribute(record.color || "#e7dce8")},#c9dcc9 65%,#e8e5d4)"><span>IMAGE<br>NOT FOUND</span><b>?</b></div>`;

  const tags = document.getElementById("detail-tags");
  tags.innerHTML = "";
  (record.tags || []).forEach(tag => {
    const span = document.createElement("span");
    span.className = "detail-tag";
    span.textContent = tag;
    tags.appendChild(span);
  });

  const fields = document.getElementById("detail-fields");
  fields.innerHTML = "";
  (record.fields || []).forEach(field => {
    const item = document.createElement("div");
    item.className = `field-item${field.wide ? " wide" : ""}`;
    const label = document.createElement("div");
    label.className = "field-label";
    label.textContent = field.label;
    const value = document.createElement("div");
    value.className = "field-value";
    value.textContent = field.value;
    item.append(label, value);
    fields.appendChild(item);
  });
}

function returnToArchive() {
  if (!currentRecord) {
    transitionTo("archive", "RESTORING INDEX...", () => setScreen("archive"));
    return;
  }
  // Reverse transition: the detail view folds back into the selected record.
  const detail = document.getElementById("detail");
  detail.classList.add("returning");
  transitionTo("archive", "REWINDING MEMORY...", () => {
    setScreen("archive");
    detail.classList.remove("returning");
  });
}

document.getElementById("enter-button").addEventListener("click", () => {
  transitionTo("archive", "OPENING FACILITY...", () => {
    renderRecords();
    setScreen("archive");
    showToast("ACCESS GRANTED. PLEASE REMAIN CALM.");
  });
});

document.getElementById("back-button").addEventListener("click", returnToArchive);
document.querySelectorAll("[data-home]").forEach(button => {
  button.addEventListener("click", event => {
    event.preventDefault();
    transitionTo("entrance", "RETURNING TO ENTRANCE...", () => setScreen("entrance"));
  });
});

document.getElementById("filter-group").addEventListener("click", event => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  activeFilter = button.dataset.filter;
  document.querySelectorAll(".filter-button").forEach(item => item.classList.toggle("selected", item === button));
  renderRecords();
});

document.getElementById("search-input").addEventListener("input", event => {
  searchTerm = event.target.value.trim();
  renderRecords();
});
document.addEventListener("keydown", event => {
  if (event.key === "/" && screens.archive.classList.contains("active") && document.activeElement.tagName !== "INPUT") {
    event.preventDefault();
    document.getElementById("search-input").focus();
  }
  if (event.key === "Escape" && screens.detail.classList.contains("active")) returnToArchive();
});

document.getElementById("next-record").addEventListener("click", () => {
  if (!currentRecord) return;
  const index = RECORDS.findIndex(record => record.id === currentRecord.id);
  const next = RECORDS[(index + 1) % RECORDS.length];
  openRecord(next.id);
});

document.getElementById("restricted-button").addEventListener("click", () => {
  transitionTo("restricted", "ACCESSING SECTOR 09...", () => setScreen("restricted"));
});
document.getElementById("restricted-back").addEventListener("click", () => {
  transitionTo("archive", "RETURNING TO INDEX...", () => setScreen("archive"));
});
document.getElementById("restricted-enter").addEventListener("click", () => {
  transitionTo("archive", "CLOSING UNKNOWN ROOM...", () => {
    setScreen("archive");
    showToast("ERROR: YOUR VISIT HAS BEEN LOGGED.");
  });
});

// Ambient sound is intentionally opt-in. This creates a very soft synthetic tone only after user interaction.
let audioContext = null;
let soundEnabled = false;
document.getElementById("sound-toggle").addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  const button = document.getElementById("sound-toggle");
  button.textContent = `SOUND: ${soundEnabled ? "ON" : "OFF"}`;
  button.title = soundEnabled ? "Ambient sound is on" : "Ambient sound is off";
  if (soundEnabled) {
    try {
      audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 110;
      gain.gain.value = 0.012;
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start();
      window.ambientOscillator = oscillator;
      window.ambientGain = gain;
      showToast("AMBIENT SIGNAL ENABLED.");
    } catch {
      soundEnabled = false;
      button.textContent = "SOUND: OFF";
      showToast("AUDIO IS NOT AVAILABLE IN THIS BROWSER.");
    }
  } else {
    if (window.ambientGain) window.ambientGain.gain.setTargetAtTime(0, audioContext.currentTime, .08);
    if (window.ambientOscillator) {
      setTimeout(() => { try { window.ambientOscillator.stop(); } catch {} }, 400);
    }
    showToast("AMBIENT SIGNAL DISABLED.");
  }
});

// Start with a quiet, believable archive preview in the background.
renderRecords();

/* ===== Unsettling staging: drifting backgrounds, glitches, watchers ===== */
const DREAM_IMAGES = ["images/entrance.jpg","images/corridor.jpg","images/room.jpg","images/sky.jpg","images/playground.jpg","images/pool.jpg","images/visitor.jpg","images/stranger.jpg"];
const bgLayers = [document.getElementById("dream-bg-a"), document.getElementById("dream-bg-b")];
let bgIndex = 0, bgActive = 0;
function setDreamBackground(src) {
  const next = 1 - bgActive;
  bgLayers[next].style.backgroundImage = `url("${src}")`;
  bgLayers[next].classList.add("on");
  bgLayers[bgActive].classList.remove("on");
  bgActive = next;
}
setDreamBackground(DREAM_IMAGES[0]);
setInterval(() => {
  if (screens.detail.classList.contains("active") && currentRecord && currentRecord.image) {
    setDreamBackground(currentRecord.image);
    return;
  }
  bgIndex = (bgIndex + 1) % DREAM_IMAGES.length;
  setDreamBackground(DREAM_IMAGES[bgIndex]);
}, 9000);

const detailObserver = new MutationObserver(() => {
  const img = document.querySelector("#detail-image img");
  document.getElementById("detail").style.setProperty("--detail-bg", img ? `url("${img.getAttribute("src")}")` : "none");
});
detailObserver.observe(document.getElementById("detail-image"), { childList: true });

function triggerGlitch() {
  document.documentElement.classList.add("glitching");
  setTimeout(() => document.documentElement.classList.remove("glitching"), 300);
}
(function scheduleGlitch() {
  setTimeout(() => { triggerGlitch(); scheduleGlitch(); }, 9000 + Math.random() * 16000);
})();

const NOTICES = [
  "Some memories may appear unfamiliar. This is considered normal.",
  "If a record contains your name, please do not open it twice.",
  "The corridor on Level 0 is longer than it was yesterday.",
  "Please ignore any visitors who resemble you.",
  "Today's afternoon has been extended until further notice.",
  "If the swings are moving, leave the outdoor sector immediately."
];
let noticeIndex = 0;
setInterval(() => {
  noticeIndex = (noticeIndex + 1) % NOTICES.length;
  const el = document.getElementById("notice-text");
  if (el) el.textContent = NOTICES[noticeIndex];
}, 11000);

const pretitle = document.querySelector(".hero-pretitle");
if (pretitle) {
  const originalPretitle = pretitle.textContent;
  setInterval(() => {
    if (Math.random() < 0.35 && screens.entrance.classList.contains("active")) {
      pretitle.textContent = "YOU NEVER LEFT.";
      setTimeout(() => { pretitle.textContent = originalPretitle; }, 2100);
    }
  }, 14000);
}

const watcher = document.getElementById("watcher");
const visitorCount = document.getElementById("visitor-count");
setInterval(() => {
  if (Math.random() < 0.4) {
    if (visitorCount) visitorCount.textContent = "2";
    if (watcher) watcher.classList.add("show");
    setTimeout(() => {
      if (visitorCount) visitorCount.textContent = "1";
      if (watcher) watcher.classList.remove("show");
    }, 3400);
  }
}, 21000);

const clockEl = document.getElementById("facility-clock");
setInterval(() => {
  if (Math.random() < 0.09) {
    clockEl.classList.add("glitch-clock");
    clockEl.textContent = "00:00:00";
    setTimeout(() => clockEl.classList.remove("glitch-clock"), 750);
  }
}, 4000);

setInterval(() => {
  const cards = document.querySelectorAll(".record-card");
  if (cards.length && screens.archive.classList.contains("active")) {
    const card = cards[Math.floor(Math.random() * cards.length)];
    card.classList.add("glitch-card");
    setTimeout(() => card.classList.remove("glitch-card"), 700);
  }
}, 13000);

const WHISPERS = [
  "A NEW MEMORY HAS BEEN ADDED SOMEWHERE.",
  "PLEASE DO NOT TURN AROUND.",
  "YOUR VISIT HAS BEEN RECORDED. AGAIN.",
  "SOMEONE ELSE IS READING THIS FILE."
];
(function scheduleWhisper() {
  setTimeout(() => {
    if (!screens.entrance.classList.contains("active")) showToast(WHISPERS[Math.floor(Math.random() * WHISPERS.length)]);
    scheduleWhisper();
  }, 45000 + Math.random() * 30000);
})();

const entranceArt = document.querySelector(".entrance-art");
if (entranceArt && window.matchMedia("(pointer: fine)").matches) {
  document.getElementById("entrance").addEventListener("mousemove", event => {
    const x = (event.clientX / window.innerWidth - 0.5) * 10;
    const y = (event.clientY / window.innerHeight - 0.5) * 8;
    entranceArt.style.transform = `perspective(900px) rotateY(${x}deg) rotateX(${-y}deg)`;
  });
}
