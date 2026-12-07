function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidMobile(mobile) {
  return /^[0-9]{10}$/.test(mobile);
}

function showAuthAlert(el, message, type) {
  if (!el) return;
  el.className = "alert alert-" + type + " mt-3 mb-0 small";
  el.textContent = message;
  el.classList.remove("d-none");
}

function setupPasswordToggle(buttonId, inputId) {
  var btn = document.getElementById(buttonId);
  var input = document.getElementById(inputId);
  if (!btn || !input) return;

  btn.addEventListener("click", function () {
    var isHidden = input.type === "password";
    input.type = isHidden ? "text" : "password";
    btn.innerHTML = isHidden
      ? "<i class='bi bi-eye-slash'></i>"
      : "<i class='bi bi-eye'></i>";
  });
}

function setupLoginPage() {
  var loginForm = document.getElementById("loginForm");
  if (!loginForm) return;

  setupPasswordToggle("toggleLoginPassword", "loginPassword");

  var forgotLink = document.getElementById("forgotPasswordLink");
  var loginMessage = document.getElementById("loginMessage");

  if (forgotLink) {
    forgotLink.addEventListener("click", function (event) {
      event.preventDefault();
      showAuthAlert(
        loginMessage,
        "Please contact support or register a new account if you forgot your password.",
        "info"
      );
    });
  }

  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    var email = document.getElementById("loginEmail").value.trim();
    var password = document.getElementById("loginPassword").value;
    var submitBtn = document.getElementById("loginSubmitBtn");

    if (!email || !password) {
      showAuthAlert(loginMessage, "Please enter both email address and password.", "danger");
      return;
    }

    if (!isValidEmail(email)) {
      showAuthAlert(loginMessage, "Please enter a valid email address.", "danger");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = "<span class='spinner-border spinner-border-sm me-2'></span>Signing in...";

    try {
      var res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email: email, password: password })
      });
      var data = await res.json();

      if (!res.ok) {
        showAuthAlert(loginMessage, data.error || "Login failed.", "danger");
        submitBtn.disabled = false;
        submitBtn.textContent = "Login";
        return;
      }

      showAuthAlert(loginMessage, "Login successful! Redirecting to homepage...", "success");
      setTimeout(function () {
        window.location.href = "index.html";
      }, 700);
    } catch (err) {
      showAuthAlert(loginMessage, "Unable to connect to server. Please try again.", "danger");
      submitBtn.disabled = false;
      submitBtn.textContent = "Login";
    }
  });
}

function setupRegisterPage() {
  var registerForm = document.getElementById("registerForm");
  if (!registerForm) return;

  setupPasswordToggle("toggleRegisterPassword", "registerPassword");
  setupPasswordToggle("toggleConfirmPassword", "confirmPassword");

  var registerMessage = document.getElementById("registerMessage");

  registerForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    var fullName = document.getElementById("fullName").value.trim();
    var email = document.getElementById("registerEmail").value.trim();
    var mobile = document.getElementById("registerMobile").value.trim();
    var password = document.getElementById("registerPassword").value;
    var confirmPassword = document.getElementById("confirmPassword").value;
    var termsChecked = document.getElementById("termsCheck").checked;
    var submitBtn = document.getElementById("registerSubmitBtn");

    if (!fullName || !email || !mobile || !password || !confirmPassword) {
      showAuthAlert(registerMessage, "Please fill in all required fields.", "danger");
      return;
    }

    if (!isValidEmail(email)) {
      showAuthAlert(registerMessage, "Please enter a valid email address.", "danger");
      return;
    }

    if (!isValidMobile(mobile)) {
      showAuthAlert(registerMessage, "Please enter a valid 10-digit mobile number.", "danger");
      return;
    }

    if (password.length < 6) {
      showAuthAlert(registerMessage, "Password must be at least 6 characters long.", "danger");
      return;
    }

    if (password !== confirmPassword) {
      showAuthAlert(registerMessage, "Passwords do not match.", "danger");
      return;
    }

    if (!termsChecked) {
      showAuthAlert(registerMessage, "Please accept the Terms and Conditions to continue.", "danger");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = "<span class='spinner-border spinner-border-sm me-2'></span>Creating account...";

    try {
      var res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          fullName: fullName,
          email: email,
          mobile: mobile,
          password: password
        })
      });
      var data = await res.json();

      if (!res.ok) {
        showAuthAlert(registerMessage, data.error || "Registration failed.", "danger");
        submitBtn.disabled = false;
        submitBtn.textContent = "Create Account";
        return;
      }

      showAuthAlert(registerMessage, "Account created successfully! Redirecting to login...", "success");
      setTimeout(function () {
        window.location.href = "login.html";
      }, 900);
    } catch (err) {
      showAuthAlert(registerMessage, "Unable to connect to server. Please try again.", "danger");
      submitBtn.disabled = false;
      submitBtn.textContent = "Create Account";
    }
  });
}

async function setupProfilePage() {
  var profileForm = document.getElementById("profileForm");
  if (!profileForm) return;

  try {
    var res = await fetch("/api/auth/me", { credentials: "same-origin" });
    if (!res.ok) {
      window.location.href = "login.html";
      return;
    }
    var data = await res.json();
    var user = data.user;

    var avatar = document.getElementById("profileAvatar");
    var displayName = document.getElementById("profileDisplayName");
    var displayEmail = document.getElementById("profileDisplayEmail");
    var nameInput = document.getElementById("profileName");
    var emailInput = document.getElementById("profileEmail");
    var mobileInput = document.getElementById("profileMobile");
    var profileMessage = document.getElementById("profileMessage");
    var logoutBtn = document.getElementById("profileLogoutBtn");

    var initial = (user.full_name || "U").trim().charAt(0).toUpperCase();
    if (avatar) avatar.textContent = initial;
    if (displayName) displayName.textContent = user.full_name || "QuickMeds User";
    if (displayEmail) displayEmail.textContent = user.email || "";
    if (nameInput) nameInput.value = user.full_name || "";
    if (emailInput) emailInput.value = user.email || "";
    if (mobileInput) mobileInput.value = user.mobile || "";

    profileForm.addEventListener("submit", function (event) {
      event.preventDefault();
      showAuthAlert(
        profileMessage,
        "Profile details are loaded from MySQL. Profile editing will be enabled in a future update.",
        "info"
      );
    });

    if (logoutBtn) {
      logoutBtn.addEventListener("click", async function () {
        await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
        window.location.href = "index.html";
      });
    }

    var favListEl = document.getElementById("profileFavouritesList");
    if (favListEl) {
      try {
        var fRes = await fetch("/api/favourites", { credentials: "same-origin" });
        var fData = fRes.ok ? await fRes.json() : { favourites: [] };
        var favs = fData.favourites || [];
        if (favs.length === 0) {
          favListEl.innerHTML = "<div class='col-12 text-muted small'>No favourite medicines saved yet.</div>";
        } else {
          favListEl.innerHTML = "";
          favs.forEach(function (fav) {
            favListEl.innerHTML +=
              "<div class='col-sm-6 col-md-4'>" +
                "<div class='card h-100'>" +
                  "<img src='" + fav.image_url + "' class='card-img-top' style='height:110px;object-fit:contain;padding:0.5rem;background:#fff;' alt='" + fav.name + "'>" +
                  "<div class='card-body p-3 d-flex flex-column'>" +
                    "<div class='fw-bold small'>" + fav.name + "</div>" +
                    "<div class='text-muted small mb-2'>" + fav.strength + "</div>" +
                    "<a href='medicine-details.html?id=" + encodeURIComponent(fav.id) + "' class='btn btn-sm btn-outline-primary mt-auto'>View Details</a>" +
                  "</div>" +
                "</div>" +
              "</div>";
          });
        }
      } catch (e) {
        favListEl.innerHTML = "<div class='col-12 text-muted small'>Unable to load favourites.</div>";
      }
    }

    var recentEl = document.getElementById("profileRecentSearches");
    if (recentEl) {
      try {
        var rRes = await fetch("/api/recent-searches", { credentials: "same-origin" });
        var rData = rRes.ok ? await rRes.json() : { recentSearches: [] };
        var recents = rData.recentSearches || [];
        if (recents.length === 0) {
          recentEl.innerHTML = "<span class='text-muted small'>No recent searches yet.</span>";
        } else {
          recentEl.innerHTML = "";
          var seen = {};
          recents.forEach(function (item) {
            if (seen[item.search_term.toLowerCase()]) return;
            seen[item.search_term.toLowerCase()] = true;
            recentEl.innerHTML +=
              "<a href='medicines.html?search=" + encodeURIComponent(item.search_term) + "' class='badge text-bg-light border text-decoration-none'>" +
                item.search_term +
              "</a>";
          });
        }
      } catch (e) {
        recentEl.innerHTML = "<span class='text-muted small'>Unable to load recent searches.</span>";
      }
    }
  } catch (err) {
    window.location.href = "login.html";
  }
}

setupLoginPage();
setupRegisterPage();
setupProfilePage();
