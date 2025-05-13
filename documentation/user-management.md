# TMPay User Management Guide

This document provides a comprehensive guide to managing users in the TMPay Transaction Manager system.

## User Hierarchy

TMPay implements a multi-tier hierarchical user system that follows the organizational structure of casino networks. The hierarchy from top to bottom is:

1. **Owner** - Top-level administrator with full system access
2. **Continental Manager** - Manages multiple countries/regions
3. **Country Manager** - Manages all operations in a specific country
4. **Regional Manager** - Manages a specific region within a country
5. **City Manager** - Manages operations in a specific city
6. **Area Manager** - Manages a specific area within a city
7. **Agent** - Manages players and handles direct transactions
8. **Player** - End-user who performs transactions

### Hierarchical Relationships

Each user (except the Owner) has an upline user who is their direct superior in the hierarchy. This upline relationship determines:

- Who can see/manage the user's transactions
- How rebates are calculated and distributed
- Who can approve/reject the user's registration
- Reporting and analytics access

## User Registration and Approval

### Registration Process

1. New users can register through the `/auth` page
2. During registration, users must provide:
   - Username (unique)
   - Password
   - Email
   - Full Name
   - Casino Username (for integration with the casino system)
   - Upline User (selected based on who invited them)
   - Role (selected based on the upline user's role)

### Approval Workflow

By default, new user accounts are created in an "unapproved" state and require explicit approval before they can perform transactions.

1. When a new user registers, their upline receives a notification
2. The upline user must review and approve the registration
3. Admin users (Owner, Country Managers) can approve any user
4. Until approved, users can only:
   - View and update their profile
   - Add bank accounts
   - Change their password
5. After approval, users gain full access to system functionality based on their role

## User Roles and Permissions

### Owner

- **Description**: System owner/administrator with full access to all functionality
- **Permissions**:
  - Access all system features
  - Create/manage Continental and Country Managers
  - View and modify all transactions
  - Configure system settings
  - Access all reports and analytics
  - Manage payment methods and banking settings
  - Set global rebate rates

### Continental Manager

- **Description**: Manages operations across multiple countries
- **Permissions**:
  - Create/manage Country Managers
  - View all transactions in their jurisdiction
  - Access multi-country reports and analytics
  - Monitor rebate distribution

### Country Manager

- **Description**: Manages operations in a specific country
- **Permissions**:
  - Create/manage Regional Managers
  - View all transactions in their country
  - Access country-level reports and analytics
  - Configure country-specific settings
  - Manage duty loaders for their country

### Regional Manager

- **Description**: Manages operations in a region within a country
- **Permissions**:
  - Create/manage City Managers
  - View all transactions in their region
  - Access region-level reports and analytics

### City Manager

- **Description**: Manages operations in a specific city
- **Permissions**:
  - Create/manage Area Managers
  - View all transactions in their city
  - Access city-level reports and analytics
  - May serve as duty loaders (transaction approvers)

### Area Manager

- **Description**: Manages operations in a specific area within a city
- **Permissions**:
  - Create/manage Agents
  - View all transactions in their area
  - Access area-level reports and analytics

### Agent

- **Description**: Manages players and handles direct transactions
- **Permissions**:
  - Create/manage Players
  - Create deposits and withdrawals for their players
  - View transactions of their players
  - Access player-level reports and analytics

### Player

- **Description**: End-user who performs transactions
- **Permissions**:
  - Request deposits and withdrawals
  - View their own transactions
  - Manage their bank accounts
  - Update their profile information

## Managing Users

### Creating Users

Users can be created in two ways:

1. **Self-registration**: Users register themselves through the `/auth` page
2. **Admin creation**: Upper-level users can create new users directly

To create a user as an admin:

1. Navigate to the Users page
2. Click "Create User"
3. Fill out the registration form
4. Select the appropriate role (based on your role)
5. Set an initial rebate percentage
6. Submit the form

### Viewing Users

To view users:

1. Navigate to the Users page
2. Filter users by role, status, or search by name/username
3. Click on a user to view their details

### Editing Users

To edit a user:

1. Navigate to the Users page
2. Find the user and click on their name
3. Click "Edit User"
4. Update the relevant information
5. Save changes

### Approving Users

To approve a new user:

1. Navigate to the User Approval page
2. Review pending approval requests
3. Click "Approve" or "Reject" for each user
4. Optionally, provide a reason for rejection

### Setting Rebate Percentages

Rebate percentages determine the rebate amount for transactions. To set a rebate percentage:

1. Navigate to the Users page
2. Find the user and click on their name
3. Click "Edit User"
4. Update the rebate percentage (0-100)
5. Save changes

**Important**: Rebate percentages must be carefully managed to ensure profitability. Higher rebate percentages mean more chips are given to players/agents during deposits.

## User Account Management

### Password Reset

Users can reset their passwords in two ways:

1. **Self-reset**: Using the "Forgot Password" link on the login page
2. **Admin reset**: Admins can reset passwords for users they manage

To reset a password as an admin:

1. Navigate to the Users page
2. Find the user and click on their name
3. Click "Reset Password"
4. Enter a new password or generate a random one
5. Save changes

### Account Deactivation

To deactivate a user account:

1. Navigate to the Users page
2. Find the user and click on their name
3. Click "Deactivate Account"
4. Confirm the deactivation

Deactivated accounts:
- Cannot log in
- Cannot perform transactions
- Remain in the system for record-keeping
- Can be reactivated if needed

### Account Reactivation

To reactivate a deactivated account:

1. Navigate to the Users page
2. Set the filter to include deactivated accounts
3. Find the user and click on their name
4. Click "Reactivate Account"
5. Confirm the reactivation

## User Balances

Each user in the system has a balance that reflects their available funds for transactions.

### Balance Management

- **Deposits** increase an agent's balance
- **Withdrawals** decrease an agent's balance
- **Rebates** impact balances based on the transaction type

Admins should regularly monitor user balances to ensure:
- Users have sufficient funds for withdrawals
- Rebate calculations work correctly
- Balance records match casino system records

## Reporting and Analytics

### User Performance Reports

User performance reports provide insights into transaction volumes, rebates, and activity. To access user performance reports:

1. Navigate to the Reports page
2. Select "User Performance Report"
3. Filter by date range, role, or specific users
4. View metrics such as:
   - Transaction volume
   - Net deposits/withdrawals
   - Rebate earnings/payments
   - User activity levels

### Hierarchy Reports

Hierarchy reports show the performance of entire branches in the user hierarchy. To access hierarchy reports:

1. Navigate to the Reports page
2. Select "Hierarchy Report"
3. Select a top-level user to view their entire downline
4. View metrics aggregated by level or role

## Best Practices

### User Creation

- Create a logical hierarchy that mirrors the real-world organization
- Assign appropriate roles based on responsibilities
- Set reasonable initial rebate percentages

### User Management

- Regularly review and approve new user registrations
- Monitor inactive accounts and deactivate if necessary
- Periodically audit user permissions and roles
- Verify casino usernames match between TMPay and the casino system

### Security

- Enforce strong password policies
- Implement two-factor authentication for admin users
- Regularly review account activity for suspicious behavior
- Limit admin accounts to trusted personnel only

## Troubleshooting

### Common Issues

#### User Cannot Log In

1. Verify the username is correct
2. Check if the account is deactivated
3. Reset the password if necessary
4. Ensure the account is in the database

#### User Cannot See Expected Data

1. Verify the user's role and permissions
2. Check if they are looking at the correct date range
3. Ensure they are approved if a new user
4. Verify their position in the hierarchy

#### Rebate Calculation Issues

1. Verify the rebate percentage is set correctly
2. Check the upline relationship is correct
3. Ensure balance calculations are accurate
4. Review transaction history for discrepancies