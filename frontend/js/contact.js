(function () {
  var form = document.getElementById("contactForm");
  if (!form) return;

  var feedback = document.getElementById("contactFeedback");

  function showFeedback(message, type) {
    feedback.className = "alert alert-" + type + " mt-3 mb-0 small";
    feedback.textContent = message;
    feedback.classList.remove("d-none");
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();

    var name = document.getElementById("contactName").value.trim();
    var email = document.getElementById("contactEmail").value.trim();
    var subject = document.getElementById("contactSubject").value.trim();
    var message = document.getElementById("contactMessage").value.trim();
    var submitBtn = form.querySelector("button[type='submit']");

    if (!name || !email || !subject || !message) {
      showFeedback("Please fill in all fields before submitting.", "danger");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showFeedback("Please enter a valid email address.", "danger");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";

    try {
      var res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: name,
          email: email,
          subject: subject,
          message: message
        })
      });
      var data = await res.json();

      if (!res.ok) {
        showFeedback(data.error || "Unable to submit message.", "danger");
      } else {
        showFeedback("Thank you, " + name + "! Your message has been saved.", "success");
        form.reset();
      }
    } catch (err) {
      showFeedback("Unable to connect to server. Please try again later.", "danger");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send Message";
    }
  });
})();
