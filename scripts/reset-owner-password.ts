import { db } from "../server/db";
import { users } from "../shared/schema";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";
import { eq } from "drizzle-orm";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function main() {
  try {
    // Get owner user
    const [owner] = await db
      .select()
      .from(users)
      .where(eq(users.username, "owner"));
    
    if (!owner) {
      console.log("Owner user not found");
      process.exit(1);
    }
    
    // Update password to TMpay@2025
    const hashedPassword = await hashPassword("TMpay@2025");
    
    await db.update(users)
      .set({ password: hashedPassword })
      .where(eq(users.id, owner.id));
    
    console.log("Owner password reset to TMpay@2025");
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

main().then(() => process.exit(0));