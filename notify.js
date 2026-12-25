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
      msg(btn, "Notifications are blocked for shueldeal.com. Allow them in your browser's site settings, then tap the button again.");
      return;
    }
    (window.OneSignalDeferred = window.OneSignalDeferred || []).push(function (OneSignal) {
      if (OneSignal.Notifications && !OneSignal.Notifications.isPushSupported()) {
        msg(btn, "This browser can't receive notifications. Try Chrome, Safari or Firefox, and not a private window.");
        return;
      }
      if (OneSignal.User && OneSignal.User.PushSubscription && OneSignal.User.PushSubscription.optedIn) {
        msg(btn, "You're already subscribed. You'll get a notification for each new column.");
        return;
      }
      OneSignal.User.PushSubscription.addEventListener("change", function (e) {
        if (e.current && e.current.optedIn) msg(btn, "You're subscribed. You'll get a notification for each new column.");
      });
      OneSignal.Slidedown.promptPush({ force: true });
    });
  };
})();
