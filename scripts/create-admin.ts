import { db } from "../server/db";
import { users } from "../shared/schema";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function main() {
  try {
    // Check if admin user already exists
    const existingUsers = await db.select().from(users);
    console.log("Existing users:", existingUsers.length);
    
    if (existingUsers.length === 0) {
      const hashedPassword = await hashPassword("password");
      
      // Create initial admin user
      const [adminUser] = await db.insert(users).values({
        username: "admin",
        password: hashedPassword,
        fullname: "System Admin",
        email: "admin@tmpay.com",
        contactNumber: "123-456-7890",
        teamName: "TMPay Admin",
        role: "admin",
        createdAt: new Date()
      }).returning();
      
      console.log("Created admin user:", adminUser);
    } else {
      console.log("Users already exist in the database");
    }
  } catch (error) {
    console.error("Error:", error);
  } finally {
    process.exit(0);
  }
}

main();