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
  // Create demo users with different roles
  const demoUsers = [
    {
      username: "owner",
      password: "ownerpassword",
      fullname: "Casino Owner",
      email: "owner@tmpay.com",
      contactNumber: "123-456-7890",
      teamName: "Management",
      role: "super_admin"
    },
    {
      username: "admin",
      password: "password",
      fullname: "Admin User",
      email: "admin@tmpay.com",
      contactNumber: "123-456-7891",
      teamName: "Management",
      role: "admin"
    },
    {
      username: "loader",
      password: "password",
      fullname: "Term Loader",
      email: "loader@tmpay.com",
      contactNumber: "123-456-7892",
      teamName: "Operations",
      role: "loader"
    },
    {
      username: "countrymanager",
      password: "password",
      fullname: "Country Manager",
      email: "country@tmpay.com",
      contactNumber: "123-456-7893",
      teamName: "Sales",
      role: "country_manager"
    },
    {
      username: "regionalmanager",
      password: "password",
      fullname: "Regional Manager",
      email: "regional@tmpay.com",
      contactNumber: "123-456-7894",
      teamName: "Sales",
      role: "regional_manager"
    },
    {
      username: "citymanager",
      password: "password",
      fullname: "City Manager",
      email: "city@tmpay.com",
      contactNumber: "123-456-7895",
      teamName: "Sales",
      role: "city_manager"
    },
    {
      username: "areamanager",
      password: "password",
      fullname: "Area Manager",
      email: "area@tmpay.com",
      contactNumber: "123-456-7896",
      teamName: "Sales",
      role: "area_manager"
    },
    {
      username: "agent",
      password: "password",
      fullname: "Agent User",
      email: "agent@tmpay.com",
      contactNumber: "123-456-7897",
      teamName: "Sales",
      role: "agent"
    },
    {
      username: "player",
      password: "password",
      fullname: "Player User",
      email: "player@tmpay.com",
      contactNumber: "123-456-7898",
      teamName: "Players",
      role: "player"
    },
  ];

  console.log("Creating demo users...");

  for (const user of demoUsers) {
    try {
      // Check if user already exists
      const existing = await db.select().from(users).where(u => u.username.equals(user.username));
      
      if (existing.length === 0) {
        // Create the user
        await db.insert(users).values({
          ...user,
          password: await hashPassword(user.password)
        });
        console.log(`Created ${user.role} user: ${user.username}`);
      } else {
        console.log(`User ${user.username} already exists, skipping...`);
      }
    } catch (error) {
      console.error(`Error creating user ${user.username}:`, error);
    }
  }

  console.log("Done creating demo users!");
  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});