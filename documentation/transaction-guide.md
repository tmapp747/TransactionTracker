# TMPay Transaction Guide

This document provides a comprehensive guide to creating, managing, and understanding transactions in the TMPay Transaction Manager system.

## Transaction Overview

TMPay manages two primary types of transactions:

1. **Deposits** - Money flowing from players/agents to the casino system
2. **Withdrawals** - Money flowing from the casino system to players/agents

Each transaction goes through a defined lifecycle and includes important information such as payment method, amount, status, and associated receipts.

## Transaction Lifecycle

### Deposit Flow

1. **Creation**
   - User initiates a deposit request
   - System validates the request (amount, payment method, etc.)
   - Transaction is created with "pending" status

2. **Payment Confirmation**
   - User sends payment via selected payment method
   - User uploads receipt as proof of payment
   - Duty loader (admin) reviews the receipt

3. **Processing**
   - Duty loader approves the transaction
   - System calculates rebates
   - System sends deposit request to casino API
   - Transaction status is updated to "processing"

4. **Completion**
   - Casino API confirms the deposit
   - System updates transaction status to "completed"
   - Rebates are processed and distributed
   - System updates user balances

### Withdrawal Flow

1. **Creation**
   - User initiates a withdrawal request
   - System validates the request (amount, balance, etc.)
   - Transaction is created with "pending" status

2. **Admin Review**
   - Duty loader reviews the withdrawal request
   - System checks if upline agents have sufficient balance for rebates
   - Duty loader approves the withdrawal request

3. **Processing**
   - System sends withdrawal request to casino API
   - Transaction status is updated to "processing"
   - Casino API processes the withdrawal

4. **Payment Execution**
   - Duty loader sends payment to user's bank account
   - Duty loader uploads receipt as proof of payment
   - Transaction status is updated to "completed"
   - Rebates are processed and deducted
   - System updates user balances

## Creating Transactions

### Creating a Deposit

1. Navigate to the "Transactions" page
2. Click "New Deposit"
3. Fill in the following information:
   - Amount
   - Payment method
   - Casino username
   - Comments (optional)
4. Submit the form to create the deposit request
5. After sending the payment, upload the receipt

### Creating a Withdrawal

1. Navigate to the "Transactions" page
2. Click "New Withdrawal"
3. Fill in the following information:
   - Amount
   - Bank account for receiving payment
   - Casino username
   - Comments (optional)
4. Submit the form to create the withdrawal request

## Transaction Approval

Only designated duty loaders (admin users) can approve transactions.

### Approving a Deposit

1. Navigate to the "Transaction Approval" page
2. Filter for pending deposit transactions
3. Review the transaction details and receipt
4. Verify that the payment has been received
5. Click "Approve" to approve the deposit
6. The system will:
   - Update the transaction status
   - Calculate and process rebates
   - Send the deposit request to the casino API

### Approving a Withdrawal

1. Navigate to the "Transaction Approval" page
2. Filter for pending withdrawal transactions
3. Review the transaction details
4. Verify that there are sufficient funds
5. Click "Approve" to approve the withdrawal
6. Process the payment to the user's bank account
7. Upload a receipt of the payment
8. Mark the transaction as "completed"

## Receipt Management

Receipts are essential for transaction verification:

### Uploading a Receipt

1. Navigate to the transaction details page
2. Click "Upload Receipt"
3. Select an image file (JPEG, PNG, etc.)
4. Submit the upload
5. The receipt will be attached to the transaction

### Viewing Receipts

1. Navigate to the transaction details page
2. Click "View Receipt" to see the uploaded receipt
3. Admins can download receipts for record-keeping

## Rebate Calculations

Rebates are a key feature of TMPay and affect transaction processing.

### Deposit Rebates

For deposits, rebates are added to the deposited amount:

1. Player initiates a deposit of 100 PHP
2. Agent has a rebate percentage of 4%
3. System calculates: 100 × (1 + 4/100) = 104 PHP
4. Casino receives a deposit request for 104 PHP
5. Player gets 104 chips in their casino account
6. Agent is credited with the rebate amount (4 PHP)

### Withdrawal Rebates

For withdrawals, rebates are deducted from the upline's balance:

1. Player initiates a withdrawal of 100 PHP
2. Agent has a rebate percentage of 4%
3. System calculates: 100 × (4/100) = 4 PHP
4. System checks if the agent has at least 4 PHP balance
5. Casino processes a withdrawal of 100 PHP
6. Agent's balance is reduced by the rebate amount (4 PHP)

## Transaction Search and Filtering

To find specific transactions:

1. Navigate to the "Transactions" page
2. Use the filter panel to filter by:
   - Transaction type (deposit/withdrawal)
   - Status (pending, processing, completed, rejected)
   - Date range
   - Amount range
   - Payment method
   - Username
3. Click "Apply Filters" to see matching transactions
4. Use the search box for quick text searching

## Transaction Reports

TMPay provides comprehensive transaction reporting:

### Transaction Summary Report

1. Navigate to the "Reports" page
2. Select "Transaction Summary"
3. Set the desired date range
4. View summary metrics:
   - Total deposits
   - Total withdrawals
   - Net balance
   - Average transaction size
   - Transaction count by status

### Transaction Detail Report

1. Navigate to the "Reports" page
2. Select "Transaction Details"
3. Set the desired filters:
   - Date range
   - Transaction type
   - User or user group
4. Export the report to CSV or PDF as needed

## Payment Methods

TMPay supports various Philippine payment methods:

### Bank Transfers

Transactions using major Philippine banks:
- BDO (Banco de Oro)
- BPI (Bank of the Philippine Islands)
- Metrobank
- PNB (Philippine National Bank)
- Landbank
- Other local banks

### E-wallets

Electronic wallet services:
- GCash
- PayMaya
- GrabPay
- Coins.ph

### Remittance Services

Money transfer services:
- Palawan Express
- Cebuana Lhuillier
- M Lhuillier
- Western Union

## Transaction Limits

TMPay enforces transaction limits for security and compliance:

### Default Limits

- Minimum deposit: 100 PHP
- Maximum deposit: 50,000 PHP
- Minimum withdrawal: 500 PHP
- Maximum withdrawal: 50,000 PHP

### Limit Adjustments

Limits can be adjusted based on user role and hierarchy:
- Higher limits for higher-tier agents
- Lower limits for new players
- Custom limits for VIP players

## Transaction Security

Security measures for transactions include:

### Authentication

- All transactions require user authentication
- Approval actions require admin authentication
- Sensitive operations may require 2FA

### Verification

- Receipt uploads required for proof of payment
- Multiple admin levels for transaction verification
- Balance checks before processing

### Audit Trail

- All transaction events are logged
- Changes to transaction status are recorded
- User actions are tracked for accountability

## Troubleshooting

### Common Transaction Issues

#### Transaction Stuck in "Pending" Status

1. Check if the duty loader has reviewed the transaction
2. Verify that the receipt has been uploaded
3. Ensure the casino API is functioning correctly
4. Check for any system notifications or errors

#### Transaction Failed After Approval

1. Check the casino API response
2. Verify that rebate calculations are correct
3. Ensure the user has sufficient balance (for withdrawals)
4. Check if all required information was provided

#### Receipt Upload Issues

1. Verify the file format is supported (JPEG, PNG, etc.)
2. Check that the file size is under the limit (5MB)
3. Ensure the transaction ID is correctly associated
4. Try using a different browser or device

## Best Practices

### For Users

- Upload clear, legible receipt images
- Include transaction reference numbers in payment descriptions
- Double-check bank account details before requesting withdrawals
- Keep receipts for your records

### For Administrators

- Process transactions promptly (ideally within 24 hours)
- Verify receipt details carefully before approval
- Maintain consistent shift schedules for transaction processing
- Regularly reconcile transaction records with the casino system

### For System Maintenance

- Regularly back up transaction data
- Monitor transaction volumes and patterns
- Periodically audit transaction records
- Update payment method options as needed