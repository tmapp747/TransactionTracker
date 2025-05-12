#!/bin/bash

# This script runs the cleanup-demo-accounts.ts script to remove all demo accounts
# while preserving the owner and loader accounts

echo "Starting TMPay demo account cleanup..."

# Run the TypeScript script
npx tsx scripts/cleanup-demo-accounts.ts

echo "Cleanup process completed!"