(function () {
  var emptyEl = document.getElementById("checkoutEmpty");
  var contentEl = document.getElementById("checkoutContent");
  var itemsList = document.getElementById("checkoutItemsList");
  var totalEl = document.getElementById("checkoutTotal");
  var form = document.getElementById("checkoutForm");
  var msgEl = document.getElementById("checkoutMessage");

  var cart = getCart();
  if (cart.length === 0) {
    emptyEl.classList.remove("d-none");
    return;
  }

  contentEl.classList.remove("d-none");
  var total = 0;
  itemsList.innerHTML = "";

  cart.forEach(function (item) {
    var price = Number(item.price || 0);
    var sub = price * item.quantity;
    total += sub;

    var li = document.createElement("li");
    li.className = "list-group-item d-flex justify-content-between align-items-center px-0";
    li.innerHTML =
      "<div>" +
        "<div class='fw-semibold small'>" + item.name + " (" + item.strength + ")</div>" +
        "<div class='text-muted' style='font-size:0.78rem;'>Qty: " + item.quantity + " &times; &#8377;" + price.toFixed(2) + "</div>" +
      "</div>" +
      "<span class='fw-semibold small'>&#8377;" + sub.toFixed(2) + "</span>";
    itemsList.appendChild(li);
  });

  totalEl.textContent = "₹" + total.toFixed(2);

  function showMsg(text, type) {
    msgEl.className = "alert alert-" + type + " mt-3 mb-0 small";
    msgEl.textContent = text;
    msgEl.classList.remove("d-none");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = document.getElementById("custName").value.trim();
    var phone = document.getElementById("custPhone").value.trim();
    var address = document.getElementById("custAddress").value.trim();

    if (!name || !phone || !address) {
      showMsg("Please fill in your name, phone number, and delivery address.", "danger");
      return;
    }
    if (!/^[0-9]{10}$/.test(phone)) {
      showMsg("Please enter a valid 10-digit phone number.", "danger");
      return;
    }

    saveCart([]);
    form.reset();
    showMsg(
      "Demo order confirmation for " + name + "! Note: This is a college mini-project demonstration; no real order or payment was processed.",
      "success"
    );
    document.getElementById("placeOrderBtn").disabled = true;
  });
})();
