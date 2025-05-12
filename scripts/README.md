# TMPay Scripts

This directory contains utility scripts for the TMPay Transaction Management Platform.

## Available Scripts

### Database Management

- `cleanup-demo-accounts.ts` - Removes all demo accounts from the database while preserving the owner and loader accounts. Use this to clean up the database for production deployment.
  - Usage: `npx tsx scripts/cleanup-demo-accounts.ts` or run the helper script `./run-cleanup-demo.sh`

### User Management

- `create-admin.ts` - Creates a new admin user account with specified credentials
- `create-super-admin.ts` - Creates a new super-admin user account with specified credentials
- `create-demo-users.ts` - Creates sample demo users for testing purposes
- `reset-owner-password.ts` - Resets the password for the owner account

### API Testing

- `test-casino-api.ts` - Tests the connection and functionality of the Casino API integration
  - Tests deposit and withdrawal operations with the 747 Casino API
  - Verifies rebate calculations are working correctly
  - Usage: `npx tsx scripts/test-casino-api.ts` or run the helper script `./run-casino-api-test.sh`

## Running Scripts

Most scripts can be run with:

```bash
npx tsx scripts/script-name.ts
```

Or by using the provided shell scripts where available:

```bash
./scripts/run-cleanup-demo.sh
```