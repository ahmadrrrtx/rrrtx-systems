import { db } from "./db";
import { users } from "./schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

/**
 * Ops bootstrap (P6): creates the admin user only.
 *
 * The old services / pricing seeding is gone — those tables are dropped by
 * migration `0004_redesign_content.sql` and all public copy is compiled into
 * typed modules under `src/lib/` (edited with a deploy, not a seed).
 *
 * Run: npx tsx src/lib/seed.ts   (requires ADMIN_EMAIL + ADMIN_PASSWORD)
 */
async function seed() {
  console.log("Seeding database...");

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    if (adminPassword.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters");
    const existing = await db.select().from(users).where(eq(users.email, adminEmail));
    if (existing.length === 0) {
      const hash = await bcrypt.hash(adminPassword, 12);
      await db.insert(users).values({ email: adminEmail, passwordHash: hash, role: "admin" });
      console.log("Admin user created:", adminEmail);
    } else {
      console.log("Admin user already exists.");
    }
  } else {
    console.warn("Skipping admin seed: ADMIN_EMAIL and ADMIN_PASSWORD are not set.");
  }

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
