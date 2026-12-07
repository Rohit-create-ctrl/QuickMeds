(async function () {
  var params = new URLSearchParams(window.location.search);
  var medId = params.get("id");

  var notFoundEl = document.getElementById("medicineNotFound");
  var contentEl = document.getElementById("medicineDetailContent");

  if (!medId) {
    notFoundEl.classList.remove("d-none");
    return;
  }

  try {
    var res = await fetch("/api/medicines/" + encodeURIComponent(medId));
    if (!res.ok) {
      notFoundEl.classList.remove("d-none");
      return;
    }

    var data = await res.json();
    var medicine = data.medicine;
    var stores = data.stores || [];

    contentEl.classList.remove("d-none");
    document.title = medicine.name + " " + medicine.strength + " - QuickMeds";

    document.getElementById("detailImage").src = medicine.image_url;
    document.getElementById("detailImage").alt = medicine.name + " " + medicine.strength;
    document.getElementById("detailCategory").textContent = medicine.category;
    document.getElementById("detailName").textContent = medicine.name;
    document.getElementById("detailStrength").textContent =
      "Strength: " + medicine.strength +
      (medicine.dosage_form ? " | Form: " + medicine.dosage_form : "") +
      (medicine.packaging ? " | Pack: " + medicine.packaging : "");
    document.getElementById("detailDescription").textContent =
      medicine.description +
      (medicine.generic_name ? " Generic: " + medicine.generic_name + "." : "") +
      (medicine.brand_name ? " Brand(s): " + medicine.brand_name + "." : "") +
      (medicine.prescription_required ? " Prescription Required." : "");
    document.getElementById("detailUnit").textContent = medicine.unit + " | Price: ₹" + Number(medicine.price || 0).toFixed(2);
    document.getElementById("detailUpdated").textContent = medicine.last_updated;

    var maxQty = stores.reduce(function (max, s) {
      return s.quantity > max ? s.quantity : max;
    }, 0);
    var overallStatus = maxQty > 10 ? "In Stock" : maxQty > 0 ? "Low Stock" : "Out of Stock";
    var statusBadge = document.getElementById("detailStatusBadge");
    statusBadge.className = "badge " + getStatusBadgeClass(overallStatus);
    statusBadge.textContent = overallStatus;

    var addCartBtn = document.getElementById("detailAddCartBtn");
    if (addCartBtn && typeof addToCart === "function") {
      addCartBtn.addEventListener("click", function () {
        addToCart(medicine);
        addCartBtn.innerHTML = "<i class='bi bi-check-lg me-1'></i>Added to Cart";
        setTimeout(function () {
          addCartBtn.innerHTML = "<i class='bi bi-cart-plus me-1'></i>Add to Cart";
        }, 1200);
      });
    }

    var favBtn = document.getElementById("detailFavBtn");
    var isFav = false;

    async function refreshFavState() {
      try {
        var fRes = await fetch("/api/favourites", { credentials: "same-origin" });
        if (!fRes.ok) {
          isFav = false;
        } else {
          var fData = await fRes.json();
          isFav = (fData.favourites || []).some(function (f) {
            return f.id === medicine.id;
          });
        }
      } catch (e) {
        isFav = false;
      }
      favBtn.innerHTML = isFav
        ? "<i class='bi bi-heart-fill text-danger me-1'></i>Favourited"
        : "<i class='bi bi-heart me-1'></i>Favourite";
    }

    await refreshFavState();

    favBtn.addEventListener("click", async function () {
      var fRes = await fetch(
        isFav ? "/api/favourites/" + encodeURIComponent(medicine.id) : "/api/favourites",
        {
          method: isFav ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: isFav ? undefined : JSON.stringify({ medicineId: medicine.id })
        }
      );
      if (fRes.status === 401) {
        alert("Please login to save favourite medicines.");
        window.location.href = "login.html";
        return;
      }
      if (fRes.ok) {
        await refreshFavState();
      }
    });

    var tbody = document.getElementById("storeComparisonBody");
    tbody.innerHTML = "";

    stores.forEach(function (store) {
      var qty = store.quantity;
      var status = store.status;
      var qtyText = qty > 0 ? qty + " " + medicine.unit : "0";
      var detailUrl =
        store.id === "dolly"
          ? "dolly.html"
          : store.id === "maharaja"
          ? "maharaja.html"
          : "store-details.html?id=" + encodeURIComponent(store.id);

      var actionHtml = "<a href='" + detailUrl + "' class='btn btn-sm btn-outline-primary'>View Store</a>";
      if (store.phone) {
        actionHtml += " <a href='tel:" + store.phone.replace(/\s+/g, "") + "' class='btn btn-sm btn-outline-success ms-1'>Contact Store</a>";
      }

      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td class='fw-semibold'>" + store.name + "</td>" +
        "<td class='small text-secondary'>" + store.address + "</td>" +
        "<td class='text-end fw-medium'>" + qtyText + "</td>" +
        "<td><span class='badge " + getStatusBadgeClass(status) + "'>" + status + "</span></td>" +
        "<td>" + actionHtml + "</td>";
      tbody.appendChild(tr);
    });
  } catch (err) {
    notFoundEl.classList.remove("d-none");
  }
})();
