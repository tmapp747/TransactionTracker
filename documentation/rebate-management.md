# TMPay Rebate Management Guide

This document provides a comprehensive guide to understanding and managing the rebate system in the TMPay Transaction Manager.

## Rebate System Overview

The rebate system is a core feature of TMPay that allows for the distribution of commission percentages throughout the user hierarchy. Rebates are calculated based on transaction amounts and the rebate percentage assigned to each user.

## How Rebates Work

Rebates function differently depending on the transaction type:

### Deposit Rebates

When a player makes a deposit:

1. The player initiates a deposit for a specific amount (e.g., 100 PHP)
2. The system calculates the rebate based on the agent's rebate percentage (e.g., 4%)
3. The deposit amount is increased by the rebate percentage (e.g., 100 × 1.04 = 104 PHP)
4. The increased amount is deposited to the player's casino account (104 PHP)
5. The agent receives the rebate amount as a credit (4 PHP)

This means:
- Player receives more chips than they paid for
- The rebate cost is covered by the casino/system
- Agents are incentivized to encourage deposits

### Withdrawal Rebates

When a player makes a withdrawal:

1. The player initiates a withdrawal for a specific amount (e.g., 100 PHP)
2. The system calculates the rebate based on the agent's rebate percentage (e.g., 4%)
3. The withdrawal amount remains the same (100 PHP to the player)
4. The upline agent's balance is reduced by the rebate amount (4 PHP)
5. The system records the rebate deduction

This means:
- Player receives exactly the amount they requested
- The rebate amount is deducted from the agent's balance
- Agents must maintain sufficient balance to cover potential withdrawal rebates

## Rebate Hierarchy and Distribution

The rebate system follows the user hierarchy:

1. **Top-Down Assignment**: Rebate percentages are assigned from top to bottom in the hierarchy
2. **Cumulative Impact**: Each level's rebate contributes to the total rebate amount
3. **Balance Requirements**: For withdrawals, each level must have sufficient balance to cover their portion of the rebate

### Example Rebate Hierarchy

```
Owner (0%)
│
├── Country Manager (1%)
│   │
│   └── Regional Manager (1.5%)
│       │
│       └── City Manager (2%)
│           │
│           └── Area Manager (2.5%)
│               │
│               └── Agent (3%)
│                   │
│                   └── Player (0%)
```

### Rebate Calculation Example

#### Deposit Example

Player deposits 1,000 PHP with the hierarchy above:

1. Agent rebate: 3% of 1,000 = 30 PHP
2. Area Manager rebate: 2.5% of 1,000 = 25 PHP
3. City Manager rebate: 2% of 1,000 = 20 PHP
4. Regional Manager rebate: 1.5% of 1,000 = 15 PHP
5. Country Manager rebate: 1% of 1,000 = 10 PHP

Total rebate: 100 PHP (10%)
Amount deposited to casino: 1,100 PHP
Player receives: 1,100 casino chips

#### Withdrawal Example

Player withdraws 1,000 PHP with the hierarchy above:

1. Agent rebate deduction: 3% of 1,000 = 30 PHP
2. Area Manager rebate deduction: 2.5% of 1,000 = 25 PHP
3. City Manager rebate deduction: 2% of 1,000 = 20 PHP
4. Regional Manager rebate deduction: 1.5% of 1,000 = 15 PHP
5. Country Manager rebate deduction: 1% of 1,000 = 10 PHP

Total rebate deduction: 100 PHP (10%)
Amount withdrawn from casino: 1,000 PHP
Player receives: 1,000 PHP

## Setting Up Rebate Percentages

### Assigning Rebate Percentages

To assign a rebate percentage to a user:

1. Navigate to the Users page
2. Select the user you want to modify
3. Click "Edit User"
4. Set the rebate percentage (0-100%)
5. Save changes

### Rebate Percentage Guidelines

When setting rebate percentages, consider:

1. **Profitability**: Higher rebates mean higher costs
2. **Hierarchy Level**: Higher-level users typically have lower rebate percentages
3. **Market Competition**: Set rates that are competitive with other platforms
4. **User Performance**: Reward high-performing agents with better rates
5. **Total Rebate Impact**: Consider the combined effect of all levels' rebates

Recommended ranges by role:
- Country Manager: 0.5% - 1.5%
- Regional Manager: 1% - 2%
- City Manager: 1.5% - 2.5%
- Area Manager: 2% - 3%
- Agent: 2.5% - 5%

## Monitoring Rebate Impact

### Rebate Reports

TMPay provides detailed rebate reporting:

1. Navigate to the "Rebate Analytics" page
2. Set the desired date range
3. View rebate metrics:
   - Total rebate amounts
   - Rebate distribution by user/level
   - Rebate impact on profitability
   - Comparison of deposit vs. withdrawal rebates

### Rebate Balance Monitoring

To monitor rebate balances:

1. Navigate to the "Users" page
2. Review user balances
3. Identify users with low balances who may not be able to cover withdrawal rebates
4. Take corrective action (require deposits, adjust rebate percentages, etc.)

## Managing Rebate Risks

### Withdrawal Rebate Risks

Withdrawal rebates pose a risk if agents don't have sufficient balance:

1. **Pre-Transaction Validation**: TMPay automatically checks if all upline users have sufficient balance to cover potential rebate deductions
2. **Transaction Rejection**: If any upline doesn't have sufficient balance, the withdrawal is rejected
3. **Risk Alerts**: The system can be configured to alert admins when users have low balances

### Risk Mitigation Strategies

1. **Minimum Balance Requirements**: Require agents to maintain a minimum balance
2. **Automatic Deposits**: Set up automatic deposit requirements when balance drops below threshold
3. **Tiered Rebate Rates**: Offer higher rates to agents who maintain higher balances
4. **Balance Monitoring**: Regularly review agent balances and alert them when low
5. **Transaction Limits**: Set maximum withdrawal amounts based on available rebate balance

## Rebate Analytics

### Performance Metrics

TMPay provides the following rebate analytics:

1. **Rebate Distribution**: How rebates are distributed across the hierarchy
2. **Rebate Profitability**: How rebates impact overall profitability
3. **Rebate Trends**: How rebate amounts change over time
4. **User-Level Analysis**: Which users generate the most rebate activity
5. **Deposit-to-Withdrawal Ratio**: Balance between deposit and withdrawal rebates

### Rebate Optimization

Based on analytics, optimize the rebate system by:

1. **Adjusting Rates**: Modify rebate percentages for optimal profitability
2. **Rebalancing Hierarchy**: Reorganize users for better rebate distribution
3. **Targeting Promotions**: Offer special rates during promotions
4. **Identifying Issues**: Spot potential problems with specific users or branches

## Rebate Configuration

TMPay allows for configurable rebate settings:

### System-Wide Settings

1. **Maximum Rebate Percentage**: Cap on the highest rebate percentage allowed
2. **Rebate Calculation Method**: How rebates are calculated and applied
3. **Auto-Approval Thresholds**: Transaction amounts that trigger automatic vs. manual approval
4. **Rebate Notification Settings**: When and how users are notified about rebates

### Per-Role Settings

1. **Default Rebate Percentage**: Starting rebate percentage for new users of each role
2. **Rebate Range Limits**: Minimum and maximum rebate percentages allowed for each role
3. **Approval Requirements**: Which roles require approval for rebate changes

## Troubleshooting Rebate Issues

### Common Rebate Problems

#### Transaction Rejected Due to Insufficient Rebate Balance

1. Check which upline user has insufficient balance
2. Require the user to deposit funds to cover potential rebates
3. Alternatively, temporarily reduce the rebate percentage

#### Rebate Calculation Discrepancies

1. Verify the rebate percentages for all users in the hierarchy
2. Check the transaction amount and type
3. Review the rebate calculation logs
4. Ensure the casino API is properly processing the adjusted amounts

#### Missing Rebate Credits

1. Verify the transaction was completed successfully
2. Check if the rebate was calculated correctly
3. Review the user's balance history
4. Check if there were any system errors during processing

## Best Practices

### Rebate Management Best Practices

1. **Clear Communication**: Ensure all users understand how rebates work
2. **Regular Review**: Periodically review and adjust rebate percentages
3. **Balance Monitoring**: Regularly check user balances to prevent issues
4. **Documentation**: Keep records of rebate changes and reasons
5. **Performance Tracking**: Monitor how rebate changes affect transaction volume
6. **Competitive Analysis**: Stay aware of rebate rates offered by competitors

### Administrator Guidelines

1. **Set Sustainable Rates**: Ensure rebate rates are financially sustainable
2. **Maintain Fairness**: Apply consistent rebate policies across similar users
3. **Address Issues Promptly**: Quickly resolve rebate calculation problems
4. **Educate Users**: Train users on how to manage their rebate balance
5. **Prevent Abuse**: Monitor for unusual patterns that might indicate rebate abuse

## Rebate System Configuration

### Technical Implementation

The rebate system is implemented in:
- `server/routes.ts`: API endpoints for rebate calculation and processing
- `server/storage.ts`: Storage layer for rebate data
- `shared/schema.ts`: Database schema for rebate tables
- `client/src/components/rebates`: Frontend components for rebate management

### Database Tables

Rebates are stored in the `rebates` table with the following structure:

- `id`: Unique identifier
- `userId`: User receiving the rebate
- `transactionId`: Associated transaction
- `amount`: Rebate amount
- `createdAt`: When the rebate was created
- `processedAt`: When the rebate was processed

## Conclusion

The rebate system is a powerful tool for incentivizing deposits and managing the distribution of commissions throughout your agent network. By properly managing rebate percentages, monitoring balances, and analyzing rebate data, you can optimize your operation for maximum profitability and user satisfaction.