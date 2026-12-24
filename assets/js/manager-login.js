const form = document.getElementById("managerLoginForm");
const message = document.getElementById("loginMessage");
const submitButton = form.querySelector('button[type="submit"]');

form.addEventListener("submit", async event => {
  event.preventDefault();
  message.textContent = "";
  submitButton.disabled = true;

  try {
    const response = await fetch("/.netlify/functions/manager-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: document.getElementById("username").value.trim(),
        password: document.getElementById("password").value
      })
    });

    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Username or password is incorrect.");

    sessionStorage.setItem("memberhub_manager_token", result.token);
    window.location.href = "index.html";
  } catch (error) {
    console.error("Manager login error:", error);
    message.textContent = error.message || "Unable to sign in. Please try again.";
    message.className = "message error";
  } finally {
    submitButton.disabled = false;
  }
});
