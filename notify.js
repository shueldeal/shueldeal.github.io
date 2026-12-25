// "Turn on notifications" button: subscribes readers through OneSignal,
// and explains what to do where the browser can't subscribe (iPhone Safari tabs, private mode, blocked).
(function () {
  function msg(btn, text) {
    var p = btn.parentNode.querySelector(".notify-msg");
    if (!p) {
      p = document.createElement("p");
      p.className = "notify-msg";
      p.setAttribute("role", "status");
      p.style.cssText = "margin:12px auto 0;max-width:460px;font:600 14px system-ui,-apple-system,sans-serif;color:var(--red,#7A1F2B)";
      btn.insertAdjacentElement("afterend", p);
    }
    p.textContent = text;
  }

  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var isStandalone = window.navigator.standalone === true ||
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);

  var BLOCKED = "Notifications are blocked for shueldeal.com. Allow them in your browser's site settings, then tap the button again.";
  var FAILED = "That didn't work. An ad blocker or a private window may be stopping it. Turn it off for shueldeal.com, reload the page and try again.";

  // Permission is given: register this device with OneSignal and wait until it is confirmed.
  function subscribe(btn) {
    msg(btn, "Turning on notifications...");
    (window.OneSignalDeferred = window.OneSignalDeferred || []).push(function (OneSignal) {
      return OneSignal.User.PushSubscription.optIn();
    });
    var tries = 0;
    var timer = setInterval(function () {
      var sub = window.OneSignal && window.OneSignal.User && window.OneSignal.User.PushSubscription;
      if (sub && sub.optedIn && sub.id) {
        clearInterval(timer);
        msg(btn, "You're subscribed. You'll get a notification for each new column.");
      } else if (++tries === 20) { // 10 seconds: OneSignal is there but slow, or was never loaded
        if (sub) msg(btn, "Almost there. The first time can take up to a minute, so keep this page open.");
        else { clearInterval(timer); msg(btn, FAILED); }
      } else if (tries >= 180) { // 90 seconds
        clearInterval(timer);
        msg(btn, "This is taking longer than usual. Reload the page and tap the button again to check.");
      }
    }, 500);
  }

  window.shuelNotify = function (btn) {
    if (isIOS && !isStandalone) {
      msg(btn, "On iPhone, notifications only work from the Shueldeal app: tap Share, then Add to Home Screen, open Shueldeal from your home screen and tap this button again.");
      return;
    }
    if (!("Notification" in window) || !("serviceWorker" in navigator)) {
      msg(btn, "This browser can't receive notifications. Try Chrome, Safari or Firefox, and not a private window.");
      return;
    }
    if (Notification.permission === "denied") {
      msg(btn, BLOCKED);
      return;
    }
    if (Notification.permission === "granted") {
      subscribe(btn);
      return;
    }
    // Ask straight from the click: Safari and Firefox refuse the question if it comes later.
    msg(btn, "Your browser is asking for permission: choose Allow. If you see no question, look for a small bell in the address bar.");
    var done = false;
    function answered(permission) {
      if (done) return;
      done = true;
      if (permission === "granted") subscribe(btn);
      else if (permission === "denied") msg(btn, BLOCKED);
      else msg(btn, "Notifications are still off. Tap the button again and choose Allow.");
    }
    try {
      var asked = Notification.requestPermission(answered); // old browsers use the callback
      if (asked && asked.then) asked.then(answered, function () { answered(Notification.permission); });
    } catch (e) {
      answered(Notification.permission);
    }
  };
})();
