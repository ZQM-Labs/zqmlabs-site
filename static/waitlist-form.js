// Join the waitlist: POST /api/waitlist (same-origin Worker, D1-backed).
// One form per page; the shortcode sets data-game + data-source per form.
// Client-side validation mirrors the Worker's rules; the Worker is the
// authority and its error is shown on failure.
// If the form does not send, the page's email links are the fallback.
document.addEventListener("DOMContentLoaded", function () {
  var ENDPOINT = "/api/waitlist";
  var EMAIL_RE = /^[^\s@]+@[^@\s]+\.[^@\s]+$/;
  var GAME_NAMES = {
    "snowflake-secret": "The Snowflake Secret",
    "pumpkin-roll": "The Great Pumpkin Roll"
  };
  var SEND_FAILED = "Could not join the waitlist right now — please email us instead.";

  document.querySelectorAll("form.waitlist-form").forEach(function (form) {
    var game = form.getAttribute("data-game") || "snowflake-secret";
    var gameName = GAME_NAMES[game] || "the next edition";
    var emailInput = form.querySelector('input[type="email"]');
    var statusEl = form.querySelector(".waitlist-form-status");
    var submitBtn = form.querySelector('button[type="submit"]');
    if (!emailInput || !statusEl || !submitBtn) return;

    function setStatus(text, isError) {
      statusEl.textContent = text;
      statusEl.className = isError ? "waitlist-error" : "waitlist-success";
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = emailInput.value.trim();
      if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
        setStatus("A valid email is required.", true);
        return;
      }
      submitBtn.disabled = true;
      setStatus("Joining the waitlist…", false);
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          game: game,
          source: form.getAttribute("data-source") || ""
        })
      }).then(function (resp) {
        return resp.json().then(function (data) {
          return { status: resp.status, data: data };
        }).catch(function () {
          return { status: resp.status, data: null };
        });
      }).then(function (result) {
        var data = result.data || {};
        if (result.status === 200 && data.ok) {
          form.reset();
          setStatus(data.already
            ? "You are already on the waitlist for " + gameName + " — we will email you when it launches."
            : "Thank you — you are on the waitlist for " + gameName + ". We will email you when it launches.", false);
        } else if (result.status === 429) {
          setStatus("Too many signup attempts — please try again later.", true);
        } else if (result.status === 503) {
          setStatus("Signups are paused right now — please check back later.", true);
        } else if (data.error === "email") {
          setStatus("A valid email is required.", true);
        } else if (data.error === "game") {
          setStatus("That game is not on the waitlist yet.", true);
        } else {
          setStatus(SEND_FAILED, true);
        }
      }).catch(function () {
        setStatus(SEND_FAILED, true);
      }).finally(function () {
        submitBtn.disabled = false;
      });
    });
  });
});
