(function () {
  var grid = document.getElementById("medicinesGrid");
  if (!grid) return;

  var searchInput = document.getElementById("catalogueSearchInput");
  var clearSearchBtn = document.getElementById("catalogueClearSearch");
  var suggestionsBox = document.getElementById("catalogueSuggestions");
  var searchForm = document.getElementById("catalogueSearchForm");
  var categoryPills = document.querySelectorAll("#categoryPills button");
  var availabilityFilter = document.getElementById("availabilityFilter");
  var sortSelect = document.getElementById("sortMedicines");
  var favouritesOnlyCheck = document.getElementById("favouritesOnlyCheck");
  var resetAllBtn = document.getElementById("resetAllFilters");
  var resultCountEl = document.getElementById("resultCount");
  var noResultsEl = document.getElementById("noMedicinesFound");

  var activeCategory = "All";
  var userFavourites = [];
  var allMedicinesCache = [];

  function setActiveCategoryButton(cat) {
    activeCategory = cat;
    categoryPills.forEach(function (btn) {
      var btnCat = btn.getAttribute("data-category");
      btn.className = btnCat === cat ? "btn btn-sm btn-primary" : "btn btn-sm btn-outline-secondary";
    });
  }

  async function loadFavourites() {
    try {
      var res = await fetch("/api/favourites", { credentials: "same-origin" });
      if (!res.ok) {
        userFavourites = [];
        return;
      }
      var data = await res.json();
      userFavourites = (data.favourites || []).map(function (f) {
        return f.id;
      });
    } catch (err) {
      userFavourites = [];
    }
  }

  async function toggleFavouriteApi(medId) {
    var isFav = userFavourites.indexOf(medId) !== -1;
    try {
      var res = await fetch(
        isFav ? "/api/favourites/" + encodeURIComponent(medId) : "/api/favourites",
        {
          method: isFav ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: isFav ? undefined : JSON.stringify({ medicineId: medId })
        }
      );

      if (res.status === 401) {
        alert("Please login to save favourite medicines.");
        window.location.href = "login.html";
        return;
      }

      if (res.ok) {
        await loadFavourites();
        renderMedicines();
      }
    } catch (err) {
      alert("Unable to update favourites right now.");
    }
  }

  async function renderMedicines() {
    var query = searchInput.value.trim();
    var avail = availabilityFilter.value;
    var sortBy = sortSelect.value;
    var favOnly = favouritesOnlyCheck.checked;

    if (clearSearchBtn) {
      clearSearchBtn.classList.toggle("d-none", !query);
    }

    resultCountEl.textContent = "Loading medicines...";

    try {
      var url =
        "/api/medicines?search=" + encodeURIComponent(query) +
        "&category=" + encodeURIComponent(activeCategory) +
        "&availability=" + encodeURIComponent(avail) +
        "&sort=" + encodeURIComponent(sortBy);

      var res = await fetch(url);
      if (!res.ok) throw new Error("Failed to load medicines");

      var data = await res.json();
      var medicines = data.medicines || [];
      if (!query && activeCategory === "All" && avail === "All") {
        allMedicinesCache = medicines;
      }

      if (favOnly) {
        medicines = medicines.filter(function (m) {
          return userFavourites.indexOf(m.id) !== -1;
        });
      }

      resultCountEl.textContent =
        "Showing " + medicines.length + " " + (medicines.length === 1 ? "medicine" : "medicines");

      grid.innerHTML = "";
      if (medicines.length === 0) {
        noResultsEl.classList.remove("d-none");
        return;
      }
      noResultsEl.classList.add("d-none");

      medicines.forEach(function (med) {
        var status = med.overall_status;
        var storeCount = med.listed_stores;
        var isFav = userFavourites.indexOf(med.id) !== -1;

        var col = document.createElement("div");
        col.className = "col-sm-6 col-md-4 col-lg-3";

        col.innerHTML =
          "<div class='card h-100'>" +
            "<img src='" + med.image_url + "' class='card-img-top medicine-img' alt='" + med.name + " " + med.strength + "'>" +
            "<div class='card-body d-flex flex-column p-3'>" +
              "<div class='d-flex justify-content-between align-items-start mb-1'>" +
                "<span class='small text-muted'>" + med.category + "</span>" +
                "<button type='button' class='btn btn-sm p-0 border-0 fav-toggle-btn' data-id='" + med.id + "' aria-label='Toggle favourite'>" +
                  "<i class='bi " + (isFav ? "bi-heart-fill text-danger" : "bi-heart text-muted") + "'></i>" +
                "</button>" +
              "</div>" +
              "<h2 class='h6 fw-bold mb-1'>" + med.name + "</h2>" +
              "<p class='small text-secondary mb-1'>" + med.strength + (med.packaging ? " &bull; " + med.packaging : "") + "</p>" +
              (med.brand_name ? "<p class='small text-muted mb-2'>" + med.brand_name + "</p>" : "") +
              "<div class='d-flex justify-content-between align-items-center mb-3 mt-auto'>" +
                "<span class='fw-bold text-primary'>&#8377;" + Number(med.price || 0).toFixed(2) + "</span>" +
                "<span class='badge " + getStatusBadgeClass(status) + "'>" + status + "</span>" +
              "</div>" +
              "<div class='d-flex gap-2'>" +
                "<a href='medicine-details.html?id=" + encodeURIComponent(med.id) + "' class='btn btn-sm btn-outline-primary flex-grow-1'>View Details</a>" +
                "<button type='button' class='btn btn-sm btn-primary add-cart-btn' data-id='" + med.id + "' aria-label='Add to Cart'><i class='bi bi-cart-plus'></i></button>" +
              "</div>" +
            "</div>" +
          "</div>";

        grid.appendChild(col);
      });

      grid.querySelectorAll(".fav-toggle-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          toggleFavouriteApi(btn.getAttribute("data-id"));
        });
      });

      grid.querySelectorAll(".add-cart-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var medId = btn.getAttribute("data-id");
          var med = medicines.filter(function (m) { return m.id === medId; })[0];
          if (med && typeof addToCart === "function") {
            addToCart(med);
            btn.innerHTML = "<i class='bi bi-check-lg'></i>";
            setTimeout(function () {
              btn.innerHTML = "<i class='bi bi-cart-plus'></i>";
            }, 900);
          }
        });
      });
    } catch (err) {
      resultCountEl.textContent = "Error loading medicines.";
      grid.innerHTML = "<div class='col-12'><div class='alert alert-danger'>Unable to load medicines from server.</div></div>";
    }
  }

  function showSuggestions() {
    var query = searchInput.value.trim().toLowerCase();
    suggestionsBox.innerHTML = "";
    if (!query || allMedicinesCache.length === 0) {
      suggestionsBox.classList.add("d-none");
      return;
    }

    var matches = allMedicinesCache.filter(function (med) {
      return (
        med.name.toLowerCase().indexOf(query) !== -1 ||
        med.strength.toLowerCase().indexOf(query) !== -1
      );
    });

    if (matches.length === 0) {
      suggestionsBox.classList.add("d-none");
      return;
    }

    matches.forEach(function (med) {
      var item = document.createElement("button");
      item.type = "button";
      item.className = "list-group-item list-group-item-action d-flex justify-content-between align-items-center text-start";
      item.innerHTML =
        "<span>" + med.name + " <small class='text-muted'>(" + med.strength + ")</small></span>" +
        "<small class='text-primary'>View details</small>";
      item.addEventListener("click", async function () {
        if (typeof saveRecentSearch === "function") await saveRecentSearch(med.name);
        window.location.href = "medicine-details.html?id=" + encodeURIComponent(med.id);
      });
      suggestionsBox.appendChild(item);
    });

    suggestionsBox.classList.remove("d-none");
  }

  var params = new URLSearchParams(window.location.search);
  var initialSearch = params.get("search");
  var initialCategory = params.get("category");
  if (initialSearch) searchInput.value = initialSearch;
  if (initialCategory) setActiveCategoryButton(initialCategory);

  searchInput.addEventListener("input", function () {
    showSuggestions();
    renderMedicines();
  });

  searchForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    suggestionsBox.classList.add("d-none");
    var q = searchInput.value.trim();
    if (q && typeof saveRecentSearch === "function") {
      await saveRecentSearch(q);
    }
    renderMedicines();
  });

  clearSearchBtn.addEventListener("click", function () {
    searchInput.value = "";
    suggestionsBox.classList.add("d-none");
    renderMedicines();
    searchInput.focus();
  });

  document.addEventListener("click", function (event) {
    if (!searchForm.contains(event.target)) {
      suggestionsBox.classList.add("d-none");
    }
  });

  categoryPills.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setActiveCategoryButton(btn.getAttribute("data-category"));
      renderMedicines();
    });
  });

  availabilityFilter.addEventListener("change", renderMedicines);
  sortSelect.addEventListener("change", renderMedicines);
  favouritesOnlyCheck.addEventListener("change", renderMedicines);

  resetAllBtn.addEventListener("click", function () {
    searchInput.value = "";
    setActiveCategoryButton("All");
    availabilityFilter.value = "All";
    sortSelect.value = "name-asc";
    favouritesOnlyCheck.checked = false;
    suggestionsBox.classList.add("d-none");
    renderMedicines();
  });

  loadFavourites().then(renderMedicines);
})();
