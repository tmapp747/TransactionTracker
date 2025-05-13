# User Management Guide

This document provides a comprehensive guide to user management in the TMPay Transaction Manager system, including user roles, registration, approval, and hierarchical management.

## User Hierarchy

TMPay implements a hierarchical user structure that reflects the organizational structure of casino operations in the Philippines:

```
Owner
  └── Continental Manager
      └── Country Manager
          └── Regional Manager
              └── City Manager
                  └── Area Manager
                      └── Agent
                          └── Player
```

### Role Descriptions

| Role | Description | Capabilities |
|------|-------------|--------------|
| Owner | The highest level of access, owns the entire TMPay system | Full access to all features, financial reports, user management |
| Continental Manager | Manages operations across multiple countries | View reports across countries, manage country managers |
| Country Manager | Manages operations within a specific country | View reports for a country, manage regional managers |
| Regional Manager | Manages a specific region within a country | View reports for a region, manage city managers |
| City Manager | Manages operations within a city | View reports for a city, manage area managers |
| Area Manager | Manages a specific area within a city | View reports for an area, manage agents |
| Agent | Directly interacts with players | Create players, handle deposits/withdrawals for players |
| Player | End-user of the casino system | Request deposits/withdrawals, view own transaction history |

## User Registration

User registration in TMPay follows a hierarchical pattern, ensuring proper organizational structure:

1. Users can only be created by their direct upline managers
2. Each user must have a valid casino username in the 747 Casino system
3. Registration requires verification of the casino hierarchy to ensure correct role assignment
4. Newly registered users require approval before they can perform transactions

### Registration Process

1. Upline manager initiates registration by navigating to the Users page
2. Manager clicks "Register New User" and fills out the registration form:
   - Full Name
   - Email Address
   - Phone Number
   - Casino Username
   - Role (automatically suggested based on hierarchy verification)
   - Initial Password
3. System verifies the casino username against the 747 Casino API
4. If verification succeeds, the user is created with "Unapproved" status
5. User receives notification of registration and must log in to complete profile setup

## User Approval

New users must be explicitly approved by an administrator (Owner or Loader) before they can perform financial transactions:

1. Administrator navigates to the User Approval page
2. The page displays a list of unapproved users with their details
3. Administrator verifies the user information
4. Administrator approves the user, activating their account
5. User receives notification that their account is now approved

## User Management

### Viewing Users

1. Navigate to the Users page
2. The page displays a list of users within your hierarchy
3. Use filters to narrow down the list by role, status, or search term
4. Click on a user to view their detailed profile

### Updating User Information

1. Navigate to the user's profile page
2. Click "Edit Profile" to update basic information
3. Only certain fields can be updated (email, phone number, etc.)
4. Critical fields like username and role cannot be changed

### Managing User Status

Users can be in one of the following statuses:

| Status | Description |
|--------|-------------|
| Active | User is approved and can perform all actions permitted by their role |
| Inactive | User account is temporarily disabled |
| Unapproved | New user waiting for administrator approval |
| Suspended | User has been suspended due to policy violations |

Only administrators can change user status.

## Rebate Management

Each agent in the system has an associated rebate percentage that affects their deposits and withdrawals:

1. Navigate to the Rebates page
2. View current rebate percentages for agents
3. To update a rebate percentage:
   - Click "Edit" next to the agent's entry
   - Enter the new rebate percentage (0-100)
   - Save changes
4. Rebate changes take effect immediately for new transactions

## Security Considerations

TMPay implements several security measures for user management:

1. **Password Security**:
   - Passwords are stored using secure hashing algorithms
   - Password policy requires minimum complexity
   - Automatic account lockout after multiple failed login attempts

2. **Role-Based Access Control**:
   - Users can only access features appropriate for their role
   - Hierarchical data access ensures users can only see information about their downlines

3. **Audit Trail**:
   - All user management actions are logged in the audit trail
   - Logs include the administrator who performed the action, timestamp, and details

4. **Data Protection**:
   - Sensitive user information is encrypted in the database
   - PII (Personally Identifiable Information) is minimized in logs and reports

## Best Practices

1. Regularly review user accounts and remove inactive users
2. Implement a hierarchical approval process for higher-level roles
3. Require periodic password changes for administrative accounts
4. Conduct regular audits of user management activities
5. Provide clear documentation about role capabilities to users
6. Implement just-in-time role elevation for sensitive operations
7. Ensure proper offboarding procedures when users leave the organization

## Troubleshooting

| Issue | Possible Cause | Solution |
|-------|----------------|----------|
| User registration fails | Invalid casino username | Verify the username in 747 Casino system |
| User cannot log in | Account not approved | Administrator needs to approve the account |
| User cannot see certain features | Insufficient permissions | Verify user role is correct for the required features |
| User appears in wrong hierarchy | Incorrect upline assignment | Contact administrator to correct hierarchy assignment |

For additional support with user management, please contact the system administrator.