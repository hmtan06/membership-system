const crypto = require("crypto");

function json(statusCode, body) {
  return { statusCode, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }, body: JSON.stringify(body) };
}
function safeEqual(a, b) {
  const left = Buffer.from(String(a || ""));
  const right = Buffer.from(String(b || ""));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}
function makeToken() {
  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(JSON.stringify({ sub: "memberhub-manager", iat: now, exp: now + 8 * 60 * 60 })).toString("base64url");
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const unsigned = `${header}.${payload}`;
  const signature = crypto.createHmac("sha256", process.env.MANAGER_SESSION_SECRET).update(unsigned).digest("base64url");
  return `${unsigned}.${signature}`;
}
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed." });
  const usernameExpected = process.env.MANAGER_USERNAME;
  const passwordExpected = process.env.MANAGER_PASSWORD;
  const secret = process.env.MANAGER_SESSION_SECRET;
  if (!usernameExpected || !passwordExpected || !secret) {
    return json(500, { error: "Manager login is not configured. Set the Netlify environment variables." });
  }
  let body;
  try { body = JSON.parse(event.body || "{}"); } catch { return json(400, { error: "Invalid request." }); }
  if (!safeEqual(body.username, usernameExpected) || !safeEqual(body.password, passwordExpected)) {
    return json(401, { error: "Username or password is incorrect." });
  }
  return json(200, { token: makeToken() });
};
