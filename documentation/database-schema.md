# TMPay Database Schema

This document provides a comprehensive reference of the database schema used in the TMPay Transaction Manager system.

## Overview

TMPay uses a PostgreSQL database with Drizzle ORM for type-safe database access. The schema is defined in `shared/schema.ts` and includes tables for users, transactions, bank accounts, rebates, and system settings.

## Entity Relationship Diagram

Below is a simplified entity relationship diagram (ERD) of the TMPay database:

```
+----------------+       +----------------+       +----------------+
| Users          |       | Transactions   |       | BankAccounts   |
+----------------+       +----------------+       +----------------+
| id             |<------| userId         |       | id             |
| username       |       | type           |<------| userId         |
| password       |       | amount         |       | accountType    |
| email          |       | status         |       | bankName       |
| fullName       |       | paymentMethod  |-------| accountNumber  |
| role           |       | bankAccountId  |       | accountHolder  |
| casinoUsername |       | comment        |       | isDefault      |
| uplineUserId   |-------| casinoUsername |       | isAdmin        |
| rebatePercentage|      | transactionRef |       | createdAt      |
| approved       |       | receiptImageUrl|       +----------------+
| balance        |       | createdAt      |
| createdAt      |       +----------------+
+----------------+
        |
        |
        v
+----------------+       +----------------+
| Rebates        |       | Shifts        |
+----------------+       +----------------+
| id             |       | id             |
| userId         |-------| userId         |
| transactionId  |-------| startTime      |
| amount         |       | endTime        |
| createdAt      |       | openingBalance |
| processedAt    |       | closingBalance |
+----------------+       | status         |
                         | createdAt      |
                         +----------------+
```

## Tables

### Users

The `users` table stores information about all users in the system.

| Column           | Type      | Description                                   |
|------------------|-----------|-----------------------------------------------|
| id               | serial    | Primary key                                   |
| username         | text      | Unique username                               |
| password         | text      | Hashed password                               |
| email            | text      | User email address                            |
| fullName         | text      | User's full name                              |
| role             | text      | User role (owner, country_manager, etc.)      |
| casinoUsername   | text      | Username in the casino system                 |
| uplineUserId     | integer   | ID of the user's upline in the hierarchy      |
| rebatePercentage | numeric   | Rebate percentage (0-100)                     |
| approved         | boolean   | Whether the user is approved                  |
| balance          | numeric   | User's current balance                        |
| createdAt        | timestamp | Creation timestamp                            |

#### Indexes
- Primary Key: `id`
- Unique: `username`
- Foreign Key: `uplineUserId` references `users(id)`

#### Role Values
- `owner`
- `continental_manager`
- `country_manager` 
- `regional_manager`
- `city_manager`
- `area_manager`
- `agent`
- `player`

### Transactions

The `transactions` table stores all financial transactions in the system.

| Column             | Type      | Description                                  |
|--------------------|-----------|----------------------------------------------|
| id                 | serial    | Primary key                                  |
| userId             | integer   | User who initiated the transaction           |
| type               | text      | Transaction type (deposit, withdrawal)       |
| amount             | numeric   | Transaction amount                           |
| status             | text      | Transaction status                           |
| paymentMethod      | text      | Payment method used                          |
| bankAccountId      | integer   | Bank account used for the transaction        |
| comment            | text      | Transaction comment or note                  |
| casinoUsername     | text      | Username in the casino system                |
| casinoTransactionRef | text    | Reference ID from the casino API             |
| receiptImageUrl    | text      | URL to uploaded receipt image                |
| createdAt          | timestamp | Creation timestamp                           |

#### Indexes
- Primary Key: `id`
- Foreign Key: `userId` references `users(id)`
- Foreign Key: `bankAccountId` references `bank_accounts(id)`
- Index: `createdAt`

#### Transaction Types
- `deposit`
- `withdrawal`

#### Transaction Statuses
- `pending`
- `processing`
- `completed`
- `rejected`
- `failed`

### BankAccounts

The `bank_accounts` table stores banking information for users.

| Column          | Type      | Description                                     |
|-----------------|-----------|--------------------------------------------------|
| id              | serial    | Primary key                                      |
| userId          | integer   | User who owns the bank account                   |
| accountType     | text      | Type of account (bank, ewallet)                  |
| bankName        | text      | Name of the bank or e-wallet provider            |
| accountNumber   | text      | Account number                                   |
| accountHolder   | text      | Name of the account holder                       |
| isDefault       | boolean   | Whether this is the default account for the user |
| isAdmin         | boolean   | Whether this is an admin account                 |
| createdAt       | timestamp | Creation timestamp                               |

#### Indexes
- Primary Key: `id`
- Foreign Key: `userId` references `users(id)`
- Index: `(userId, isDefault)`

#### Account Types
- `bank`
- `ewallet`

### Rebates

The `rebates` table stores rebate information for transactions.

| Column         | Type      | Description                                    |
|----------------|-----------|------------------------------------------------|
| id             | serial    | Primary key                                    |
| userId         | integer   | User receiving the rebate                      |
| transactionId  | integer   | Associated transaction                         |
| amount         | numeric   | Rebate amount                                  |
| createdAt      | timestamp | Creation timestamp                             |
| processedAt    | timestamp | When the rebate was processed                  |

#### Indexes
- Primary Key: `id`
- Foreign Key: `userId` references `users(id)`
- Foreign Key: `transactionId` references `transactions(id)`
- Index: `processedAt`

### Shifts

The `shifts` table stores information about admin shifts.

| Column          | Type      | Description                                     |
|-----------------|-----------|--------------------------------------------------|
| id              | serial    | Primary key                                      |
| userId          | integer   | User (admin) who created the shift               |
| startTime       | timestamp | Shift start time                                 |
| endTime         | timestamp | Shift end time                                   |
| openingBalance  | numeric   | Balance at the start of the shift                |
| closingBalance  | numeric   | Balance at the end of the shift                  |
| status          | text      | Shift status (open, closed)                      |
| createdAt       | timestamp | Creation timestamp                               |

#### Indexes
- Primary Key: `id`
- Foreign Key: `userId` references `users(id)`
- Index: `startTime`
- Index: `endTime`

#### Shift Statuses
- `open`
- `closed`

### EnabledPaymentMethods

The `enabled_payment_methods` table stores which payment methods are currently enabled in the system.

| Column     | Type      | Description                    |
|------------|-----------|--------------------------------|
| id         | serial    | Primary key                    |
| methodId   | text      | Payment method identifier      |
| enabled    | boolean   | Whether the method is enabled  |
| updatedAt  | timestamp | Last update timestamp          |

#### Indexes
- Primary Key: `id`
- Unique: `methodId`

## Relationships

### User Hierarchy

The user hierarchy is implemented using a self-referential relationship in the `users` table, with the `uplineUserId` column referencing the `id` column of the same table. This creates a hierarchical structure where:

- Owner is at the top level (no upline)
- Continental managers report to the owner
- Country managers report to continental managers
- Regional managers report to country managers
- City managers report to regional managers
- Area managers report to city managers
- Agents report to area managers
- Players report to agents

### Transactions and Bank Accounts

Transactions are linked to bank accounts through the `bankAccountId` column in the `transactions` table, which references the `id` column in the `bank_accounts` table. This allows tracking which bank account was used for each transaction.

### Rebates and Transactions

Rebates are linked to transactions through the `transactionId` column in the `rebates` table, which references the `id` column in the `transactions` table. This allows tracking which rebates are associated with each transaction.

## Migrations

Database migrations in TMPay are handled using Drizzle Kit, which automatically generates migration files based on schema changes. To apply migrations, run:

```bash
npm run db:push
```

This command will push the schema changes to the database without requiring manual SQL migrations.

## Type Safety

TMPay uses Drizzle ORM with TypeScript to ensure type safety at the database level. The following types are generated from the schema:

- `User` - Type for user records
- `InsertUser` - Type for inserting new users
- `Transaction` - Type for transaction records
- `InsertTransaction` - Type for inserting new transactions
- `BankAccount` - Type for bank account records
- `InsertBankAccount` - Type for inserting new bank accounts
- `Rebate` - Type for rebate records
- `InsertRebate` - Type for inserting new rebates
- `Shift` - Type for shift records
- `InsertShift` - Type for inserting new shifts

These types ensure that data is properly typed throughout the application, from database to API to frontend.