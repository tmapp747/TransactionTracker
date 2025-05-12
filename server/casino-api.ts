import { Request, Response, NextFunction } from "express";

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
export async function getHierarchy(username: string, isAgent: boolean, authToken: string): Promise<HierarchyResponse> {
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

// Create a middleware that can be used to verify hierarchy during registration
export function verifyHierarchy(
  authTokenEnvVar: string = "CASINO_AUTH_TOKEN"
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const { username, isAgent = true } = req.body;
    
    if (!username) {
      return res.status(400).json({ message: "Username is required" });
    }

    // Get auth token from environment variable
    const authToken = process.env[authTokenEnvVar];
    if (!authToken) {
      return res.status(500).json({ message: "Casino API auth token not configured" });
    }

    try {
      // Check as agent
      const agentHierarchy = await getHierarchy(username, true, authToken);
      
      // If it's a player, also check as player
      let playerHierarchy = null;
      if (!isAgent) {
        playerHierarchy = await getHierarchy(username, false, authToken);
      }

      // Detect potential duplicate username (exists as both agent and player)
      const isDuplicate = isAgent === false && agentHierarchy && agentHierarchy.user;
      
      // Attach hierarchy data to request for use in the route handler
      req.body.hierarchyData = {
        agentHierarchy,
        playerHierarchy,
        isDuplicate
      };
      
      next();
    } catch (error) {
      console.error("Hierarchy verification error:", error);
      return res.status(500).json({ 
        message: "Failed to verify hierarchy with casino API",
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  };
}

// Helper functions to work with hierarchy data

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