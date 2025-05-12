import { Request, Response, NextFunction } from "express";

// Define the hierarchy manager accounts
export interface ManagerAccount {
  role: string;
  username: string;
  displayName: string;
  authToken: string;
}

// Define the manager accounts
export const managerAccounts: ManagerAccount[] = [
  {
    role: "country_manager",
    username: "Bossmarc747",
    displayName: "Country Manager",
    authToken: process.env.COUNTRY_MANAGER_TOKEN || ""
  },
  {
    role: "regional_manager",
    username: "Teammarc",
    displayName: "Regional Manager",
    authToken: process.env.REGIONAL_MANAGER_TOKEN || ""
  },
  {
    role: "city_manager",
    username: "Marcthepogi",
    displayName: "City Manager",
    authToken: process.env.CITY_MANAGER_TOKEN || ""
  }
];

type HierarchyNode = {
  id: number;
  clientId: string;
  username: string;
  parentClientId: string | null;
};

type HierarchyResponse = {
  hierarchy: HierarchyNode[];
  user: HierarchyNode;
  status: number;
  message: string;
};

const API_BASE_URL = "https://bridge.747lc.com/Default";

// Function to get the full hierarchy for a username
export async function getHierarchy(
  username: string, 
  isAgent: boolean, 
  authToken: string, 
  managerAccount?: string
): Promise<HierarchyResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/GetHierarchy?username=${encodeURIComponent(username)}&isAgent=${isAgent}`,
      {
        method: "GET",
        headers: {
          accept: "text/plain",
          authToken: authToken,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Casino API error: ${response.status} ${errorText}`);
    }

    return await response.json() as HierarchyResponse;
  } catch (error) {
    console.error("Error fetching hierarchy:", error);
    throw error;
  }
}

// Function to get hierarchy using one of the manager accounts
export async function getHierarchyWithManager(
  username: string, 
  isAgent: boolean,
  managerRole?: string
): Promise<{ 
  hierarchy: HierarchyResponse, 
  manager: ManagerAccount 
}> {
  // If manager role is specified, use that specific manager
  let managersToTry: ManagerAccount[] = [];
  
  if (managerRole) {
    const manager = managerAccounts.find(m => m.role === managerRole);
    if (manager) {
      managersToTry = [manager];
    } else {
      // Default to all managers if specified role not found
      managersToTry = [...managerAccounts];
    }
  } else {
    // Try all managers if no specific role provided
    managersToTry = [...managerAccounts];
  }
  
  // Check if we have any valid managers with auth tokens
  managersToTry = managersToTry.filter(m => m.authToken);
  
  if (managersToTry.length === 0) {
    throw new Error("No manager accounts with valid auth tokens available");
  }
  
  // Try each manager account until we find one that works
  let lastError: Error | null = null;
  
  for (const manager of managersToTry) {
    try {
      const hierarchy = await getHierarchy(username, isAgent, manager.authToken, manager.username);
      
      // If we successfully get a hierarchy, check if the user is in the manager's downline
      const isInDownline = checkIfInDownline(hierarchy, manager.username);
      
      if (isInDownline) {
        return { hierarchy, manager };
      }
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      console.log(`Failed to get hierarchy with manager ${manager.displayName}:`, error);
      // Continue to try the next manager
    }
  }
  
  // If we get here, no manager was successful
  throw lastError || new Error("Failed to get hierarchy with any manager account");
}

// Function to check if a user is in a manager's downline
function checkIfInDownline(hierarchy: HierarchyResponse, managerUsername: string): boolean {
  // Check if the manager is in the hierarchy path
  return hierarchy.hierarchy.some(node => node.username === managerUsername);
}

// Create a middleware that can be used to verify hierarchy during registration
export function verifyHierarchy() {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { username, isAgent = true, managerRole } = req.body;
      
      if (!username) {
        return res.status(400).json({ message: "Username is required" });
      }

      // Check if we have tokens for our manager accounts
      const hasTokens = managerAccounts.some(manager => manager.authToken);
      if (!hasTokens) {
        return res.status(500).json({ 
          message: "Missing manager auth tokens. Please set COUNTRY_MANAGER_TOKEN, REGIONAL_MANAGER_TOKEN, or CITY_MANAGER_TOKEN environment variables." 
        });
      }

      try {
        // Try to get hierarchy using specified manager or try all managers
        const { hierarchy, manager } = await getHierarchyWithManager(
          username, 
          isAgent === true || isAgent === "true",
          managerRole
        );

        // If we're successful, check for potential duplicate names
        // If the user is a player but also exists as an agent
        let isDuplicate = false;
        if (!isAgent) {
          try {
            const agentCheck = await getHierarchy(username, true, manager.authToken);
            isDuplicate = agentCheck && agentCheck.user && agentCheck.user.username === username;
          } catch (err) {
            // Ignore error - just means no duplicate
          }
        }

        // Attach the hierarchy and manager info to the request
        req.body.hierarchyData = {
          hierarchy,
          manager,
          isDuplicate,
          inferredRoles: inferRolesFromHierarchy(hierarchy.hierarchy)
        };
        
        next();
      } catch (error) {
        console.error("Failed to verify user in any manager's hierarchy:", error);
        return res.status(400).json({ 
          message: "User not found in any of our manager hierarchies. Only users in our network can register." 
        });
      }
    } catch (error) {
      console.error("Hierarchy verification error:", error);
      return res.status(500).json({ 
        message: "Failed to verify hierarchy with casino API",
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  };
}

// Function to infer possible roles from hierarchy position
export function inferRolesFromHierarchy(hierarchy: HierarchyNode[]): string[] {
  // Default role - player
  const possibleRoles = ["player"];
  
  if (!hierarchy || hierarchy.length === 0) {
    return possibleRoles;
  }
  
  // Determine possible roles based on hierarchy position
  // The deeper in hierarchy, the more limited the role
  
  // Check if the user is in manager account hierarchies
  const isUnderCountryManager = hierarchy.some(node => node.username === "Bossmarc747");
  const isUnderRegionalManager = hierarchy.some(node => node.username === "Teammarc");
  const isUnderCityManager = hierarchy.some(node => node.username === "Marcthepogi");
  
  // Determine potential roles based on position in hierarchy
  if (isUnderCountryManager) {
    // Users directly under country manager could be regional managers
    const directChildOfCountry = hierarchy.some(node => 
      node.username === "Bossmarc747" && 
      hierarchy.some(child => child.parentClientId === node.clientId)
    );
    
    if (directChildOfCountry) {
      possibleRoles.push("regional_manager");
    }
  }
  
  if (isUnderRegionalManager) {
    // Users directly under regional manager could be city managers
    const directChildOfRegional = hierarchy.some(node => 
      node.username === "Teammarc" && 
      hierarchy.some(child => child.parentClientId === node.clientId)
    );
    
    if (directChildOfRegional) {
      possibleRoles.push("city_manager");
    }
  }
  
  if (isUnderCityManager) {
    // Users directly under city manager could be area managers or agents
    const directChildOfCity = hierarchy.some(node => 
      node.username === "Marcthepogi" && 
      hierarchy.some(child => child.parentClientId === node.clientId)
    );
    
    if (directChildOfCity) {
      possibleRoles.push("area_manager");
    } else {
      possibleRoles.push("agent");
    }
  }
  
  return possibleRoles;
}

// Function to format the hierarchy path for display
export function formatHierarchyPath(hierarchy: HierarchyNode[]): string {
  if (!hierarchy || hierarchy.length === 0) {
    return "";
  }
  
  // Format as a path like: Country Manager > Regional Manager > City Manager > Area Manager > Agent
  return hierarchy
    .map(node => node.username)
    .join(" > ");
}

// Function to get the direct parent node
export function getDirectParent(hierarchy: HierarchyNode[], userClientId: string): HierarchyNode | null {
  if (!hierarchy || hierarchy.length === 0 || !userClientId) {
    return null;
  }
  
  // Find the user node
  const userNode = hierarchy.find(node => node.clientId === userClientId);
  if (!userNode || !userNode.parentClientId) {
    return null;
  }
  
  // Find the parent node
  return hierarchy.find(node => node.clientId === userNode.parentClientId) || null;
}

// Parse hierarchy path into an array of roles based on position
export function inferRolesFromHierarchy(hierarchy: HierarchyNode[]): string[] {
  // The roles in the TMPay system, in order from top to bottom
  const roleOrder = [
    "owner",
    "continental_manager",
    "country_manager",
    "regional_manager",
    "city_manager",
    "area_manager",
    "agent",
    "player"
  ];
  
  // Map hierarchy nodes to roles based on their position
  return hierarchy.map((node, index) => {
    // If we have more nodes than roles, default to the lowest role
    if (index >= roleOrder.length) {
      return roleOrder[roleOrder.length - 1];
    }
    return roleOrder[index];
  });
}

// Format the hierarchy path as a string for storage
export function formatHierarchyPath(hierarchy: HierarchyNode[]): string {
  return hierarchy
    .map(node => `${node.clientId}:${node.username}`)
    .join(" -> ");
}

// Get direct parent from hierarchy
export function getDirectParent(hierarchy: HierarchyNode[], userClientId: string): HierarchyNode | null {
  // Find the user's node in the hierarchy
  const userIndex = hierarchy.findIndex(node => node.clientId === userClientId);
  
  if (userIndex <= 0) {
    return null; // No parent (top level) or user not found
  }
  
  // The parent is the node directly before the user
  return hierarchy[userIndex - 1];
}