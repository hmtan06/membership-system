const Auth = {
  INACTIVITY_LIMIT: 5 * 60 * 1000,
  activityTimer: null,

  async currentUser() {
    const { data: { user }, error } = await supabaseClient.auth.getUser();
    if (error) return null;
    return user;
  },

  async requireRole(role) {
    const user = await this.currentUser();
    if (!user) {
      window.location.href = role === "manager" ? "login.html" : "login.html";
      return null;
    }
    if (role === "manager") {
      const { data, error } = await supabaseClient.from("manager_roles")
        .select("user_id,is_active").eq("user_id", user.id).eq("is_active", true).maybeSingle();
      if (error || !data) {
        alert("This account is not authorised as a store manager.");
        await supabaseClient.auth.signOut();
        window.location.href = "login.html";
        return null;
      }
      return user;
    }
    return user;
  },

  startSessionMonitor() {
    let lastActivity = Date.now();
    const update = () => { lastActivity = Date.now(); };
    ["click", "keydown", "mousemove", "mousedown", "touchstart", "scroll", "input"].forEach(type =>
      document.addEventListener(type, update, { passive: true }));
    this.activityTimer = window.setInterval(async () => {
      if (Date.now() - lastActivity >= this.INACTIVITY_LIMIT) {
        window.clearInterval(this.activityTimer);
        await supabaseClient.auth.signOut();
        window.location.href = "../index.html";
      }
    }, 1000);
  },

  async logout() {
    await supabaseClient.auth.signOut();
    window.location.href = "../index.html";
  },

  bindMemberLogin() {
    const form = document.getElementById("memberLoginForm");
    const message = document.getElementById("loginMessage");
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const email = document.getElementById("email").value.trim().toLowerCase();
      const password = document.getElementById("password").value;
      const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (error) { message.textContent = "Email or password is incorrect."; message.className = "message error"; return; }
      window.location.href = "index.html";
    });
  },

  bindMemberRegister() {
    const form = document.getElementById("memberRegisterForm");
    const message = document.getElementById("registerMessage");
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim().toLowerCase();
      const phone = document.getElementById("phone").value.trim();
      const birthDate = document.getElementById("birthDate").value;
      const password = document.getElementById("password").value;
      const confirmPassword = document.getElementById("confirmPassword").value;
      const age = calculateAge(birthDate);
      if (!birthDate || age === null || age < 0) { message.textContent = "Please enter a valid date of birth that is not in the future."; message.className = "message error"; return; }
      if (password.length < 8 || password !== confirmPassword) { message.textContent = password.length < 8 ? "Password must contain at least 8 characters." : "Passwords do not match."; message.className = "message error"; return; }
      const { data, error } = await supabaseClient.auth.signUp({
        email, password,
        options: { data: { full_name: name, phone, date_of_birth: birthDate } }
      });
      if (error) { message.textContent = error.message; message.className = "message error"; return; }
      if (!data.session) {
        message.textContent = "Registration received. Please check your email to confirm your account, then sign in.";
        message.className = "message success";
        form.reset();
        return;
      }
      window.location.href = "index.html";
    });
  },

  bindMemberForgotPassword() {
    const form = document.getElementById("memberForgotPasswordForm");
    const message = document.getElementById("forgotPasswordMessage");
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const email = document.getElementById("email").value.trim().toLowerCase();
      const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}${window.location.pathname.replace("forgot-password.html", "reset-password.html")}`
      });
      message.textContent = error ? error.message : "If this email is registered, a password reset link has been sent.";
      message.className = error ? "message error" : "message success";
    });
  },

  bindMemberPasswordUpdate() {
    const form = document.getElementById("memberPasswordUpdateForm");
    const message = document.getElementById("passwordUpdateMessage");
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const password = document.getElementById("newPassword").value;
      const confirm = document.getElementById("confirmPassword").value;
      if (password.length < 8 || password !== confirm) { message.textContent = password.length < 8 ? "Password must contain at least 8 characters." : "Passwords do not match."; message.className = "message error"; return; }
      const { error } = await supabaseClient.auth.updateUser({ password });
      message.textContent = error ? error.message : "Password updated. You can now sign in.";
      message.className = error ? "message error" : "message success";
      if (!error) setTimeout(() => window.location.href = "login.html", 1200);
    });
  },

  bindManagerLogin() {
    const form = document.getElementById("managerLoginForm");
    const message = document.getElementById("loginMessage");
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const email = document.getElementById("email").value.trim().toLowerCase();
      const password = document.getElementById("password").value;
      const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (error) { message.textContent = "Email or password is incorrect."; message.className = "message error"; return; }
      const { data: { user } } = await supabaseClient.auth.getUser();
      const { data: role } = await supabaseClient.from("manager_roles").select("is_active").eq("user_id", user.id).eq("is_active", true).maybeSingle();
      if (!role) { await supabaseClient.auth.signOut(); message.textContent = "This account is not authorised as a manager."; message.className = "message error"; return; }
      window.location.href = "index.html";
    });
  }
};

function calculateAge(dateString) {
  if (!dateString) return null;
  const dob = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  if (today.getMonth() < dob.getMonth() || (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate())) age--;
  return age;
}
