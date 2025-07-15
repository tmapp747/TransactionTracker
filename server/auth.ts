import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { insertUserSchema, User as SelectUser } from "@shared/schema";
import { z } from "zod";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

export function setupAuth(app: Express) {
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "tmpay-transaction-manager-secret",
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user || !(await comparePasswords(password, user.password))) {
          return done(null, false);
        } else {
          return done(null, user);
        }
      } catch (error) {
        console.error("Authentication error:", error);
        return done(error);
      }
    }),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      if (!user) {
        return done(null, false);
      }
      done(null, user);
    } catch (error) {
      console.error("User deserialization error:", error);
      done(error);
    }
  });

  app.post("/api/register", async (req, res, next) => {
    try {
      // Create a registration schema that extends the insert schema
      const registerSchema = insertUserSchema.extend({
        confirmPassword: z.string(),
        hierarchyInfo: z.object({
          casinoClientId: z.string(),
          parentClientId: z.string().nullable().optional(),
          hierarchyPath: z.string().nullable().optional(),
          isAgent: z.boolean().default(false),
          managerUsername: z.string(),
          managerRole: z.string(),
          authToken: z.string().nullable().optional(),
        }).optional(),
      }).refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
      });

      const userData = registerSchema.parse(req.body);
      
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      // Check if we need to enforce upline registration
      // This data comes from the req.body.hierarchyData object set in the verifyHierarchy middleware
      if (req.body.hierarchyData && req.body.hierarchyData.parentUsername) {
        // Skip this check for direct children of our main manager accounts
        const isUnderMainManager = ["Bossmarc747", "Teammarc", "Marcthepogi"].includes(req.body.hierarchyData.parentUsername);
        
        if (!isUnderMainManager && userData.role !== "player") {
          // For all other users, check if their direct upline is registered in our system
          const parentUser = await storage.getUserByUsername(req.body.hierarchyData.parentUsername);
          
          if (!parentUser) {
            return res.status(400).json({
              message: `Your upline "${req.body.hierarchyData.parentUsername}" must register first before you can register. Please contact them to complete registration.`,
              error: "upline_not_registered"
            });
          }
          
          // Optionally check if the upline is approved
          if (!parentUser.isApproved) {
            return res.status(400).json({
              message: `Your upline "${req.body.hierarchyData.parentUsername}" has registered but is pending approval. Please wait until their account is approved before registering.`,
              error: "upline_not_approved"
            });
          }
        }
      }

      // Create the user
      const user = await storage.createUser({
        ...userData,
        password: await hashPassword(userData.password),
      });
      
      // Store hierarchy information if available
      if (userData.hierarchyInfo) {
        try {
          const hierarchyInfo = await storage.createHierarchyInfo({
            userId: user.id,
            casinoClientId: userData.hierarchyInfo.casinoClientId,
            parentClientId: userData.hierarchyInfo.parentClientId || null,
            hierarchyPath: userData.hierarchyInfo.hierarchyPath || null,
            isAgent: userData.hierarchyInfo.isAgent,
            managerUsername: userData.hierarchyInfo.managerUsername,
            managerRole: userData.hierarchyInfo.managerRole,
            authToken: userData.hierarchyInfo.authToken || null,
          });
          
          console.log(`Stored hierarchy info for user ${user.username}:`, hierarchyInfo);
          
          // If the user has a parent, create the hierarchy relationship
          if (userData.hierarchyInfo.parentClientId) {
            try {
              // Find users with hierarchy info
              const allUsers = await storage.getAllUsers();
              const usersWithHierarchy = [];
              
              for (const u of allUsers) {
                const hierarchyInfo = await storage.getUserHierarchyInfo(u.id);
                if (hierarchyInfo) {
                  usersWithHierarchy.push({
                    user: u,
                    hierarchyInfo
                  });
                }
              }
              
              // Find parent by casino client ID
              const parentInfo = usersWithHierarchy.find(
                info => info.hierarchyInfo.casinoClientId === userData.hierarchyInfo?.parentClientId
              );
              
              if (parentInfo) {
                await storage.createHierarchyRelationship({
                  userId: user.id,
                  uplineUserId: parentInfo.user.id,
                  relationshipLevel: 1, // Direct parent
                  rebateSharePercentage: null,
                });
              }
            } catch (error) {
              console.error("Error creating hierarchy relationship:", error);
            }
          }
        } catch (error) {
          console.error("Error storing hierarchy information:", error);
          // Continue with registration even if hierarchy storage fails
        }
      }
      
      // Remove confirmPassword field before login
      delete req.body.confirmPassword;

      req.login(user, (err) => {
        if (err) return next(err);
        res.status(201).json(user);
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.format() });
      } else {
        res.status(500).json({ message: "Registration failed", error });
      }
    }
  });

  app.post("/api/login", (req, res, next) => {
    passport.authenticate("local", (err: Error | null, user: SelectUser | false, info: { message: string } | undefined) => {
      if (err) {
        return next(err);
      }
      
      if (!user) {
        return res.status(401).json({ message: "Invalid username or password" });
      }
      
      req.login(user, (err: Error | null) => {
        if (err) {
          return next(err);
        }
        return res.status(200).json(user);
      });
    })(req, res, next);
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    res.json(req.user);
  });
}
