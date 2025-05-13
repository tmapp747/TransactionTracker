# TMPay API Reference

This document provides a comprehensive reference for all API endpoints in the TMPay Transaction Manager.

## Authentication Endpoints

### Register a new user

```
POST /api/register
```

**Request Body:**
```json
{
  "username": "string",
  "password": "string",
  "email": "string",
  "role": "string",
  "fullName": "string",
  "phoneNumber": "string",
  "uplineUserId": "number", 
  "casinoUsername": "string"
}
```

**Response:**
```json
{
  "id": "number",
  "username": "string",
  "email": "string",
  "role": "string",
  "fullName": "string",
  "phoneNumber": "string",
  "uplineUserId": "number",
  "casinoUsername": "string",
  "isApproved": "boolean",
  "createdAt": "string",
  "updatedAt": "string"
}
```

### Login

```
POST /api/login
```

**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "id": "number",
  "username": "string",
  "email": "string",
  "role": "string",
  "fullName": "string",
  "phoneNumber": "string",
  "uplineUserId": "number",
  "casinoUsername": "string",
  "isApproved": "boolean",
  "createdAt": "string",
  "updatedAt": "string"
}
```

### Logout

```
POST /api/logout
```

**Response:**
```
200 OK
```

### Get Current User

```
GET /api/user
```

**Response:**
```json
{
  "id": "number",
  "username": "string",
  "email": "string",
  "role": "string",
  "fullName": "string",
  "phoneNumber": "string",
  "uplineUserId": "number",
  "casinoUsername": "string",
  "isApproved": "boolean",
  "createdAt": "string",
  "updatedAt": "string"
}
```

## User Management Endpoints

### Get All Users

```
GET /api/users
```

**Response:**
```json
[
  {
    "id": "number",
    "username": "string",
    "email": "string",
    "role": "string",
    "fullName": "string",
    "phoneNumber": "string",
    "uplineUserId": "number",
    "casinoUsername": "string",
    "isApproved": "boolean",
    "createdAt": "string",
    "updatedAt": "string"
  }
]
```

### Get User By ID

```
GET /api/users/:id
```

**Response:**
```json
{
  "id": "number",
  "username": "string",
  "email": "string",
  "role": "string",
  "fullName": "string",
  "phoneNumber": "string",
  "uplineUserId": "number",
  "casinoUsername": "string",
  "isApproved": "boolean",
  "createdAt": "string",
  "updatedAt": "string"
}
```

### Update User

```
PATCH /api/users/:id
```

**Request Body:**
```json
{
  "email": "string",
  "fullName": "string",
  "phoneNumber": "string"
}
```

**Response:**
```json
{
  "id": "number",
  "username": "string",
  "email": "string",
  "role": "string",
  "fullName": "string",
  "phoneNumber": "string",
  "uplineUserId": "number",
  "casinoUsername": "string",
  "isApproved": "boolean",
  "createdAt": "string",
  "updatedAt": "string"
}
```

### Approve User

```
POST /api/users/:id/approve
```

**Response:**
```json
{
  "id": "number",
  "username": "string",
  "email": "string",
  "role": "string",
  "fullName": "string",
  "phoneNumber": "string",
  "uplineUserId": "number",
  "casinoUsername": "string",
  "isApproved": "boolean",
  "createdAt": "string",
  "updatedAt": "string"
}
```

### Get User Downlines

```
GET /api/users/:id/downlines
```

**Response:**
```json
[
  {
    "id": "number",
    "username": "string",
    "email": "string",
    "role": "string",
    "fullName": "string",
    "phoneNumber": "string",
    "uplineUserId": "number",
    "casinoUsername": "string",
    "isApproved": "boolean",
    "createdAt": "string",
    "updatedAt": "string"
  }
]
```

## Transaction Endpoints

### Create Transaction

```
POST /api/transactions
```

**Request Body:**
```json
{
  "userId": "number",
  "type": "deposit|withdrawal",
  "amount": "number",
  "status": "pending",
  "paymentMethod": "string",
  "bankAccountId": "number",
  "comment": "string",
  "casinoUsername": "string",
  "rebatePercentage": "number"
}
```

**Response:**
```json
{
  "id": "number",
  "userId": "number",
  "type": "string",
  "amount": "number",
  "status": "string",
  "paymentMethod": "string",
  "bankAccountId": "number",
  "comment": "string",
  "receiptImageUrl": "string|null",
  "casinoUsername": "string",
  "casinoTransactionRef": "string|null",
  "rebatePercentage": "number",
  "createdAt": "string",
  "updatedAt": "string"
}
```

### Get Transactions

```
GET /api/transactions
```

**Query Parameters:**
- `userId` (optional): Filter by user ID
- `type` (optional): Filter by transaction type
- `status` (optional): Filter by status
- `startDate` (optional): Filter by start date
- `endDate` (optional): Filter by end date

**Response:**
```json
[
  {
    "id": "number",
    "userId": "number",
    "type": "string",
    "amount": "number",
    "status": "string",
    "paymentMethod": "string",
    "bankAccountId": "number",
    "comment": "string",
    "receiptImageUrl": "string|null",
    "casinoUsername": "string",
    "casinoTransactionRef": "string|null",
    "rebatePercentage": "number",
    "createdAt": "string",
    "updatedAt": "string",
    "user": {
      "id": "number",
      "username": "string",
      "role": "string"
    }
  }
]
```

### Get Transaction by ID

```
GET /api/transactions/:id
```

**Response:**
```json
{
  "id": "number",
  "userId": "number",
  "type": "string",
  "amount": "number",
  "status": "string",
  "paymentMethod": "string",
  "bankAccountId": "number",
  "comment": "string",
  "receiptImageUrl": "string|null",
  "casinoUsername": "string",
  "casinoTransactionRef": "string|null",
  "rebatePercentage": "number",
  "createdAt": "string",
  "updatedAt": "string",
  "user": {
    "id": "number",
    "username": "string",
    "role": "string"
  }
}
```

### Approve Transaction

```
POST /api/transactions/:id/approve
```

**Response:**
```json
{
  "id": "number",
  "userId": "number",
  "type": "string",
  "amount": "number",
  "status": "approved",
  "paymentMethod": "string",
  "bankAccountId": "number",
  "comment": "string",
  "receiptImageUrl": "string|null",
  "casinoUsername": "string",
  "casinoTransactionRef": "string",
  "rebatePercentage": "number",
  "createdAt": "string",
  "updatedAt": "string"
}
```

### Reject Transaction

```
POST /api/transactions/:id/reject
```

**Request Body:**
```json
{
  "rejectionReason": "string"
}
```

**Response:**
```json
{
  "id": "number",
  "userId": "number",
  "type": "string",
  "amount": "number",
  "status": "rejected",
  "paymentMethod": "string",
  "bankAccountId": "number",
  "comment": "string",
  "receiptImageUrl": "string|null",
  "casinoUsername": "string",
  "casinoTransactionRef": "string|null",
  "rebatePercentage": "number",
  "rejectionReason": "string",
  "createdAt": "string",
  "updatedAt": "string"
}
```

### Upload Receipt

```
POST /api/upload-receipt
```

**Form Data:**
- `receipt`: File (image)
- `transactionId`: number

**Response:**
```json
{
  "message": "Receipt uploaded successfully",
  "receiptImageUrl": "string",
  "fileName": "string"
}
```

## Bank Account Endpoints

### Create Bank Account

```
POST /api/bank-accounts
```

**Request Body:**
```json
{
  "userId": "number",
  "accountType": "bank|ewallet",
  "bankName": "string",
  "accountNumber": "string",
  "accountHolder": "string",
  "isDefault": "boolean",
  "isAdmin": "boolean"
}
```

**Response:**
```json
{
  "id": "number",
  "userId": "number",
  "accountType": "string",
  "bankName": "string",
  "accountNumber": "string",
  "accountHolder": "string",
  "isDefault": "boolean",
  "isAdmin": "boolean",
  "createdAt": "string"
}
```

### Get Bank Accounts

```
GET /api/bank-accounts
```

**Query Parameters:**
- `userId` (optional): Filter by user ID
- `isAdmin` (optional): Filter admin accounts

**Response:**
```json
[
  {
    "id": "number",
    "userId": "number",
    "accountType": "string",
    "bankName": "string",
    "accountNumber": "string",
    "accountHolder": "string",
    "isDefault": "boolean",
    "isAdmin": "boolean",
    "createdAt": "string"
  }
]
```

### Get Bank Account by ID

```
GET /api/bank-accounts/:id
```

**Response:**
```json
{
  "id": "number",
  "userId": "number",
  "accountType": "string",
  "bankName": "string",
  "accountNumber": "string",
  "accountHolder": "string",
  "isDefault": "boolean",
  "isAdmin": "boolean",
  "createdAt": "string"
}
```

### Update Bank Account

```
PATCH /api/bank-accounts/:id
```

**Request Body:**
```json
{
  "bankName": "string",
  "accountNumber": "string",
  "accountHolder": "string",
  "isDefault": "boolean"
}
```

**Response:**
```json
{
  "id": "number",
  "userId": "number",
  "accountType": "string",
  "bankName": "string",
  "accountNumber": "string",
  "accountHolder": "string",
  "isDefault": "boolean",
  "isAdmin": "boolean",
  "createdAt": "string"
}
```

### Delete Bank Account

```
DELETE /api/bank-accounts/:id
```

**Response:**
```
200 OK
```

## Payment Method Endpoints

### Get Enabled Payment Methods

```
GET /api/payment-methods/enabled
```

**Response:**
```json
[
  "string"
]
```

### Update Enabled Payment Methods

```
POST /api/payment-methods/enabled
```

**Request Body:**
```json
{
  "methodIds": ["string"]
}
```

**Response:**
```json
{
  "message": "Payment methods updated successfully"
}
```

## Casino API Integration Endpoints

### Verify Casino Hierarchy

```
POST /api/verify-hierarchy
```

**Request Body:**
```json
{
  "casinoUsername": "string",
  "isAgent": "boolean"
}
```

**Response:**
```json
{
  "validHierarchy": "boolean",
  "possibleRoles": ["string"],
  "message": "string"
}
```

### Check Casino API Connection

```
GET /api/check-casino-connection
```

**Response:**
```json
{
  "connected": "boolean",
  "message": "string"
}
```

## Rebate Endpoints

### Get Rebate Settings

```
GET /api/rebates
```

**Response:**
```json
[
  {
    "id": "number",
    "userId": "number",
    "percentage": "number",
    "createdAt": "string",
    "updatedAt": "string",
    "user": {
      "id": "number",
      "username": "string",
      "role": "string"
    }
  }
]
```

### Update Rebate Setting

```
POST /api/rebates
```

**Request Body:**
```json
{
  "userId": "number",
  "percentage": "number"
}
```

**Response:**
```json
{
  "id": "number",
  "userId": "number",
  "percentage": "number",
  "createdAt": "string",
  "updatedAt": "string"
}
```

## Dashboard Endpoints

### Get Dashboard Stats

```
GET /api/dashboard/stats
```

**Response:**
```json
{
  "totalDeposits": "number",
  "totalWithdrawals": "number",
  "netBalance": "number",
  "pendingTransactions": "number",
  "todayTransactions": "number",
  "userCount": "number"
}
```

### Get Performance Data

```
GET /api/dashboard/performance
```

**Response:**
```json
{
  "areas": [
    {
      "id": "number",
      "name": "string",
      "deposits": "number",
      "withdrawals": "number",
      "net": "number"
    }
  ],
  "agents": [
    {
      "id": "number",
      "name": "string",
      "deposits": "number",
      "withdrawals": "number",
      "net": "number"
    }
  ],
  "timeData": [
    {
      "date": "string",
      "deposits": "number",
      "withdrawals": "number"
    }
  ]
}
```

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request

```json
{
  "error": "string"
}
```

### 401 Unauthorized

```json
{
  "error": "Unauthorized"
}
```

### 403 Forbidden

```json
{
  "error": "Forbidden"
}
```

### 404 Not Found

```json
{
  "error": "Not found"
}
```

### 500 Internal Server Error

```json
{
  "error": "Internal server error"
}
```