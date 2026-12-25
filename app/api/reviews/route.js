import { api, body, str, fail } from "@/lib/http";
import { mutate, nextId } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export const POST = api(async (req) => {
  const user = await requireUser();
  const d = await body(req);
  const rating = Math.round(Number(d.rating));
  if (!(rating >= 1 && rating <= 5)) fail("Choose a rating from 1 to 5");
  if (str(d.comment).length < 3) fail("Write a short comment");
  mutate((db) => {
    if (!db.products.some((p) => p.id === d.productId)) fail("Product not found", 404);
    if (db.reviews.some((r) => r.productId === d.productId && r.userId === user.id)) fail("You have already reviewed this product", 409);
    db.reviews.unshift({ id: nextId(db, "review"), productId: d.productId, userId: user.id, name: user.name, rating, comment: str(d.comment, 500), approved: false, createdAt: new Date().toISOString() });
  });
  return { message: "Thank you! Your review will appear after approval." };
});
