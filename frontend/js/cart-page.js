(function () {
  var emptyState = document.getElementById("emptyCartState");
  var cartContent = document.getElementById("cartContent");
  var tbody = document.getElementById("cartTableBody");
  var clearBtn = document.getElementById("clearCartBtn");
  var totalEl = document.getElementById("cartTotalAmount");

  function renderCart() {
    var cart = getCart();
    if (cart.length === 0) {
      emptyState.classList.remove("d-none");
      cartContent.classList.add("d-none");
      return;
    }

    emptyState.classList.add("d-none");
    cartContent.classList.remove("d-none");
    tbody.innerHTML = "";
    var grandTotal = 0;

    cart.forEach(function (item) {
      var price = Number(item.price || 0);
      var subtotal = price * item.quantity;
      grandTotal += subtotal;

      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" +
          "<div class='d-flex align-items-center gap-2'>" +
            "<img src='" + item.image_url + "' alt='" + item.name + "' style='width:42px;height:42px;object-fit:contain;background:#fff;' class='border rounded p-1'>" +
            "<a href='medicine-details.html?id=" + encodeURIComponent(item.id) + "' class='fw-semibold text-decoration-none'>" + item.name + "</a>" +
          "</div>" +
        "</td>" +
        "<td class='small text-secondary'>" + item.strength + "</td>" +
        "<td class='fw-medium'>&#8377;" + price.toFixed(2) + "</td>" +
        "<td>" +
          "<div class='input-group input-group-sm'>" +
            "<button class='btn btn-outline-secondary qty-dec' data-id='" + item.id + "' type='button'>-</button>" +
            "<input type='text' class='form-control text-center' value='" + item.quantity + "' readonly>" +
            "<button class='btn btn-outline-secondary qty-inc' data-id='" + item.id + "' type='button'>+</button>" +
          "</div>" +
        "</td>" +
        "<td class='fw-bold text-primary'>&#8377;" + subtotal.toFixed(2) + "</td>" +
        "<td class='text-end'>" +
          "<button class='btn btn-sm btn-outline-danger remove-item' data-id='" + item.id + "' type='button' aria-label='Remove'>" +
            "<i class='bi bi-trash'></i>" +
          "</button>" +
        "</td>";
      tbody.appendChild(tr);
    });

    if (totalEl) totalEl.textContent = "₹" + grandTotal.toFixed(2);

    tbody.querySelectorAll(".qty-inc").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-id");
        var cart = getCart();
        cart.forEach(function (i) { if (i.id === id) i.quantity += 1; });
        saveCart(cart);
        renderCart();
      });
    });

    tbody.querySelectorAll(".qty-dec").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-id");
        var cart = getCart();
        cart.forEach(function (i) { if (i.id === id && i.quantity > 1) i.quantity -= 1; });
        saveCart(cart);
        renderCart();
      });
    });

    tbody.querySelectorAll(".remove-item").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-id");
        var cart = getCart().filter(function (i) { return i.id !== id; });
        saveCart(cart);
        renderCart();
      });
    });
  }

  clearBtn.addEventListener("click", function () {
    saveCart([]);
    renderCart();
  });

  renderCart();
})();
