const crypto = require("crypto");

function json(statusCode, body) {
  return { statusCode, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" }, body: JSON.stringify(body) };
}
function validToken(event) {
  const token = (event.headers.authorization || event.headers.Authorization || "").replace(/^Bearer\s+/i, "");
  const parts = token.split(".");
  if (parts.length !== 3 || !process.env.MANAGER_SESSION_SECRET) return false;
  const unsigned = `${parts[0]}.${parts[1]}`;
  const expected = crypto.createHmac("sha256", process.env.MANAGER_SESSION_SECRET).update(unsigned).digest();
  let actual;
  try { actual = Buffer.from(parts[2], "base64url"); } catch { return false; }
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return false;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return payload.sub === "memberhub-manager" && payload.exp > Math.floor(Date.now() / 1000);
  } catch { return false; }
}
function config() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase server environment variables are not configured.");
  return { url: url.replace(/\/$/, ""), key };
}
async function rest(path, options = {}) {
  const { url, key } = config();
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!response.ok) throw new Error(data?.message || data?.hint || data?.details || `Database request failed (${response.status}).`);
  return data;
}
async function rpc(name, body) {
  return rest(`rpc/${name}`, { method: "POST", body: JSON.stringify(body) });
}
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> 5983a4df302ef65dce73ea9e1a08d1109b73818e
async function storageRequest(path, options = {}) {
  const { url, key } = config();
  const response = await fetch(`${url}/storage/v1/${path}`, {
    ...options,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      ...(options.headers || {})
    }
  });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!response.ok) throw new Error(data?.message || data?.error || `Storage request failed (${response.status}).`);
  return data;
}
function menuImagePublicUrl(path) {
  const { url } = config();
  return `${url}/storage/v1/object/public/menu-images/${path.split('/').map(encodeURIComponent).join('/')}`;
}
<<<<<<< HEAD
=======
=======
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
>>>>>>> 5983a4df302ef65dce73ea9e1a08d1109b73818e
exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { error: "Method not allowed." });
  if (!validToken(event)) return json(401, { error: "Manager session expired. Please log in again." });

  let body;
  try { body = JSON.parse(event.body || "{}"); } catch { return json(400, { error: "Invalid request." }); }

  try {
    switch (body.action) {
      case "dashboard": {
        const [members, accounts, vouchers, redemptions] = await Promise.all([
          rest("profiles?select=id,member_number,full_name,email,phone,age,created_at,point_accounts(balance)&order=created_at.desc"),
          rest("point_accounts?select=user_id,balance"),
          rest("vouchers?select=id,title,description,points_cost,quantity,expires_on,is_active&order=created_at.desc"),
          rest("redemptions?select=id,status,requested_at,user_id,voucher_id,profiles(full_name,member_number),vouchers(title,points_cost)&order=requested_at.asc")
        ]);
        const balanceByUser = new Map(accounts.map(a => [a.user_id, Number(a.balance || 0)]));
        const normalizedMembers = members.map(m => ({ ...m, balance: balanceByUser.get(m.id) || 0 }));
        const normalizedRedemptions = redemptions.map(r => ({
          ...r,
          member_name: r.profiles?.full_name,
          member_number: r.profiles?.member_number,
          voucher_title: r.vouchers?.title,
          points_cost: r.vouchers?.points_cost
        }));
        return json(200, { members: normalizedMembers, accounts, vouchers, redemptions: normalizedRedemptions });
      }
      case "create-voucher": {
        if (!body.title || !body.description || !Number.isInteger(body.cost) || body.cost < 1 ||
            !Number.isInteger(body.quantity) || body.quantity < 1 || !body.expiry ||
            body.expiry <= new Date().toISOString().slice(0,10)) {
          return json(400, { error: "Check voucher details. Expiry must be tomorrow or later." });
        }
        const rows = await rest("vouchers", {
          method: "POST",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify({
            title: body.title, description: body.description, points_cost: body.cost,
            quantity: body.quantity, expires_on: body.expiry, is_active: true, created_by: null
          })
        });
        return json(200, { voucher: rows?.[0] || null });
      }
      case "toggle-voucher": {
        if (!body.id || typeof body.active !== "boolean") return json(400, { error: "Invalid voucher update." });
        const rows = await rest(`vouchers?id=eq.${encodeURIComponent(body.id)}`, {
          method: "PATCH",
          headers: { Prefer: "return=representation" },
          body: JSON.stringify({ is_active: body.active })
        });
        return json(200, { voucher: rows?.[0] || null });
      }
      case "review-redemption": {
        if (!body.id || typeof body.approve !== "boolean") return json(400, { error: "Invalid redemption review." });
        const result = await rpc("manager_review_voucher_redemption", {
          p_redemption_id: body.id, p_approve: body.approve
        });
        return json(200, { result });
      }
      case "adjust-points": {
        if (!body.userId || !Number.isInteger(body.delta) || body.delta === 0 || !String(body.reason || "").trim()) {
          return json(400, { error: "Invalid points adjustment." });
        }
        const result = await rpc("manager_adjust_member_points", {
          p_user_id: body.userId, p_delta: body.delta, p_reason: String(body.reason).trim()
        });
        return json(200, { result });
      }
<<<<<<< HEAD
=======
<<<<<<< HEAD
>>>>>>> 5983a4df302ef65dce73ea9e1a08d1109b73818e
      case "menu-list": {
        const items = await rest("menu_items?select=id,name,description,category,price,image_url,is_available,sort_order,created_at,updated_at&order=sort_order.asc,created_at.desc");
        return json(200, { items });
      }
      case "save-menu-item": {
        const name = String(body.name || "").trim();
        const description = String(body.description || "").trim();
        const category = String(body.category || "").trim();
        const price = Number(body.price);
        const sortOrder = Number(body.sortOrder ?? 0);
        const imageUrl = body.imageUrl ? String(body.imageUrl) : null;
        if (!name || name.length > 100 || !category || category.length > 50 ||
            !Number.isFinite(price) || price < 0 || !Number.isInteger(sortOrder) ||
            description.length > 500 || (imageUrl && !imageUrl.startsWith(`${config().url}/storage/v1/object/public/menu-images/`))) {
          return json(400, { error: "Check the menu item details and image." });
        }
        const record = {
          name, description, category, price: Number(price.toFixed(2)),
          image_url: imageUrl, is_available: body.isAvailable !== false,
          sort_order: sortOrder, updated_at: new Date().toISOString()
        };
        const isUpdate = Boolean(body.id);
        const saved = await rest(isUpdate
          ? `menu_items?id=eq.${encodeURIComponent(body.id)}`
          : "menu_items", {
            method: isUpdate ? "PATCH" : "POST",
            headers: { Prefer: "return=representation" },
            body: JSON.stringify(record)
          });
        return json(200, { item: saved?.[0] || null });
      }
      case "delete-menu-item": {
        if (!body.id) return json(400, { error: "Menu item ID is required." });
        await rest(`menu_items?id=eq.${encodeURIComponent(body.id)}`, { method: "DELETE" });
        return json(200, { success: true });
      }
      case "upload-menu-image": {
        const match = String(body.dataUrl || "").match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
        if (!match) return json(400, { error: "Choose a JPG, PNG or WEBP image." });
        const mimeType = match[1];
        const bytes = Buffer.from(match[2], "base64");
        if (!bytes.length || bytes.length > 3.5 * 1024 * 1024) {
          return json(400, { error: "Image must be smaller than 3.5 MB." });
        }
        const extension = mimeType === "image/jpeg" ? "jpg" : mimeType.split('/')[1];
        const objectPath = `menu/${crypto.randomUUID()}.${extension}`;
        await storageRequest(`object/menu-images/${objectPath}`, {
          method: "POST",
          headers: { "Content-Type": mimeType, "x-upsert": "false" },
          body: bytes
        });
        return json(200, { imageUrl: menuImagePublicUrl(objectPath) });
      }
<<<<<<< HEAD
=======
=======
>>>>>>> f9582caff4823605aaa5d48cba2dca64cc6598a7
>>>>>>> 5983a4df302ef65dce73ea9e1a08d1109b73818e
      default:
        return json(400, { error: "Unknown manager action." });
    }
  } catch (error) {
    console.error("Manager API error:", error);
    return json(500, { error: error.message || "Manager operation failed." });
  }
};
