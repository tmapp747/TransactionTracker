# TMPay API Reference

This document provides a comprehensive reference for all API endpoints available in the TMPay Transaction Manager system.

## API Overview

The TMPay API is a RESTful API that follows standard HTTP methods and status codes. All API endpoints are prefixed with `/api`.

### Authentication

Most API endpoints require authentication. To authenticate, you need to:

1. Send a POST request to `/api/login` with valid credentials
2. The server will set a session cookie that must be included in subsequent requests
3. To check authentication status, use the `/api/user` endpoint
4. To end the session, use the `/api/logout` endpoint

### Response Format

All API responses are in JSON format. Successful responses typically include:

```json
{
  "data": {}, // Response data
  "message": "Success message"
}
```

Error responses typically include:

```json
{
  "error": "Error message",
  "status": 400 // HTTP status code
}
```

## API Endpoints

### Authentication

#### Register User

```
POST /api/register
```

Creates a new user account.

**Request Body:**

```json
{
  "username": "string",
  "password": "string",
  "email": "string",
  "fullName": "string",
  "role": "string",
  "casinoUsername": "string",
  "uplineUserId": "number",
  "rebatePercentage": "number"
}
```

**Response:**

```json
{
  "id": "number",
  "username": "string",
  "email": "string",
  "fullName": "string",
  "role": "string",
  "casinoUsername": "string",
  "uplineUserId": "number",
  "rebatePercentage": "number",
  "approved": "boolean",
  "createdAt": "string"
}
```

#### Login

```
POST /api/login
```

Authenticates a user and creates a session.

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
  "fullName": "string",
  "role": "string",
  "casinoUsername": "string",
  "uplineUserId": "number",
  "rebatePercentage": "number",
  "approved": "boolean",
  "createdAt": "string"
}
```

#### Logout

```
POST /api/logout
```

Ends the current user session.

**Response:**

```json
{
  "message": "Logged out successfully"
}
```

#### Current User

```
GET /api/user
```

Returns the currently authenticated user.

**Response:**

```json
{
  "id": "number",
  "username": "string",
  "email": "string",
  "fullName": "string",
  "role": "string",
  "casinoUsername": "string",
  "uplineUserId": "number",
  "rebatePercentage": "number",
  "approved": "boolean",
  "createdAt": "string"
}
```

### User Management

#### Get All Users

```
GET /api/users
```

Returns a list of all users. Requires admin privileges.

**Response:**

```json
[
  {
    "id": "number",
    "username": "string",
    "email": "string",
    "fullName": "string",
    "role": "string",
    "casinoUsername": "string",
    "uplineUserId": "number",
    "rebatePercentage": "number",
    "approved": "boolean",
    "createdAt": "string"
  }
]
```

#### Get User by ID

```
GET /api/users/:id
```

Returns a specific user by ID.

**Response:**

```json
{
  "id": "number",
  "username": "string",
  "email": "string",
  "fullName": "string",
  "role": "string",
  "casinoUsername": "string",
  "uplineUserId": "number",
  "rebatePercentage": "number",
  "approved": "boolean",
  "createdAt": "string"
}
```

#### Update User

```
PATCH /api/users/:id
```

Updates a user's information.

**Request Body:**

```json
{
  "email": "string",
  "fullName": "string",
  "role": "string",
  "casinoUsername": "string",
  "rebatePercentage": "number",
  "approved": "boolean"
}
```

**Response:**

```json
{
  "id": "number",
  "username": "string",
  "email": "string",
  "fullName": "string",
  "role": "string",
  "casinoUsername": "string",
  "uplineUserId": "number",
  "rebatePercentage": "number",
  "approved": "boolean",
  "createdAt": "string"
}
```

#### Approve User

```
POST /api/users/:id/approve
```

Approves a user account, allowing them to perform transactions.

**Response:**

```json
{
  "message": "User approved successfully",
  "user": {
    "id": "number",
    "username": "string",
    "approved": true
  }
}
```

#### Get Downline Users

```
GET /api/users/:id/downline
```

Returns all users in the downline of a specific user.

**Response:**

```json
[
  {
    "id": "number",
    "username": "string",
    "email": "string",
    "fullName": "string",
    "role": "string",
    "casinoUsername": "string",
    "uplineUserId": "number",
    "rebatePercentage": "number",
    "approved": "boolean",
    "createdAt": "string"
  }
]
```

### Transactions

#### Create Transaction

```
POST /api/transactions
```

Creates a new transaction (deposit or withdrawal).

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
  "casinoUsername": "string"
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
  "casinoUsername": "string",
  "casinoTransactionRef": "string",
  "receiptImageUrl": "string",
  "createdAt": "string"
}
```

#### Get All Transactions

```
GET /api/transactions
```

Returns a list of all transactions for the current user.

**Query Parameters:**

- `status` - Filter by transaction status
- `type` - Filter by transaction type
- `userId` - Filter by user ID (admin only)
- `startDate` - Filter by start date
- `endDate` - Filter by end date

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
    "casinoUsername": "string",
    "casinoTransactionRef": "string",
    "receiptImageUrl": "string",
    "createdAt": "string"
  }
]
```

#### Get Transaction by ID

```
GET /api/transactions/:id
```

Returns a specific transaction by ID.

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
  "casinoUsername": "string",
  "casinoTransactionRef": "string",
  "receiptImageUrl": "string",
  "createdAt": "string"
}
```

#### Update Transaction Status

```
PATCH /api/transactions/:id
```

Updates a transaction's status.

**Request Body:**

```json
{
  "status": "completed|rejected|pending"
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
  "casinoUsername": "string",
  "casinoTransactionRef": "string",
  "receiptImageUrl": "string",
  "createdAt": "string"
}
```

#### Upload Transaction Receipt

```
POST /api/upload-receipt
```

Uploads a receipt image for a transaction.

**Request Body:**

- `transactionId` - ID of the transaction
- `receipt` - Image file (multipart/form-data)

**Response:**

```json
{
  "message": "Receipt uploaded successfully",
  "receiptImageUrl": "string",
  "fileName": "string"
}
```

### Bank Accounts

#### Create Bank Account

```
POST /api/bank-accounts
```

Creates a new bank account for a user.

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

#### Get User Bank Accounts

```
GET /api/users/:userId/bank-accounts
```

Returns all bank accounts for a specific user.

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

#### Delete Bank Account

```
DELETE /api/bank-accounts/:id
```

Deletes a bank account.

**Response:**

```json
{
  "message": "Bank account deleted successfully"
}
```

### Payment Methods

#### Get Enabled Payment Methods

```
GET /api/payment-methods/enabled
```

Returns a list of enabled payment methods.

**Response:**

```json
[
  "string"
]
```

#### Update Enabled Payment Methods

```
POST /api/payment-methods/enabled
```

Updates the list of enabled payment methods. Requires admin privileges.

**Request Body:**

```json
{
  "methodIds": ["string"]
}
```

**Response:**

```json
{
  "message": "Payment methods updated successfully",
  "enabledMethods": ["string"]
}
```

### Rebates

#### Calculate Rebate Impact

```
POST /api/rebates/calculate-impact
```

Calculates the impact of a transaction on rebates.

**Request Body:**

```json
{
  "userId": "number",
  "amount": "number",
  "type": "deposit|withdrawal"
}
```

**Response:**

```json
[
  {
    "uplineUserId": "number",
    "rebateAmount": "number",
    "hasEnoughBalance": "boolean"
  }
]
```

### Casino API Integration

#### Check Casino API Connection

```
GET /api/casino/check-connection
```

Checks if the connection to the casino API is working.

**Response:**

```json
{
  "connected": "boolean",
  "message": "string"
}
```

## Error Codes

| Status Code | Description                                           |
|-------------|-------------------------------------------------------|
| 400         | Bad Request - Invalid parameters or request body      |
| 401         | Unauthorized - Missing or invalid authentication      |
| 403         | Forbidden - Insufficient permissions                  |
| 404         | Not Found - Resource not found                        |
| 409         | Conflict - Resource already exists                    |
| 422         | Unprocessable Entity - Validation errors              |
| 500         | Internal Server Error - Server encountered an error   |

## Rate Limiting

The API implements rate limiting to prevent abuse. Limits are:

- 100 requests per minute for authenticated users
- 20 requests per minute for unauthenticated requests

When rate limit is exceeded, the API responds with a 429 Too Many Requests status code.

## Pagination

Endpoints that return lists support pagination using the following query parameters:

- `page` - Page number (default: 1)
- `limit` - Number of items per page (default: 20, max: 100)

Example:

```
GET /api/transactions?page=2&limit=50
```

Response includes pagination metadata:

```json
{
  "data": [...],
  "pagination": {
    "total": 120,
    "page": 2,
    "limit": 50,
    "pages": 3
  }
}
```

## Filtering and Sorting

List endpoints support filtering and sorting:

- Filtering: Use query parameters that match field names
- Sorting: Use `sort` parameter with field name, prefix with `-` for descending order

Example:

```
GET /api/transactions?type=deposit&status=pending&sort=-createdAt
```

## API Versioning

The current API version is v1. All endpoints are accessible without a version prefix, but you can also use:

```
/api/v1/resource
```

Future API versions will use:

```
/api/v2/resource
```