const Auth = {
  INACTIVITY_LIMIT: 5 * 60 * 1000,
  activityTimer: null,

  async currentUser() {
    const { data: { user }, error } = await supabaseClient.auth.getUser();
    if (error) return null;
    return user;
  },
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD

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
=======
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
>>>>>>> 5983a4df302ef65dce73ea9e1a08d1109b73818e
  async requireRole(role) {
    // Supabase Auth is for member accounts only. Managers use the separate
    // username/password portal backed by Netlify Functions.
    if (role === "manager") throw new Error("Use the manager username/password portal.");
    const user = await this.currentUser();
    if (!user) { window.location.href = "login.html"; return null; }
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
>>>>>>> 7251fae (1)
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
>>>>>>> 5983a4df302ef65dce73ea9e1a08d1109b73818e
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
<<<<<<< HEAD
    const submitButton = form.querySelector('button[type="submit"]');

=======
<<<<<<< HEAD
    const submitButton = form.querySelector('button[type="submit"]');

=======
<<<<<<< HEAD
=======
    const submitButton = form.querySelector('button[type="submit"]');

>>>>>>> 7251fae (1)
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
>>>>>>> 5983a4df302ef65dce73ea9e1a08d1109b73818e
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const email = document.getElementById("email").value.trim().toLowerCase();
      const password = document.getElementById("password").value;
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
      const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
      if (error) { message.textContent = "Email or password is incorrect."; message.className = "message error"; return; }
      window.location.href = "index.html";
=======
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
>>>>>>> 5983a4df302ef65dce73ea9e1a08d1109b73818e

      message.textContent = "";
      submitButton.disabled = true;

      try {
        const { error } = await supabaseClient.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.href = "index.html";
      } catch (error) {
        console.error("Member login error:", error);
        message.textContent = error.message === "Email not confirmed"
          ? "Please confirm your email address using the link sent to your inbox before logging in."
          : "Email or password is incorrect. Please check your details and try again.";
        message.className = "message error";
      } finally {
        submitButton.disabled = false;
      }
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
>>>>>>> 7251fae (1)
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
>>>>>>> 5983a4df302ef65dce73ea9e1a08d1109b73818e
    });
  },

  bindMemberRegister() {
    const form = document.getElementById("memberRegisterForm");
    const message = document.getElementById("registerMessage");
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
    form.addEventListener("submit", async event => {
      event.preventDefault();
=======
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
>>>>>>> 5983a4df302ef65dce73ea9e1a08d1109b73818e
    const submitButton = form.querySelector('button[type="submit"]');

    form.addEventListener("submit", async event => {
      event.preventDefault();

<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
>>>>>>> 7251fae (1)
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
>>>>>>> 5983a4df302ef65dce73ea9e1a08d1109b73818e
      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim().toLowerCase();
      const phone = document.getElementById("phone").value.trim();
      const ageInput = document.getElementById("age").value;
      const age = Number(ageInput);
      const password = document.getElementById("password").value;
      const confirmPassword = document.getElementById("confirmPassword").value;
<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
<<<<<<< HEAD
      if (ageInput === "" || !Number.isInteger(age) || age < 0 || age > 150) { message.textContent = "Please enter a valid age from 0 to 150."; message.className = "message error"; return; }
      if (password.length < 8 || password !== confirmPassword) { message.textContent = password.length < 8 ? "Password must contain at least 8 characters." : "Passwords do not match."; message.className = "message error"; return; }
      const { data, error } = await supabaseClient.auth.signUp({
        email, password,
        options: { data: { full_name: name, phone, age } }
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
=======
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
>>>>>>> 5983a4df302ef65dce73ea9e1a08d1109b73818e

      if (!name || !email || !phone) {
        message.textContent = "Please complete all required fields.";
        message.className = "message error";
        return;
      }
      if (ageInput === "" || !Number.isInteger(age) || age < 0 || age > 150) {
        message.textContent = "Please enter a valid age from 0 to 150.";
        message.className = "message error";
        return;
      }
      if (password.length < 8 || password !== confirmPassword) {
        message.textContent = password.length < 8
          ? "Password must contain at least 8 characters."
          : "Passwords do not match.";
        message.className = "message error";
        return;
      }

      submitButton.disabled = true;
      message.textContent = "Creating your membership account...";
      message.className = "message";

      try {
        const { data, error } = await supabaseClient.auth.signUp({
          email,
          password,
          options: { data: { full_name: name, phone, age } }
        });

        if (error) throw error;

        // With Supabase Email Confirmations disabled, signup returns a session
        // and the database trigger creates the profile and points account.
        if (!data.session) {
          message.textContent =
            "Your account was created, but automatic login is not enabled. In Supabase, turn OFF Authentication > Sign In / Providers > Email > Confirm email, then try registering again.";
          message.className = "message error";
          return;
        }

        window.location.href = "index.html";
      } catch (error) {
        console.error("Member registration error:", error);
        message.textContent = error.message || "Registration failed. Please try again.";
        message.className = "message error";
      } finally {
        submitButton.disabled = false;
      }
    });
  },

bindMemberForgotPassword() {
  const form = document.getElementById("memberForgotPasswordForm");
  const message = document.getElementById("forgotPasswordMessage");
  const submitButton = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value
      .trim()
      .toLowerCase();

    const newPassword = document.getElementById("newPassword").value;

    if (!email) {
      message.textContent = "Please enter your registered email.";
      message.className = "message error";
      return;
    }

    if (newPassword.length < 8) {
      message.textContent = "Password must contain at least 8 characters.";
      message.className = "message error";
      return;
    }

    submitButton.disabled = true;

    try {
      // Check whether the member has a valid recovery session.
      const { data: { session }, error: sessionError } =
        await supabaseClient.auth.getSession();

      if (sessionError) throw sessionError;

      // No recovery session: send a verification email.
      if (!session) {
        const resetUrl = new URL(
          "forgot-password.html",
          window.location.href
        ).toString();

        const { error } =
          await supabaseClient.auth.resetPasswordForEmail(email, {
            redirectTo: resetUrl
          });

        if (error) throw error;

        message.textContent =
          "If this email is registered, a recovery link has been sent. Please check your inbox and open the link before submitting your new password.";

        message.className = "message success";
        return;
      }

      // Verify that the recovery session belongs to the entered email.
      if (session.user.email?.toLowerCase() !== email) {
        message.textContent =
          "The email does not match the verified account.";

        message.className = "message error";
        return;
      }

      // Update the password after email verification.
      const { error } = await supabaseClient.auth.updateUser({
        password: newPassword
      });

      if (error) throw error;

      alert("Password changed successfully! Please log in again.");

      await supabaseClient.auth.signOut();

      window.location.href = "login.html";

      form.reset();

      setTimeout(() => {
        window.location.href = "login.html";
      }, 1500);

    } catch (error) {
      console.error("Password reset error:", error);

      message.textContent =
        error.message || "Unable to reset password. Please try again.";

      message.className = "message error";

    } finally {
      submitButton.disabled = false;
    }
  });
},

<<<<<<< HEAD
=======
<<<<<<< HEAD
=======
>>>>>>> 7251fae (1)
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
>>>>>>> 5983a4df302ef65dce73ea9e1a08d1109b73818e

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

<<<<<<< HEAD

=======
<<<<<<< HEAD

=======
<<<<<<< HEAD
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
=======

>>>>>>> 7251fae (1)
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
>>>>>>> 5983a4df302ef65dce73ea9e1a08d1109b73818e
};

