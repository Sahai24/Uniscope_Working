const universities = [
  {
    id: "stanford",
    name: "Stanford University",
    city: "Stanford, United States",
    location: "United States",
    courses: ["Computer Science", "Business", "Engineering"],
    rating: 4.8,
    reviews: 1284,
    fee: 65000,
    placement: 96,
    campus: 95,
    faculty: 94,
    scholarships: true,
    international: true,
    summary: "Strong startup ecosystem, flexible academics, excellent labs, and high placement outcomes.",
    tags: ["Research", "Placement", "International"]
  },
  {
    id: "toronto",
    name: "University of Toronto",
    city: "Toronto, Canada",
    location: "Canada",
    courses: ["Computer Science", "Medicine", "Public Policy"],
    rating: 4.6,
    reviews: 962,
    fee: 47000,
    placement: 88,
    campus: 86,
    faculty: 92,
    scholarships: true,
    international: true,
    summary: "Large academic network, rigorous programs, urban campus life, and broad research depth.",
    tags: ["Research", "Scholarships", "International"]
  },
  {
    id: "nus",
    name: "National University of Singapore",
    city: "Singapore",
    location: "Singapore",
    courses: ["Data Science", "Engineering", "Business"],
    rating: 4.7,
    reviews: 811,
    fee: 39000,
    placement: 93,
    campus: 89,
    faculty: 91,
    scholarships: true,
    international: true,
    summary: "Excellent Asia-Pacific reputation, strong industry links, and well-supported international students.",
    tags: ["Placement", "Scholarships", "International"]
  },
  {
    id: "manchester",
    name: "University of Manchester",
    city: "Manchester, United Kingdom",
    location: "United Kingdom",
    courses: ["Business", "Engineering", "Social Sciences"],
    rating: 4.3,
    reviews: 713,
    fee: 33000,
    placement: 84,
    campus: 90,
    faculty: 85,
    scholarships: true,
    international: true,
    summary: "Friendly city campus, active student societies, and broad employer connections.",
    tags: ["Campus Life", "Scholarships", "International"]
  },
  {
    id: "melbourne",
    name: "University of Melbourne",
    city: "Melbourne, Australia",
    location: "Australia",
    courses: ["Medicine", "Data Science", "Arts"],
    rating: 4.5,
    reviews: 654,
    fee: 42000,
    placement: 87,
    campus: 91,
    faculty: 88,
    scholarships: false,
    international: true,
    summary: "Balanced academic environment with strong student support and cultural life.",
    tags: ["Campus Life", "Research", "International"]
  },
  {
    id: "iitb",
    name: "IIT Bombay",
    city: "Mumbai, India",
    location: "India",
    courses: ["Engineering", "Computer Science", "Data Science"],
    rating: 4.6,
    reviews: 1098,
    fee: 12000,
    placement: 94,
    campus: 88,
    faculty: 90,
    scholarships: true,
    international: false,
    summary: "Competitive admissions, excellent technical community, and strong graduate outcomes.",
    tags: ["Placement", "Research", "Scholarships"]
  }
];

const moderationItems = [
  ["Anonymous review", "Mentions placement statistics without source confirmation.", "Needs check"],
  ["Campus photo report", "Duplicate upload detected on a university profile.", "Review"],
  ["New course request", "AI Governance program submitted for approval.", "Approve"]
];

const state = {
  search: "",
  location: "All",
  course: "All",
  maxFee: 75000,
  scholarships: false,
  campus: false,
  sort: "rating",
  saved: new Set(JSON.parse(localStorage.getItem("uniscope.saved") || "[]")),
  compare: new Set(JSON.parse(localStorage.getItem("uniscope.compare") || "[]"))
};

const $ = (selector) => document.querySelector(selector);

const elements = {
  search: $("#searchInput"),
  location: $("#locationFilter"),
  course: $("#courseFilter"),
  fee: $("#feeFilter"),
  feeValue: $("#feeValue"),
  scholarships: $("#scholarshipFilter"),
  campus: $("#campusFilter"),
  sort: $("#sortSelect"),
  grid: $("#universityGrid"),
  resultCount: $("#resultCount"),
  savedGrid: $("#savedGrid"),
  compareTable: $("#compareTable"),
  savedCount: $("#savedCount"),
  compareCount: $("#compareCount"),
  toast: $("#toast"),
  reviewDialog: $("#reviewDialog"),
  reviewUniversity: $("#reviewUniversity"),
  reviewRating: $("#reviewRating"),
  reviewRatingValue: $("#reviewRatingValue"),
  reviewText: $("#reviewText"),
  moderationList: $("#moderationList")
};

function formatFee(value) {
  return `$${Math.round(value / 1000)}k`;
}

function persist() {
  localStorage.setItem("uniscope.saved", JSON.stringify([...state.saved]));
  localStorage.setItem("uniscope.compare", JSON.stringify([...state.compare]));
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => elements.toast.classList.remove("show"), 2200);
}

function populateFilters() {
  const locations = [...new Set(universities.map((item) => item.location))].sort();
  const courses = [...new Set(universities.flatMap((item) => item.courses))].sort();

  for (const location of locations) {
    elements.location.insertAdjacentHTML("beforeend", `<option value="${location}">${location}</option>`);
  }

  for (const course of courses) {
    elements.course.insertAdjacentHTML("beforeend", `<option value="${course}">${course}</option>`);
  }

  for (const university of universities) {
    elements.reviewUniversity.insertAdjacentHTML(
      "beforeend",
      `<option value="${university.id}">${university.name}</option>`
    );
  }
}

function getFilteredUniversities() {
  const term = state.search.toLowerCase().trim();
  return universities
    .filter((item) => {
      const haystack = [item.name, item.city, item.location, item.summary, ...item.courses, ...item.tags]
        .join(" ")
        .toLowerCase();
      const matchesSearch = !term || haystack.includes(term);
      const matchesLocation = state.location === "All" || item.location === state.location;
      const matchesCourse = state.course === "All" || item.courses.includes(state.course);
      const matchesFee = item.fee <= state.maxFee;
      const matchesScholarships = !state.scholarships || item.scholarships;
      const matchesCampus = !state.campus || item.campus >= 88;
      return (
        matchesSearch &&
        matchesLocation &&
        matchesCourse &&
        matchesFee &&
        matchesScholarships &&
        matchesCampus
      );
    })
    .sort((a, b) => {
      if (state.sort === "fee") return a.fee - b.fee;
      if (state.sort === "placement") return b.placement - a.placement;
      if (state.sort === "reviews") return b.reviews - a.reviews;
      return b.rating - a.rating;
    });
}

function universityCard(item) {
  const saved = state.saved.has(item.id);
  const compared = state.compare.has(item.id);
  return `
    <article class="university-card">
      <div class="card-top">
        <div>
          <h3>${item.name}</h3>
          <p>${item.city}</p>
        </div>
        <span class="rating">★ ${item.rating.toFixed(1)}</span>
      </div>
      <p>${item.summary}</p>
      <div class="tags">${item.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}</div>
      <div class="metrics">
        <span><strong>${formatFee(item.fee)}</strong>Yearly fee</span>
        <span><strong>${item.placement}%</strong>Placement</span>
        <span><strong>${item.reviews}</strong>Reviews</span>
      </div>
      <span class="pill">${item.courses.slice(0, 2).join(" + ")}</span>
      <div class="card-actions">
        <button class="${saved ? "active" : ""}" type="button" data-action="save" data-id="${item.id}">
          ${saved ? "Saved" : "Save"}
        </button>
        <button class="${compared ? "active" : ""}" type="button" data-action="compare" data-id="${item.id}">
          ${compared ? "Comparing" : "Compare"}
        </button>
      </div>
    </article>
  `;
}

function renderDiscover() {
  const items = getFilteredUniversities();
  elements.resultCount.textContent = `${items.length} ${items.length === 1 ? "match" : "matches"}`;
  elements.grid.innerHTML = items.length
    ? items.map(universityCard).join("")
    : `<div class="empty-state">No universities match those filters yet. Try widening your fee range or clearing search.</div>`;
}

function renderSaved() {
  const items = universities.filter((item) => state.saved.has(item.id));
  elements.savedGrid.innerHTML = items.length
    ? items.map(universityCard).join("")
    : `<div class="empty-state">No saved universities yet. Add schools from Discover to build your shortlist.</div>`;
}

function renderCompare() {
  const items = universities.filter((item) => state.compare.has(item.id));
  elements.compareCount.textContent = items.length;

  if (!items.length) {
    elements.compareTable.innerHTML = `<div class="empty-state">Choose universities from Discover to start a side-by-side comparison.</div>`;
    return;
  }

  const row = (label, getter) => `
    <tr>
      <th scope="row">${label}</th>
      ${items.map((item) => `<td>${getter(item)}</td>`).join("")}
    </tr>
  `;

  elements.compareTable.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Category</th>
          ${items.map((item) => `<th>${item.name}</th>`).join("")}
        </tr>
      </thead>
      <tbody>
        ${row("Location", (item) => item.city)}
        ${row("Rating", (item) => `★ ${item.rating.toFixed(1)} from ${item.reviews} reviews`)}
        ${row("Yearly fee", (item) => formatFee(item.fee))}
        ${row("Placement", (item) => `${item.placement}%`)}
        ${row("Campus life", (item) => `${item.campus}%`)}
        ${row("Faculty", (item) => `${item.faculty}%`)}
        ${row("Course strengths", (item) => item.courses.join(", "))}
        ${row("Scholarships", (item) => (item.scholarships ? "Available" : "Limited"))}
      </tbody>
    </table>
  `;
}

function renderModeration() {
  elements.moderationList.innerHTML = moderationItems
    .map(
      ([title, body, status]) => `
        <article class="moderation-item">
          <div>
            <strong>${title}</strong>
            <p>${body}</p>
          </div>
          <span class="pill">${status}</span>
        </article>
      `
    )
    .join("");
}

function renderAll() {
  elements.feeValue.textContent = formatFee(state.maxFee);
  elements.savedCount.textContent = state.saved.size;
  elements.compareCount.textContent = state.compare.size;
  renderDiscover();
  renderSaved();
  renderCompare();
}

function updateSection(hash) {
  const section = (hash || "#discover").replace("#", "");
  document.querySelectorAll(".view").forEach((view) => view.classList.toggle("active-view", view.id === section));
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.section === section);
  });
}

function toggleSave(id) {
  if (state.saved.has(id)) {
    state.saved.delete(id);
    showToast("Removed from saved universities");
  } else {
    state.saved.add(id);
    showToast("Saved to your shortlist");
  }
  persist();
  renderAll();
}

function toggleCompare(id) {
  if (state.compare.has(id)) {
    state.compare.delete(id);
    showToast("Removed from comparison");
  } else if (state.compare.size >= 3) {
    showToast("Compare up to three universities");
    return;
  } else {
    state.compare.add(id);
    showToast("Added to comparison");
  }
  persist();
  renderAll();
}

function bindEvents() {
  elements.search.addEventListener("input", (event) => {
    state.search = event.target.value;
    renderDiscover();
  });

  $("#clearSearchBtn").addEventListener("click", () => {
    state.search = "";
    elements.search.value = "";
    renderDiscover();
  });

  elements.location.addEventListener("change", (event) => {
    state.location = event.target.value;
    renderDiscover();
  });

  elements.course.addEventListener("change", (event) => {
    state.course = event.target.value;
    renderDiscover();
  });

  elements.fee.addEventListener("input", (event) => {
    state.maxFee = Number(event.target.value);
    renderDiscover();
    elements.feeValue.textContent = formatFee(state.maxFee);
  });

  elements.scholarships.addEventListener("change", (event) => {
    state.scholarships = event.target.checked;
    renderDiscover();
  });

  elements.campus.addEventListener("change", (event) => {
    state.campus = event.target.checked;
    renderDiscover();
  });

  elements.sort.addEventListener("change", (event) => {
    state.sort = event.target.value;
    renderDiscover();
  });

  $("#resetFiltersBtn").addEventListener("click", () => {
    Object.assign(state, {
      search: "",
      location: "All",
      course: "All",
      maxFee: 75000,
      scholarships: false,
      campus: false,
      sort: "rating"
    });
    elements.search.value = "";
    elements.location.value = "All";
    elements.course.value = "All";
    elements.fee.value = "75000";
    elements.scholarships.checked = false;
    elements.campus.checked = false;
    elements.sort.value = "rating";
    renderAll();
  });

  document.body.addEventListener("click", (event) => {
    const actionButton = event.target.closest("[data-action]");
    if (actionButton?.dataset.action === "save") toggleSave(actionButton.dataset.id);
    if (actionButton?.dataset.action === "compare") toggleCompare(actionButton.dataset.id);

    const chip = event.target.closest("[data-chip]");
    if (chip) {
      elements.search.value = chip.dataset.chip;
      state.search = chip.dataset.chip;
      renderDiscover();
    }
  });

  window.addEventListener("hashchange", () => updateSection(window.location.hash));

  $("#openReviewBtn").addEventListener("click", () => elements.reviewDialog.showModal());
  elements.reviewRating.addEventListener("input", () => {
    elements.reviewRatingValue.textContent = Number(elements.reviewRating.value).toFixed(1);
  });
  $("#submitReviewBtn").addEventListener("click", () => {
    elements.reviewText.value = "";
    elements.reviewDialog.close();
    showToast("Review submitted for moderation");
  });
}

populateFilters();
renderModeration();
bindEvents();
updateSection(window.location.hash);
renderAll();
