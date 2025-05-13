# Transaction Management Guide

This document provides comprehensive information about managing transactions in the TMPay Transaction Manager system, covering deposits, withdrawals, receipts, and rebates.

## Transaction Types

TMPay supports two primary transaction types:

1. **Deposits**: Funds transferred from a player or agent to the casino platform
2. **Withdrawals**: Funds transferred from the casino platform to a player or agent

## Transaction Workflow

### Deposit Process

1. User initiates a deposit:
   - Selects "Create Deposit" from the Transactions page
   - Enters the amount and selects payment method
   - Uploads receipt image (if applicable)
   - Adds comment (optional)
   - Submits the request

2. Deposit verification:
   - Loader/admin reviews the deposit request
   - Verifies the receipt image
   - Approves or rejects the deposit

3. Casino API integration:
   - System communicates with the casino API
   - Casino credits the user's account
   - Transaction marked as "Completed"
   - User receives notification

### Withdrawal Process

1. User initiates a withdrawal:
   - Selects "Create Withdrawal" from the Transactions page
   - Enters the amount
   - Selects bank account or payment method for receiving funds
   - Adds comment (optional)
   - Submits the request

2. Withdrawal verification:
   - Loader/admin reviews the withdrawal request
   - Verifies the user has sufficient balance in the casino
   - Approves or rejects the withdrawal

3. Payment processing:
   - Loader/admin processes the payment manually
   - Uploads proof of payment (if applicable)
   - Marks the transaction as "Completed"
   - User receives notification

## Transaction Status

Transactions in TMPay can have the following statuses:

| Status | Description |
|--------|-------------|
| Pending | Transaction has been created but not yet reviewed |
| Approved | Transaction has been approved by admin but not yet completed in the casino system |
| Completed | Transaction has been fully processed and funds transferred |
| Rejected | Transaction has been rejected by admin with a reason provided |
| Failed | Transaction was approved but failed during casino API integration |

## Rebate System

The rebate system in TMPay is a key feature that affects transaction processing:

### How Rebates Work

1. Each agent has a configured rebate percentage (0-100%)
2. For deposits:
   - If an agent's rebate is 5% and they deposit 100 PHP
   - The casino will credit 105 PHP to their account (100 PHP + 5% rebate)

3. For withdrawals:
   - If an agent's rebate is 5% and they withdraw 100 PHP
   - The system checks if the upline has sufficient balance to cover the rebate
   - The rebate amount (5 PHP) is deducted from the upline's balance

### Rebate Hierarchy

Rebates cascade through the user hierarchy:

1. Player transactions may generate rebates for their agent
2. Agent's transactions may generate rebates for their area manager
3. This continues up the hierarchy based on configured rebate percentages

### Rebate Validation

The system validates several conditions before processing rebate-affected transactions:

1. For deposits:
   - Verifies that the rebate percentage is within allowed limits
   - Calculates the final deposit amount including rebate

2. For withdrawals:
   - Verifies that all uplines have sufficient balance to cover rebate deductions
   - Rejects the transaction if any upline lacks sufficient funds

## Receipt Management

TMPay includes a comprehensive receipt management system:

### Receipt Upload

1. When creating a deposit, users can upload a receipt image
2. Supported file formats: JPEG, PNG, GIF
3. Maximum file size: 5MB
4. Receipt image is stored securely and linked to the transaction

### Receipt Viewing

1. Transaction details page displays the associated receipt
2. Admins can view receipts during transaction approval
3. Receipt viewers include zoom and rotation controls

### Receipt Security

1. Receipts are stored securely with access limited to involved parties
2. Receipts are retained according to regulatory requirements
3. Receipt access is logged for audit purposes

## Payment Methods

TMPay supports various payment methods specific to the Philippine market:

### Bank Transfers

1. Direct bank transfers to/from major Philippine banks:
   - BDO (Banco de Oro)
   - BPI (Bank of the Philippine Islands)
   - Metrobank
   - PNB (Philippine National Bank)
   - Landbank
   - Others

### E-Wallets

1. Popular Philippine e-wallet services:
   - GCash
   - PayMaya
   - Coins.ph
   - GrabPay

### Payment Method Administration

1. Loaders/admins can enable or disable specific payment methods
2. Enabled payment methods appear in the user's transaction form
3. Duty loaders can set preferred payment methods for their shift

## Transaction Limits

TMPay enforces transaction limits for security and regulatory compliance:

### Minimum Limits

1. Minimum deposit: 100 PHP
2. Minimum withdrawal: 500 PHP

### Maximum Limits

1. Maximum deposit (standard): 50,000 PHP
2. Maximum withdrawal (standard): 50,000 PHP
3. Higher limits may be configured for VIP users

### Daily Limits

1. Daily deposit limit per user: 200,000 PHP
2. Daily withdrawal limit per user: 200,000 PHP
3. These limits reset at midnight Philippine time

## Transaction Reports

TMPay provides comprehensive transaction reporting:

### Transaction List

1. Displays all transactions with filtering options:
   - Date range
   - Transaction type
   - Status
   - User or group
   - Payment method

2. Export options:
   - Excel
   - CSV
   - PDF

### Financial Reports

1. Summary reports by:
   - Time period (daily, weekly, monthly)
   - User hierarchy level
   - Transaction type
   - Payment method

2. Balance reports:
   - Opening/closing balances
   - Net position
   - Rebate impact

## Security Features

TMPay implements several security features for transaction management:

1. **Transaction Verification**:
   - Two-step approval process
   - Receipt validation
   - Automatic fraud detection for unusual patterns

2. **Audit Trail**:
   - All transaction actions are logged
   - Changes to transaction status are tracked with timestamp and user
   - Complete history viewable by administrators

3. **Segregation of Duties**:
   - Different roles for transaction creation and approval
   - Loader rotation to prevent single points of failure

4. **Encryption**:
   - All transaction data is encrypted in transit and at rest
   - Banking details are stored securely

## Troubleshooting

| Issue | Possible Cause | Solution |
|-------|----------------|----------|
| Transaction stuck in pending | Admin hasn't reviewed yet | Contact duty loader |
| Casino API integration failed | API connection issue | Retry or contact support |
| Receipt upload fails | File too large or wrong format | Resize image or use different format |
| Withdrawal rejected | Insufficient funds in upline for rebate | Wait for upline to have sufficient balance |
| Rebate calculation incorrect | Rebate percentage changed recently | Verify current rebate settings |

For additional support with transaction management, please contact the system administrator.