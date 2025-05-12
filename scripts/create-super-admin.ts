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
    // Check if super admin user already exists
    const [existingSuperAdmin] = await db
      .select()
      .from(users)
      .where(eq(users.role, "super_admin"));
    
    if (existingSuperAdmin) {
      console.log("Super admin already exists:", existingSuperAdmin.username);
      process.exit(0);
    }
    
    // Create super admin user
    const hashedPassword = await hashPassword("ownerpassword");
    
    const [superAdmin] = await db.insert(users).values({
      username: "owner",
      password: hashedPassword,
      fullname: "Casino Owner",
      email: "owner@tmpay.com",
      contactNumber: "123-456-7890",
      teamName: "TMPay Ownership",
      role: "super_admin",
      createdAt: new Date()
    }).returning();
    
    console.log("Created super admin user:", superAdmin);
  } catch (error) {
    console.error("Error:", error);
  } finally {
    process.exit(0);
  }
}

main();