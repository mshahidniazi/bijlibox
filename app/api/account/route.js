import { api, body, str, need, fail, isPhone } from "@/lib/http";
import { mutate } from "@/lib/db";
import { requireUser, startSession, safeUser } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";

export const PATCH = api(async (req) => {
  const me = await requireUser();
  const data = await body(req);
  const user = mutate((db) => {
    const u = db.users.find((x) => x.id === me.id);
    if (data.action === "profile") {
      need(data, { name: "Full name" });
      if (str(data.phone) && !isPhone(str(data.phone))) fail("Enter a valid phone number");
      u.name = str(data.name, 80); u.phone = str(data.phone, 20);
    } else if (data.action === "password") {
      if (!verifyPassword(String(data.current || ""), u.password)) fail("Current password is incorrect");
      if (String(data.password || "").length < 8) fail("New password must be at least 8 characters");
      u.password = hashPassword(String(data.password));
    } else if (data.action === "addAddress") {
      need(data, { address: "Address", city: "City" });
      if (u.addresses.length >= 5) fail("You can save up to 5 addresses");
      u.addresses.push({ id: "a" + Date.now(), label: str(data.label, 30) || "Home", address: str(data.address, 250), city: str(data.city, 60) });
    } else if (data.action === "removeAddress") {
      u.addresses = u.addresses.filter((a) => a.id !== data.id);
    } else fail("Unknown action");
    return u;
  });
  if (data.action === "password") await startSession(user, true);
  return { user: safeUser(user) };
});
