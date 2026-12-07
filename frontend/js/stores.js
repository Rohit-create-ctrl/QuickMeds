(async function () {
  var grid = document.getElementById("storesGrid");
  if (!grid) return;

  var searchInput = document.getElementById("storeSearchInput");
  var areaFilter = document.getElementById("areaFilter");
  var medFilter = document.getElementById("medicineAvailabilityFilter");
  var clearBtn = document.getElementById("clearStoreFilters");
  var countEl = document.getElementById("storeResultCount");
  var emptyEl = document.getElementById("noStoresFound");

  var allStores = [];

  try {
    var [storesRes, medsRes] = await Promise.all([
      fetch("/api/stores"),
      fetch("/api/medicines")
    ]);
    if (storesRes.ok) {
      var sData = await storesRes.json();
      allStores = sData.stores || [];
    }
    if (medsRes.ok) {
      var mData = await medsRes.json();
      (mData.medicines || []).forEach(function (med) {
        var opt = document.createElement("option");
        opt.value = med.id;
        opt.textContent = med.name + " " + med.strength;
        medFilter.appendChild(opt);
      });
    }
  } catch (err) {
    countEl.textContent = "Unable to load stores from server.";
    return;
  }

  var areas = [];
  allStores.forEach(function (store) {
    if (areas.indexOf(store.location) === -1) {
      areas.push(store.location);
    }
  });
  areas.forEach(function (area) {
    var opt = document.createElement("option");
    opt.value = area;
    opt.textContent = area;
    areaFilter.appendChild(opt);
  });

  async function renderStoresDirectory() {
    var query = searchInput.value.trim();
    var selectedArea = areaFilter.value;
    var selectedMed = medFilter.value;

    countEl.textContent = "Loading stores...";

    try {
      var url =
        "/api/stores?search=" + encodeURIComponent(query) +
        "&area=" + encodeURIComponent(selectedArea);

      var res = await fetch(url);
      if (!res.ok) throw new Error("Failed to load stores");
      var data = await res.json();
      var filtered = data.stores || [];

      if (selectedMed !== "All") {
        var medRes = await fetch("/api/medicines/" + encodeURIComponent(selectedMed));
        if (medRes.ok) {
          var medData = await medRes.json();
          var availableStoreIds = (medData.stores || [])
            .filter(function (s) { return s.quantity > 0; })
            .map(function (s) { return s.id; });
          filtered = filtered.filter(function (store) {
            return availableStoreIds.indexOf(store.id) !== -1;
          });
        }
      }

      countEl.textContent =
        "Showing " + filtered.length + " " + (filtered.length === 1 ? "store" : "stores");

      grid.innerHTML = "";
      if (filtered.length === 0) {
        emptyEl.classList.remove("d-none");
        return;
      }
      emptyEl.classList.add("d-none");

      filtered.forEach(function (store) {
        var detailUrl =
          store.id === "dolly"
            ? "dolly.html"
            : store.id === "maharaja"
            ? "maharaja.html"
            : "store-details.html?id=" + encodeURIComponent(store.id);

        var phoneHtml = store.phone
          ? "<p class='small text-muted mb-3'><i class='bi bi-telephone me-1'></i>" + store.phone + "</p>"
          : "<p class='small text-muted mb-3'><i class='bi bi-info-circle me-1'></i>Sample store record</p>";

        var col = document.createElement("div");
        col.className = "col-md-6 col-lg-4";
        col.innerHTML =
          "<div class='card h-100'>" +
            "<img src='" + store.image_url + "' class='card-img-top store-card-img' alt='" + store.name + "'>" +
            "<div class='card-body d-flex flex-column'>" +
              "<div class='d-flex justify-content-between align-items-start mb-1'>" +
                "<h2 class='h5 fw-bold text-primary mb-0'>" + store.name + "</h2>" +
                "<span class='badge bg-primary-subtle text-primary'>" + store.location + "</span>" +
              "</div>" +
              "<p class='small text-secondary mb-1'><i class='bi bi-geo-alt me-1'></i>" + store.address + "</p>" +
              phoneHtml +
              "<a href='" + detailUrl + "' class='btn btn-primary btn-sm mt-auto'>View Store Details</a>" +
            "</div>" +
          "</div>";

        grid.appendChild(col);
      });
    } catch (err) {
      countEl.textContent = "Error loading stores.";
    }
  }

  searchInput.addEventListener("input", renderStoresDirectory);
  areaFilter.addEventListener("change", renderStoresDirectory);
  medFilter.addEventListener("change", renderStoresDirectory);
  clearBtn.addEventListener("click", function () {
    searchInput.value = "";
    areaFilter.value = "All";
    medFilter.value = "All";
    renderStoresDirectory();
  });

  renderStoresDirectory();

  // Initialize Leaflet Nanded Map (3 initial stores)
  var mapEl = document.getElementById("nandedMap");
  var mapStatus = document.getElementById("mapStatus");
  if (mapEl && typeof L !== "undefined") {
    var mappedStores = [
      {
        id: "dolly",
        name: "Dolly Medical Store",
        address: "MG Road, Near Bus Stand, Nanded",
        hours: "8:00 AM - 10:00 PM (Sample)",
        phone: "+91 98230 11223",
        coords: [19.1568, 77.3116],
        detailUrl: "dolly.html"
      },
      {
        id: "maharaja",
        name: "Maharaja Medical Store",
        address: "Vazirabad Main Road, Nanded",
        hours: "8:30 AM - 10:30 PM (Sample)",
        phone: "+91 98230 44556",
        coords: [19.1625, 77.3168],
        detailUrl: "maharaja.html"
      },
      {
        id: "nanded-care",
        name: "Nanded Care Pharmacy",
        address: "Taroda Naka, Nanded, Maharashtra (Sample)",
        hours: "8:30 AM - 10:00 PM (Sample)",
        phone: "",
        coords: [19.1745, 77.3052],
        detailUrl: "store-details.html?id=nanded-care"
      }
    ];

    var map = L.map("nandedMap").setView([19.1625, 77.3125], 13);
    var tileLayer = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors"
    });

    tileLayer.on("load", function () {
      if (mapStatus) mapStatus.textContent = "Click a marker to view store details or get directions.";
    });
    tileLayer.on("tileerror", function () {
      if (mapStatus) mapStatus.textContent = "Map tiles could not load. Please check your internet connection.";
    });
    tileLayer.addTo(map);

    var params = new URLSearchParams(window.location.search);
    var focusStoreId = params.get("store");

    mappedStores.forEach(function (st) {
      var dirUrl = "https://www.google.com/maps/dir/?api=1&destination=" + st.coords[0] + "," + st.coords[1];
      var popupHtml =
        "<div style='min-width:190px;'>" +
          "<strong>" + st.name + "</strong><br>" +
          "<small>" + st.address + "</small><br>" +
          "<small class='text-muted'>" + st.hours + "</small><br>" +
          (st.phone ? "<small>" + st.phone + "</small><br>" : "") +
          "<div class='mt-2 d-flex gap-1'>" +
            "<a href='" + st.detailUrl + "' class='btn btn-primary btn-sm text-white'>View Store Details</a>" +
            "<a href='" + dirUrl + "' target='_blank' rel='noopener' class='btn btn-outline-success btn-sm'>Directions</a>" +
          "</div>" +
        "</div>";

      var marker = L.marker(st.coords).addTo(map).bindPopup(popupHtml);
      if (focusStoreId === st.id) {
        map.setView(st.coords, 15);
        marker.openPopup();
      }
    });
  } else if (mapStatus) {
    mapStatus.textContent = "Map library could not be loaded.";
  }
})();
