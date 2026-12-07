async function fetchCurrentUser() {
  try {
    const res = await fetch("/api/auth/me", { credentials: "same-origin" });
    if (!res.ok) return null;
    const data = await res.json();
    return data.user || null;
  } catch (err) {
    return null;
  }
}

function highlightActiveNav() {
  var currentPage = window.location.pathname.split("/").pop() || "index.html";
  var navLinks = document.querySelectorAll(".navbar-nav .nav-link");
  navLinks.forEach(function (link) {
    var href = link.getAttribute("href");
    if (href === currentPage || (currentPage === "" && href === "index.html")) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    } else if (
      (currentPage === "dolly.html" || currentPage === "maharaja.html" || currentPage === "store-details.html") &&
      href === "stores.html"
    ) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    } else if (currentPage === "medicine-details.html" && href === "medicines.html") {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    } else {
      link.classList.remove("active");
      link.removeAttribute("aria-current");
    }
  });
}

function setupNavbarScroll() {
  var navbar = document.querySelector(".navbar");
  if (!navbar) return;

  window.addEventListener("scroll", function () {
    if (window.scrollY > 10) {
      navbar.classList.add("navbar-scrolled");
    } else {
      navbar.classList.remove("navbar-scrolled");
    }
  });
}

async function renderAuthNavbar() {
  var container = document.getElementById("navAuthArea");
  if (!container) return;

  var user = await fetchCurrentUser();
  window.quickmedsCurrentUser = user;

  var cartHtml =
    "<a href='cart.html' class='btn btn-outline-light btn-sm position-relative me-1' aria-label='Medicine Shortlist Cart'>" +
      "<i class='bi bi-cart3'></i>" +
      "<span id='navCartCount' class='badge rounded-pill bg-warning text-dark ms-1'>0</span>" +
    "</a>";

  if (!user) {
    container.innerHTML =
      cartHtml +
      "<a class='btn btn-outline-light btn-sm px-3' href='login.html'>Login</a>" +
      "<a class='btn btn-light text-primary fw-semibold btn-sm px-3' href='register.html'>Sign Up</a>";
    if (typeof updateCartBadge === "function") updateCartBadge();
    return;
  }

  var firstName = (user.full_name || "User").split(" ")[0];
  var initial = firstName.charAt(0).toUpperCase();

  container.innerHTML =
    cartHtml +
    "<div class='dropdown'>" +
      "<button class='btn btn-light btn-sm dropdown-toggle d-flex align-items-center gap-2 rounded-pill px-2 py-1' type='button' data-bs-toggle='dropdown' aria-expanded='false'>" +
        "<span class='rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center fw-bold' style='width: 26px; height: 26px; font-size: 0.8rem;'>" + initial + "</span>" +
        "<span class='d-none d-lg-inline text-dark fw-semibold small'>" + firstName + "</span>" +
      "</button>" +
      "<ul class='dropdown-menu dropdown-menu-end shadow-sm'>" +
        "<li class='px-3 py-2 border-bottom'>" +
          "<div class='fw-bold small'>" + user.full_name + "</div>" +
          "<div class='text-muted' style='font-size: 0.78rem;'>" + user.email + "</div>" +
        "</li>" +
        "<li><a class='dropdown-item small' href='profile.html'><i class='bi bi-person me-2'></i>My Profile</a></li>" +
        "<li><hr class='dropdown-divider'></li>" +
        "<li><button id='navLogoutBtn' class='dropdown-item small text-danger' type='button'><i class='bi bi-box-arrow-right me-2'></i>Logout</button></li>" +
      "</ul>" +
    "</div>";

  var logoutBtn = document.getElementById("navLogoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async function () {
      await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
      window.quickmedsCurrentUser = null;
      await renderAuthNavbar();
      if (window.location.pathname.split("/").pop() === "profile.html") {
        window.location.href = "index.html";
      }
    });
  }
  if (typeof updateCartBadge === "function") updateCartBadge();
}

async function saveRecentSearch(term) {
  if (!term) return;
  try {
    await fetch("/api/recent-searches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ searchTerm: term })
    });
  } catch (err) {
    // Ignore if unauthenticated or offline
  }
}

async function renderRecentSearches() {
  var container = document.getElementById("recentSearchesContainer");
  var list = document.getElementById("recentSearchesList");
  if (!container || !list) return;

  try {
    var res = await fetch("/api/recent-searches", { credentials: "same-origin" });
    if (!res.ok) {
      container.classList.add("d-none");
      return;
    }
    var data = await res.json();
    var recent = data.recentSearches || [];
    if (recent.length === 0) {
      container.classList.add("d-none");
      return;
    }

    list.innerHTML = "";
    var seen = {};
    recent.forEach(function (item) {
      var term = item.search_term;
      if (seen[term.toLowerCase()]) return;
      seen[term.toLowerCase()] = true;

      var link = document.createElement("a");
      link.href = "medicines.html?search=" + encodeURIComponent(term);
      link.className = "badge text-bg-light border text-decoration-none fw-normal";
      link.textContent = term;
      list.appendChild(link);
    });
    container.classList.remove("d-none");
  } catch (err) {
    container.classList.add("d-none");
  }
}

async function setupHomeSearch() {
  var homeForm = document.getElementById("homeSearchForm");
  if (!homeForm) return;

  var input = document.getElementById("homeMedicineSearch");
  var clearBtn = document.getElementById("homeClearSearch");
  var suggestionsBox = document.getElementById("homeSearchSuggestions");
  var noMatchMsg = document.getElementById("homeNoMatch");

  renderRecentSearches();

  var sampleMedicines = [];
  try {
    var res = await fetch("/api/medicines");
    if (res.ok) {
      var data = await res.json();
      sampleMedicines = (data.medicines || []).map(function (m) {
        return m.name + " " + m.strength;
      });
    }
  } catch (err) {
    sampleMedicines = [];
  }

  if (clearBtn && input) {
    clearBtn.addEventListener("click", function () {
      input.value = "";
      clearBtn.classList.add("d-none");
      if (suggestionsBox) suggestionsBox.classList.add("d-none");
      if (noMatchMsg) noMatchMsg.classList.add("d-none");
      input.focus();
    });
  }

  if (input && suggestionsBox) {
    input.addEventListener("input", function () {
      var query = input.value.trim().toLowerCase();
      suggestionsBox.innerHTML = "";
      if (noMatchMsg) noMatchMsg.classList.add("d-none");

      if (clearBtn) {
        clearBtn.classList.toggle("d-none", !query);
      }

      if (!query) {
        suggestionsBox.classList.add("d-none");
        return;
      }

      var matches = sampleMedicines.filter(function (med) {
        return med.toLowerCase().indexOf(query) !== -1;
      });

      if (matches.length === 0) {
        suggestionsBox.classList.add("d-none");
        if (noMatchMsg) noMatchMsg.classList.remove("d-none");
        return;
      }

      matches.forEach(function (med) {
        var item = document.createElement("button");
        item.type = "button";
        item.className = "list-group-item list-group-item-action text-start d-flex justify-content-between align-items-center";
        item.innerHTML = "<span>" + med + "</span><small class='text-muted'>Check stock</small>";
        item.addEventListener("click", async function () {
          var searchName = med.split(" ")[0];
          await saveRecentSearch(searchName);
          window.location.href = "medicines.html?search=" + encodeURIComponent(searchName);
        });
        suggestionsBox.appendChild(item);
      });
      suggestionsBox.classList.remove("d-none");
    });

    document.addEventListener("click", function (event) {
      if (!homeForm.contains(event.target)) {
        suggestionsBox.classList.add("d-none");
      }
    });
  }

  homeForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    var query = input.value.trim();
    if (query) {
      await saveRecentSearch(query);
      window.location.href = "medicines.html?search=" + encodeURIComponent(query);
    } else {
      window.location.href = "medicines.html";
    }
  });
}

async function loadHomeFeatured() {
  var medContainer = document.getElementById("homeFeaturedMedicines");
  var storeContainer = document.getElementById("homeFeaturedStores");
  if (!medContainer && !storeContainer) return;

  if (medContainer) {
    try {
      var mRes = await fetch("/api/medicines");
      if (!mRes.ok) throw new Error("Failed");
      var mData = await mRes.json();
      var featuredMeds = (mData.medicines || []).slice(0, 6);
      medContainer.innerHTML = "";
      featuredMeds.forEach(function (med) {
        var badgeClass =
          med.overall_status === "In Stock"
            ? "bg-success-subtle text-success"
            : med.overall_status === "Low Stock"
            ? "bg-warning-subtle text-dark"
            : "bg-danger-subtle text-danger";
        medContainer.innerHTML +=
          "<div class='col-6 col-md-4 col-lg-2'>" +
            "<div class='card h-100'>" +
              "<img src='" + med.image_url + "' class='card-img-top medicine-img' alt='" + med.name + "'>" +
              "<div class='card-body d-flex flex-column p-3'>" +
                "<span class='small text-muted mb-1'>" + med.category + "</span>" +
                "<h3 class='h6 fw-bold mb-1'>" + med.name + "</h3>" +
                "<p class='small text-secondary mb-2'>" + med.strength + "</p>" +
                "<span class='badge " + badgeClass + " align-self-start mb-3'>" + med.overall_status + "</span>" +
                "<a href='medicine-details.html?id=" + encodeURIComponent(med.id) + "' class='btn btn-sm btn-outline-primary mt-auto'>View Details</a>" +
              "</div>" +
            "</div>" +
          "</div>";
      });
    } catch (e) {
      medContainer.innerHTML = "<div class='col-12'><div class='alert alert-warning small'>Unable to load featured medicines.</div></div>";
    }
  }

  if (storeContainer) {
    try {
      var sRes = await fetch("/api/stores");
      if (!sRes.ok) throw new Error("Failed");
      var sData = await sRes.json();
      var featuredStores = (sData.stores || []).slice(0, 4);
      storeContainer.innerHTML = "";
      featuredStores.forEach(function (store) {
        var detailUrl =
          store.id === "dolly"
            ? "dolly.html"
            : store.id === "maharaja"
            ? "maharaja.html"
            : "store-details.html?id=" + encodeURIComponent(store.id);
        storeContainer.innerHTML +=
          "<div class='col-md-6 col-lg-3'>" +
            "<div class='card h-100'>" +
              "<img src='" + store.image_url + "' class='card-img-top store-card-img' alt='" + store.name + "'>" +
              "<div class='card-body d-flex flex-column'>" +
                "<h3 class='h6 fw-bold mb-1'>" + store.name + "</h3>" +
                "<p class='small text-secondary mb-1'>" + store.location + ", Nanded</p>" +
                "<p class='small text-muted mb-3'>" + (store.opening_hours || "Sample store record") + "</p>" +
                "<a href='" + detailUrl + "' class='btn btn-sm btn-outline-primary mt-auto'>View Store</a>" +
              "</div>" +
            "</div>" +
          "</div>";
      });
    } catch (e) {
      storeContainer.innerHTML = "<div class='col-12'><div class='alert alert-warning small'>Unable to load stores.</div></div>";
    }
  }
}

highlightActiveNav();
renderAuthNavbar();
setupNavbarScroll();
setupHomeSearch();
loadHomeFeatured();
