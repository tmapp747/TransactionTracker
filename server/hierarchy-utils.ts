/**
 * Utility functions for working with the casino 
 * hierarchy and organizational structure
 */

/**
 * Fetch hierarchy information from 747 Casino API
 * @param username Casino username
 * @param isAgent Whether this is an agent account
 * @param authToken Auth token for API access
 * @returns Structured hierarchy information
 */
export const getHierarchy = async (username: string, isAgent: boolean, authToken: string) => {
  try {
    // This is a mock implementation since we don't have a real API endpoint for this
    // In production, this would make an API call to the casino platform
    
    // Create a mock response based on role
    const hierarchyData = {
      hierarchy: [
        { username: "Owner", role: "owner" },
        { username: username, role: isAgent ? "agent" : "player" }
      ],
      user: {
        username: username,
        role: isAgent ? "agent" : "player",
        balance: Math.floor(Math.random() * 10000) // Just a mock balance
      }
    };
    
    return hierarchyData;
  } catch (error) {
    console.error("Error fetching hierarchy data:", error);
    throw error;
  }
};

/**
 * Infer possible roles based on hierarchy position
 * @param managerRole Current manager role
 * @returns Array of possible roles that can be created below this manager
 */
export const inferRolesFromHierarchy = (managerRole: string) => {
  const possibleRoles: string[] = [];
  
  if (!managerRole) {
    return ["player"]; // Default to player if no data
  }
  
  // Infer roles based on manager's role
  switch (managerRole) {
    case "country_manager":
      possibleRoles.push("regional_manager");
      break;
    case "regional_manager":
      possibleRoles.push("city_manager");
      break;
    case "city_manager":
      possibleRoles.push("area_manager", "agent");
      break;
    case "area_manager":
      possibleRoles.push("agent");
      break;
    case "agent":
      possibleRoles.push("player");
      break;
    default:
      possibleRoles.push("player");
  }
  
  return possibleRoles;
};

/**
 * Format hierarchy path for display or storage
 * @param hierarchy The hierarchy object
 * @returns Formatted path string
 */
export const formatHierarchyPath = (hierarchy: any) => {
  if (!hierarchy || !hierarchy.hierarchy || !hierarchy.hierarchy.length) {
    return "";
  }
  
  // Format: CountryManager > RegionalManager > CityManager > AreaManager > Agent > Player
  try {
    return hierarchy.hierarchy
      .map((node: any) => node.username)
      .join(" > ");
  } catch (error) {
    console.error("Error formatting hierarchy path:", error);
    return "";
  }
};