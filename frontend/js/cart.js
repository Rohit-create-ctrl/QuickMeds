var QUICKMEDS_CART_KEY = "quickmedsCart";

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(QUICKMEDS_CART_KEY) || "[]");
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(QUICKMEDS_CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(medicine) {
  var cart = getCart();
  var existing = null;
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id === medicine.id) {
      existing = cart[i];
      break;
    }
  }

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: medicine.id,
      name: medicine.name,
      strength: medicine.strength,
      image_url: medicine.image_url,
      price: Number(medicine.price || 0),
      unit: medicine.unit || "units",
      quantity: 1
    });
  }

  saveCart(cart);
}

function updateCartBadge() {
  var badge = document.getElementById("navCartCount");
  if (!badge) return;
  var cart = getCart();
  var total = cart.reduce(function (sum, item) {
    return sum + (item.quantity || 1);
  }, 0);
  badge.textContent = total;
}

updateCartBadge();
