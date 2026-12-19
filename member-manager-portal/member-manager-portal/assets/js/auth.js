/*
 * Demo-only sign-in and role checks.
 * Real authentication must be handled by a secure backend.
 */

const Auth = {
  getSession() {
    return Database.read("mh_session", null);
  },

  setSession(session) {
    Database.write("mh_session", session);
  },

  logout() {
    localStorage.removeItem("mh_session");
    window.location.href = "../index.html";
  },

  requireRole(role) {
    const session = this.getSession();

    if (!session || session.role !== role) {
      window.location.href = "login.html";
      return null;
    }

    if (role === "member") {
      const member = Database.getMembers().find(
        (item) => item.id === session.memberId
      );

      if (!member) {
        this.logout();
        return null;
      }

      return member;
    }

    return true;
  },

  bindMemberLogin() {
    const form = document.getElementById("memberLoginForm");
    const message = document.getElementById("loginMessage");

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const email = document.getElementById("email").value.trim().toLowerCase();
      const password = document.getElementById("password").value;

      const member = Database.getMembers().find((item) => {
        return item.email.toLowerCase() === email && item.password === password;
      });

      if (!member) {
        message.textContent = "Email or password is incorrect.";
        message.className = "message error";
        return;
      }

      this.setSession({ role: "member", memberId: member.id });
      window.location.href = "index.html";
    });
  },

  bindMemberRegister() {
    const form = document.getElementById("memberRegisterForm");
    const message = document.getElementById("registerMessage");

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = document.getElementById("name").value.trim();
      const email = document.getElementById("email").value.trim().toLowerCase();
      const phone = document.getElementById("phone").value.trim();
      const age = Number(document.getElementById("age").value);
      const password = document.getElementById("password").value;
      const confirmPassword = document.getElementById("confirmPassword").value;

      if (!Number.isInteger(age) || age < 18 || age > 120) {
        message.textContent = "You must enter a valid age of 18 or above.";
        message.className = "message error";
        return;
      }
      if (password.length < 8) {
        message.textContent = "Password must contain at least 8 characters.";
        message.className = "message error";
        return;
      }
      if (password !== confirmPassword) {
        message.textContent = "Passwords do not match.";
        message.className = "message error";
        return;
      }

      const members = Database.getMembers();
      if (members.some((item) => item.email.toLowerCase() === email)) {
        message.textContent = "This email is already registered. Please log in.";
        message.className = "message error";
        return;
      }

      const newMember = {
        id: Database.newId("MH"), name, email, phone, age, password, points: 0
      };
      members.push(newMember);
      Database.saveMembers(members);
      this.setSession({ role: "member", memberId: newMember.id });
      window.location.href = "index.html";
    });
  },

  bindMemberForgotPassword() {
    const form = document.getElementById("memberForgotPasswordForm");
    const message = document.getElementById("forgotPasswordMessage");

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const email = document.getElementById("email").value.trim().toLowerCase();
      const phone = document.getElementById("phone").value.trim().replace(/\s+/g, "");
      const age = Number(document.getElementById("age").value);
      const newPassword = document.getElementById("newPassword").value;
      const confirmPassword = document.getElementById("confirmPassword").value;

      if (newPassword.length < 8) {
        message.textContent = "New password must contain at least 8 characters.";
        message.className = "message error";
        return;
      }

      if (newPassword !== confirmPassword) {
        message.textContent = "The passwords do not match.";
        message.className = "message error";
        return;
      }

      const members = Database.getMembers();
      const member = members.find((item) => {
        const savedPhone = String(item.phone || "").trim().replace(/\s+/g, "");
        return item.email.toLowerCase() === email && savedPhone === phone && Number(item.age) === age;
      });

      if (!member) {
        message.textContent = "The details do not match a registered member account.";
        message.className = "message error";
        return;
      }

      member.password = newPassword;
      Database.saveMembers(members);
      message.textContent = "Your password has been reset. You can now sign in.";
      message.className = "message success";
      form.reset();
      window.setTimeout(() => {
        window.location.href = "login.html";
      }, 1200);
    });
  },

  bindManagerLogin() {
    const form = document.getElementById("managerLoginForm");
    const message = document.getElementById("loginMessage");

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const username = document.getElementById("username").value.trim();
      const password = document.getElementById("password").value;

      if (username !== "manager" || password !== "admin123") {
        message.textContent = "Username or password is incorrect.";
        message.className = "message error";
        return;
      }

      this.setSession({ role: "manager" });
      window.location.href = "index.html";
    });
  }
};
