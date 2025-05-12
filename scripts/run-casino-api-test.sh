#!/bin/bash

# This script tests the Casino API integration
# It will verify deposits, withdrawals, and rebate calculations

echo "Starting TMPay Casino API Integration Test..."
echo "This test will verify deposits, withdrawals, and rebate calculations"
echo "==============================================================="

# Check if casino API tokens are set
if [ -z "$COUNTRY_MANAGER_TOKEN" ] || [ -z "$REGIONAL_MANAGER_TOKEN" ] || [ -z "$CITY_MANAGER_TOKEN" ]; then
  echo "Error: One or more casino API tokens are not set in the environment."
  echo "Please make sure the following environment variables are set:"
  echo "- COUNTRY_MANAGER_TOKEN"
  echo "- REGIONAL_MANAGER_TOKEN" 
  echo "- CITY_MANAGER_TOKEN"
  echo ""
  echo "Test aborted."
  exit 1
fi

# Run the TypeScript test script
npx tsx scripts/test-casino-api.ts

echo "Casino API test completed!"