// Use a self-invoking function to avoid polluting the global scope
(function () {
  // --- Theme Toggle ---
  const themeToggleBtn = document.getElementById("theme-toggle");
  const html = document.documentElement;
  const sunIcon = document.getElementById("sun-icon");
  const moonIcon = document.getElementById("moon-icon");

  // On page load, check for a saved theme in local storage
  if (
    localStorage.theme === "dark" ||
    (!("theme" in localStorage) &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)
  ) {
    html.classList.add("dark");
    sunIcon.classList.add("hidden");
    moonIcon.classList.remove("hidden");
  } else {
    html.classList.remove("dark");
    sunIcon.classList.remove("hidden");
    moonIcon.classList.add("hidden");
  }

  themeToggleBtn.addEventListener("click", () => {
    // Toggle the 'dark' class on the HTML element
    html.classList.toggle("dark");

    // Update icons based on the current theme
    sunIcon.classList.toggle("hidden", html.classList.contains("dark"));
    moonIcon.classList.toggle("hidden", !html.classList.contains("dark"));

    // Save the theme preference to local storage
    if (html.classList.contains("dark")) {
      localStorage.theme = "dark";
    } else {
      localStorage.theme = "light";
    }
  });

  // --- Service Worker (Offline Ready) ---
  const statusIndicator = document.getElementById("offline-status");

  // Simple online/offline check using browser events.
  // A real Service Worker would require a separate file and registration.
  function updateOnlineStatus() {
    if (navigator.onLine) {
      statusIndicator.textContent = "Online";
      statusIndicator.classList.remove("bg-gray-500", "text-white");
      statusIndicator.classList.add("bg-green-500", "text-white");
    } else {
      statusIndicator.textContent = "Offline";
      statusIndicator.classList.remove("bg-green-500", "text-white");
      statusIndicator.classList.add("bg-gray-500", "text-white");
    }
  }

  // Listen for online/offline events
  window.addEventListener("online", updateOnlineStatus);
  window.addEventListener("offline", updateOnlineStatus);

  // Initial status check
  updateOnlineStatus();

  // --- Storage API (Local & Session) ---
  const userNameInput = document.getElementById("user-name");
  const sessionCounter = document.getElementById("session-counter");

  // Load name from Local Storage
  const savedName = localStorage.getItem("userName");
  if (savedName) {
    userNameInput.value = savedName;
  }

  // Save name to Local Storage on input
  userNameInput.addEventListener("input", (e) => {
    localStorage.setItem("userName", e.target.value);
  });

  // Handle Session Storage counter
  let visits = sessionStorage.getItem("sessionVisits");
  if (!visits) {
    visits = 0;
  }
  visits = parseInt(visits) + 1;
  sessionStorage.setItem("sessionVisits", visits);
  sessionCounter.textContent = visits;

  // --- Geolocation API ---
  const getLocationBtn = document.getElementById("get-location-btn");
  const locationDisplay = document.getElementById("location-display");

  getLocationBtn.addEventListener("click", () => {
    if ("geolocation" in navigator) {
      locationDisplay.textContent = "Getting your location...";
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          locationDisplay.innerHTML = `
                                <p><strong>Latitude:</strong> ${latitude.toFixed(
                                  4
                                )}</p>
                                <p><strong>Longitude:</strong> ${longitude.toFixed(
                                  4
                                )}</p>
                            `;
        },
        (error) => {
          locationDisplay.textContent = `Error: ${error.message}`;
        }
      );
    } else {
      locationDisplay.textContent =
        "Geolocation is not supported by your browser.";
    }
  });

  // --- Clipboard API ---
  const copyBtn = document.getElementById("copy-btn");
  const clipboardText = document.getElementById("clipboard-text");
  const messageBox = document.getElementById("message-box");

  function showMessage(message) {
    messageBox.textContent = message;
    messageBox.classList.add("show");
    setTimeout(() => {
      messageBox.classList.remove("show");
    }, 3000);
  }

  copyBtn.addEventListener("click", () => {
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(clipboardText.value)
        .then(() => {
          showMessage("Text copied to clipboard!");
        })
        .catch((err) => {
          showMessage("Failed to copy text.");
          console.error("Could not copy text: ", err);
        });
    } else {
      // Fallback for older browsers
      clipboardText.select();
      try {
        document.execCommand("copy");
        showMessage("Text copied to clipboard!");
      } catch (err) {
        showMessage("Failed to copy text.");
        console.error("Fallback failed: ", err);
      }
    }
  });

  // --- Notifications API ---
  const sendNotificationBtn = document.getElementById("send-notification-btn");

  sendNotificationBtn.addEventListener("click", () => {
    // First, check if notifications are supported
    if (!("Notification" in window)) {
      showMessage("This browser does not support desktop notifications.");
      return;
    }

    // Check if permission is already granted
    if (Notification.permission === "granted") {
      new Notification("Modern Web API Playground", {
        body: "This is a sample notification!",
        icon: "https://placehold.co/128x128/blue/white?text=API",
        vibrate: [200, 100, 200],
      });
    } else if (Notification.permission !== "denied") {
      // Request permission if not denied
      Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
          new Notification("Modern Web API Playground", {
            body: "Thanks for granting permission!",
            icon: "https://placehold.co/128x128/blue/white?text=API",
            vibrate: [200, 100, 200],
          });
        } else {
          showMessage("Notification permission was denied.");
        }
      });
    } else {
      showMessage(
        "Notification permission was denied. Please enable it in your browser settings."
      );
    }
  });
})();
