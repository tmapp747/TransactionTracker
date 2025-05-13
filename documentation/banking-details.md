# TMPay Banking Details Guide

This document provides a comprehensive guide to managing banking details in the TMPay Transaction Manager system, with a focus on Philippine banking options.

## Banking System Overview

TMPay's banking system allows users to:
- Store and manage multiple bank accounts
- Select payment methods for deposits and withdrawals
- View enabled payment options set by administrators
- Use banking details for transaction processing

## Bank Account Management

### Types of Bank Accounts

TMPay supports two main types of accounts:

1. **Bank Accounts**
   - Traditional bank accounts from Philippine banks
   - Require account number, account name, bank name
   - Used primarily for larger transactions

2. **E-Wallets**
   - Mobile/electronic wallet services
   - Require account ID/number and account name
   - Typically used for smaller, faster transactions

### User Bank Accounts

Users can store and manage multiple bank accounts in their profile:

1. **Personal Accounts**
   - Accounts owned by the user
   - Used for receiving withdrawals
   - Can be set as default for convenience

2. **Admin Accounts** (for administrative users only)
   - Accounts used by the system for payouts
   - Visible to users making deposits
   - Managed by administrators

## Adding a Bank Account

### For Users

1. Navigate to "Banking" → "My Bank Accounts"
2. Click "Add Bank Account"
3. Select account type (Bank or E-wallet)
4. Fill in the required details:
   - Account Type
   - Bank/Provider Name
   - Account Number
   - Account Holder Name
   - Set as Default (optional)
5. Click "Save" to add the account

### For Administrators

1. Navigate to "Banking" → "Admin Bank Accounts"
2. Click "Add Admin Account"
3. Select account type (Bank or E-wallet)
4. Fill in the required details:
   - Account Type
   - Bank/Provider Name
   - Account Number
   - Account Holder Name
   - Enable for Deposits (toggle)
5. Click "Save" to add the admin account

## Managing Bank Accounts

### Viewing Accounts

1. Navigate to "Banking" → "My Bank Accounts"
2. View the list of all your saved accounts
3. Accounts are displayed with:
   - Bank/Provider name and logo
   - Account number (partially masked)
   - Account holder name
   - Default status indicator

### Editing Accounts

1. Navigate to "Banking" → "My Bank Accounts"
2. Find the account you want to edit
3. Click the "Edit" button
4. Update the account details
5. Click "Save" to update

### Deleting Accounts

1. Navigate to "Banking" → "My Bank Accounts"
2. Find the account you want to delete
3. Click the "Delete" button
4. Confirm deletion in the prompt
5. The account will be removed

### Setting Default Account

1. Navigate to "Banking" → "My Bank Accounts"
2. Find the account you want to set as default
3. Toggle the "Set as Default" option
4. Confirm the change
5. The selected account will now be pre-selected for transactions

## Philippine Banking Options

TMPay supports a wide range of Philippine payment methods:

### Major Banks

- **BDO (Banco de Oro)**
  - Largest bank in the Philippines
  - Wide branch and ATM network
  - Supports instant fund transfers

- **BPI (Bank of the Philippine Islands)**
  - One of the oldest banks in the Philippines
  - Extensive online banking features
  - Supports InstaPay and PESONet

- **Metrobank**
  - Major commercial bank
  - Large branch network
  - Supports various electronic transfers

- **Landbank**
  - Government-owned bank
  - Popular for government transactions
  - Wide rural presence

- **PNB (Philippine National Bank)**
  - Long-established bank
  - Extensive remittance services
  - Good branch coverage

### Other Banks

- Security Bank
- UnionBank
- RCBC
- EastWest Bank
- Chinabank
- Asia United Bank (AUB)
- UCPB
- Maybank
- PBCOM
- Development Bank of the Philippines (DBP)

### E-Wallets

- **GCash**
  - Most popular e-wallet in the Philippines
  - Supports bank transfers, bills payment, online purchases
  - Used by millions of Filipinos

- **PayMaya (Maya)**
  - Major e-wallet service
  - Offers virtual cards for online shopping
  - Integrated with various merchants

- **Coins.ph**
  - Cryptocurrency-based wallet
  - Supports Bitcoin and other cryptocurrencies
  - Offers traditional banking services

- **GrabPay**
  - Grab's e-wallet service
  - Integrated with Grab's services
  - Growing popularity for everyday transactions

### Remittance Services

- **Palawan Express**
  - Widespread remittance center
  - No bank account required
  - Popular for domestic money transfers

- **Cebuana Lhuillier**
  - Pawnshop with remittance services
  - Extensive branch network
  - Accessible in remote areas

- **M Lhuillier**
  - Nationwide pawnshop and remittance center
  - Quick money transfers
  - No bank account needed

- **Western Union**
  - International money transfer service
  - Global network
  - Support for cross-border transactions

## Payment Method Administration

### Enabled Payment Methods

Administrators can control which payment methods are available for users:

1. Navigate to "Banking" → "Payment Methods"
2. View the list of all payment methods
3. Toggle methods on/off as needed
4. Click "Save Changes" to update
5. Only enabled methods will be visible to users

### Viewing Enabled Methods

Users can view the currently enabled payment methods:

1. Navigate to "Banking" → "Available Payment Methods"
2. View the list of payment methods currently enabled by administrators
3. Methods are grouped by type (Banks, E-wallets, Remittance)
4. This helps users know which methods they can use for deposits

## Using Banking Details in Transactions

### For Deposits

1. When creating a deposit:
   - Select a payment method from the enabled list
   - System shows the admin account details for that method
   - Make the payment to the shown account
   - Upload receipt as proof of payment
   - Admin will verify and approve the deposit

2. Example deposit flow:
   - User selects BDO as payment method
   - System shows admin's BDO account details
   - User transfers funds to that account
   - User uploads receipt showing the transfer
   - Admin verifies receipt matches account and approves

### For Withdrawals

1. When creating a withdrawal:
   - Select one of your saved bank accounts
   - System records the withdrawal request
   - Admin processes the withdrawal to your account
   - Admin uploads receipt as proof of payment
   - Transaction is marked as completed

2. Example withdrawal flow:
   - User selects their GCash account for withdrawal
   - User submits withdrawal request
   - Admin sees request with GCash details
   - Admin sends payment to user's GCash
   - Admin uploads transfer receipt
   - User receives funds in GCash

## Banking Security

TMPay implements several security measures for banking information:

### Data Protection

- Account numbers are partially masked in displays
- Sensitive data is encrypted in the database
- Session timeouts protect against unauthorized access

### Verification Procedures

- Receipt uploads required for transaction verification
- Multiple approval levels for large transactions
- Account ownership verification processes

### Fraud Prevention

- Transaction limits based on account history
- Suspicious activity monitoring
- IP address tracking for account access

## Best Practices

### For Users

1. **Account Management**
   - Regularly verify your bank account details
   - Delete unused or old accounts
   - Set your most frequently used account as default
   - Use descriptive names for multiple accounts of the same type

2. **Transaction Security**
   - Always upload clear, legible receipts
   - Include transaction reference numbers in transfers
   - Verify admin account details before sending deposits
   - Report any discrepancies immediately

3. **E-Wallet Usage**
   - Keep e-wallet apps updated
   - Enable additional security features (biometrics, 2FA)
   - Maintain sufficient balance for transactions
   - Be aware of e-wallet transaction limits

### For Administrators

1. **Account Management**
   - Regularly rotate admin accounts for security
   - Verify account details before enabling
   - Disable accounts that are no longer in use
   - Use clear, standardized naming conventions

2. **Payment Method Management**
   - Enable popular payment methods based on user needs
   - Consider transaction fees when selecting methods
   - Balance variety with manageability
   - Communicate changes to payment method availability

3. **Security Practices**
   - Implement strict verification for bank changes
   - Monitor for suspicious transaction patterns
   - Perform regular security audits
   - Train staff on security protocols

## Troubleshooting

### Common Banking Issues

#### Transaction Not Reflected

1. Verify the transaction in your banking app/site
2. Check if you used the correct account details
3. Consider bank processing delays (especially cross-bank)
4. Contact your bank to confirm the transaction
5. Upload updated receipt if available

#### Unable to Add Bank Account

1. Verify that you have all required information
2. Check account number format (remove spaces/special characters)
3. Ensure the bank/e-wallet is supported
4. Try using a different browser or device
5. Contact support if the issue persists

#### Wrong Account Information

1. Immediately contact support
2. Do not proceed with any transactions
3. Request account information correction
4. Verify the updated information before transacting
5. Change any compromised account details with your bank

## Bank Account Configuration

TMPay allows configuration of bank account parameters:

### Account Types

Configure supported account types:
1. Navigate to "Settings" → "Banking Configuration"
2. Manage the "Account Types" section
3. Add, edit, or remove account types
4. Save changes

### Bank List

Manage the list of supported banks:
1. Navigate to "Settings" → "Banking Configuration"
2. Manage the "Banks/E-wallets" section
3. Add, edit, or remove institutions
4. Update logos and information
5. Save changes

### Validation Rules

Set validation rules for account numbers:
1. Navigate to "Settings" → "Banking Configuration"
2. Configure the "Validation Rules" section
3. Set length requirements, format patterns
4. Enable/disable specific validations
5. Save changes

## Conclusion

Effective banking details management is essential for smooth operation of the TMPay Transaction Manager. By following the guidelines in this document, users and administrators can ensure secure, efficient processing of transactions across various Philippine payment methods.