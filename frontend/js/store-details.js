(async function () {
  var params = new URLSearchParams(window.location.search);
  var storeId = params.get("id");

  var notFoundEl = document.getElementById("storeNotFound");
  var contentEl = document.getElementById("storeDetailContent");

  if (!storeId) {
    notFoundEl.classList.remove("d-none");
    return;
  }

  try {
    var res = await fetch("/api/stores/" + encodeURIComponent(storeId));
    if (!res.ok) {
      notFoundEl.classList.remove("d-none");
      return;
    }

    var data = await res.json();
    var store = data.store;
    var inventory = data.inventory || [];

    contentEl.classList.remove("d-none");
    document.title = store.name + " - QuickMeds";

    document.getElementById("storePhoto").src = store.image_url;
    document.getElementById("storePhoto").alt = store.name;
    document.getElementById("storeAreaBadge").textContent = store.location;
    document.getElementById("storeName").textContent = store.name;
    document.getElementById("storeAddress").innerHTML =
      "<i class='bi bi-geo-alt-fill text-primary me-1'></i>" + store.address;
    document.getElementById("storeDescription").textContent = store.description;

    var mapLink = document.getElementById("storeMapLink");
    mapLink.href =
      "https://www.google.com/maps/dir/?api=1&destination=" +
      encodeURIComponent(store.name + ", " + store.address);

    var storeCoords = {
      "dolly": [19.1568, 77.3116],
      "maharaja": [19.1625, 77.3168],
      "nanded-care": [19.1745, 77.3052]
    };
    var mapWrap = document.getElementById("storeMapWrap");
    if (mapWrap && storeCoords[store.id] && typeof L !== "undefined") {
      mapWrap.classList.remove("d-none");
      var sMap = L.map("storeDetailMap").setView(storeCoords[store.id], 15);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors"
      }).addTo(sMap);
      L.marker(storeCoords[store.id]).addTo(sMap).bindPopup("<strong>" + store.name + "</strong>").openPopup();
    }

    var contactBtn = document.getElementById("storeContactBtn");
    if (store.phone) {
      contactBtn.href = "tel:" + store.phone.replace(/\s+/g, "");
      contactBtn.classList.remove("d-none");
    }

    var tbody = document.getElementById("storeInventoryBody");
    var storeSearchInput = document.getElementById("storeMedicineSearch");

    function renderInventory(filterText) {
      var q = (filterText || "").trim().toLowerCase();
      tbody.innerHTML = "";
      var filtered = inventory.filter(function (item) {
        return !q || item.name.toLowerCase().indexOf(q) !== -1 || item.strength.toLowerCase().indexOf(q) !== -1;
      });
      if (filtered.length === 0) {
        tbody.innerHTML = "<tr><td colspan='5' class='text-center text-muted small py-3'>No matching medicines found in this store.</td></tr>";
        return;
      }
      filtered.forEach(function (item) {
        var qty = item.quantity;
        var status = item.status;
        var qtyText = qty > 0 ? qty + " " + item.unit : "0";
        var imgHtml = item.image_url
          ? "<img src='" + item.image_url + "' alt='" + item.name + "' class='rounded me-2' style='width:36px;height:36px;object-fit:contain;background:#fff;'>"
          : "";

        var tr = document.createElement("tr");
        tr.innerHTML =
          "<td class='fw-semibold'>" + imgHtml + item.name + "</td>" +
          "<td class='small text-secondary'>" + item.strength + "</td>" +
          "<td class='text-end fw-medium'>" + qtyText + "</td>" +
          "<td><span class='badge " + getStatusBadgeClass(status) + "'>" + status + "</span></td>" +
          "<td><a href='medicine-details.html?id=" + encodeURIComponent(item.id) + "' class='btn btn-sm btn-outline-primary'>View Details</a></td>";
        tbody.appendChild(tr);
      });
    }

    renderInventory("");
    if (storeSearchInput) {
      storeSearchInput.addEventListener("input", function () {
        renderInventory(storeSearchInput.value);
      });
    }
  } catch (err) {
    notFoundEl.classList.remove("d-none");
  }
})();
