# TMPay Transaction Manager - Project Documentation

## Project Overview
TMPay Transaction Manager is a comprehensive financial management system for a multi-tier casino network. The system handles deposits, withdrawals, user management, and administrative functions with real-time notifications, balance management, expense tracking, and admin timesheet management across three daily shifts.

### Key Features
- **Multi-tier User Hierarchy**: Owner, Continental Manager, Country Manager, Regional Manager, City Manager, Area Manager, Agent, and Player
- **Transaction Management**: Deposits, withdrawals with rebate calculations
- **Balance Management**: Real-time balance tracking with pending transaction support
- **Philippine-focused**: Uses Philippine Peso currency and local payment methods
- **Casino Integration**: 747 Casino API integration for real-time transfers
- **Rebate System**: Hierarchical rebate processing with automated calculations

## Recent Changes

### December 18, 2024 - Comprehensive Balance Management Implementation
**Major Feature Addition: Complete Balance Management System**

✅ **Balance API Routes Added**
- `/api/user-balance` - Get user balance with auto-creation
- `/api/user-balance/adjust` - Admin balance adjustments with notifications
- `/api/balance-history` - Transaction-based balance history

✅ **Balance Components Created**
- `BalanceCard` - Comprehensive balance display with visibility toggle
- `BalanceAdjustmentModal` - Admin tool for manual balance adjustments
- `BalanceHistoryModal` - Transaction history with balance progression
- `BalanceOverviewPage` - Admin dashboard for managing all user balances

✅ **Balance Hook System**
- `useBalance` - Real-time balance fetching
- `useBalanceHistory` - Transaction history management
- `useBalanceAdjustment` - Admin balance adjustment mutations
- `useCurrentBalance` - Formatted balance utilities

✅ **Transaction Integration**
- Pending amounts tracked when transactions created
- Balance updates when transactions approved/rejected
- Automatic pending amount adjustments
- Real-time balance calculations with rebate processing

✅ **Dashboard Integration**
- Balance card added to main dashboard
- Balance navigation item in sidebar
- Admin balance management interface
- User-specific balance views for non-admin users

✅ **Database Schema**
- `userBalances` table with comprehensive tracking
- Current balance, pending deposits/withdrawals
- Total deposited/withdrawn amounts
- Automatic balance creation on first transaction

## Project Architecture

### Frontend Structure
```
client/src/
├── components/
│   ├── balance/              # Balance management components
│   │   ├── balance-card.tsx           # Main balance display
│   │   ├── balance-adjustment-modal.tsx  # Admin adjustment tool
│   │   └── balance-history-modal.tsx     # Transaction history
│   ├── transactions/         # Transaction components
│   ├── banking/             # Banking and payment methods
│   ├── rebates/             # Rebate management
│   └── ui/                  # Reusable UI components
├── hooks/
│   ├── use-balance.tsx      # Balance management hooks
│   └── use-auth.tsx         # Authentication hooks
├── pages/
│   ├── balance-overview-page.tsx  # Admin balance management
│   ├── dashboard-page.tsx         # Main dashboard with balance
│   └── [role]-dashboard.tsx       # Role-specific dashboards
└── lib/                     # Utilities and configurations
```

### Backend Structure
```
server/
├── routes.ts               # API endpoints including balance routes
├── storage.ts             # Database operations with balance methods
├── auth.ts               # Authentication and user management
├── casino-api.ts         # 747 Casino integration
└── db.ts                 # Database connection
```

### Database Schema
- **users**: User hierarchy with approval system
- **userBalances**: Real-time balance tracking with pending amounts
- **transactions**: Deposit/withdrawal with status tracking
- **rebates**: Hierarchical rebate configuration
- **rebateTransactions**: Rebate processing records
- **bankAccounts**: User and admin payment methods
- **notifications**: Real-time user notifications

## User Preferences
- **Design Style**: Modern, responsive interface with Philippine peso formatting
- **Currency**: All amounts displayed in PHP with 0 decimal places
- **Authentication**: Hierarchical registration requiring upline approval
- **Balance Visibility**: Toggle-able balance display for privacy
- **Admin Controls**: Comprehensive balance adjustment tools with audit trail

## Technical Decisions

### Balance Management Architecture
- **Real-time Updates**: Balance changes immediately when transactions are processed
- **Pending Tracking**: Separate tracking for pending deposits and withdrawals
- **Admin Controls**: Manual balance adjustments with reason tracking and notifications
- **History Tracking**: Complete transaction-based balance history
- **Auto-creation**: Balance records created automatically on first transaction

### Transaction Processing Flow
1. **Creation**: Transaction creates pending amount in balance
2. **Approval**: Moves from pending to actual balance, processes rebates
3. **Rejection**: Removes from pending amounts, notifies user
4. **Casino Integration**: Real-time transfers to/from casino platform

### Security Measures
- **Role-based Access**: Balance adjustments restricted to admin roles
- **Audit Trail**: All balance changes logged with admin ID and reason
- **Validation**: Amount validation and insufficient balance checks
- **Notifications**: Real-time notifications for all balance changes

## Implementation Status
- **Core Features**: ~95% complete
- **Authentication System**: ✅ Fully operational with comprehensive security
- **Balance Management**: ✅ Fully implemented
- **Transaction Processing**: ✅ Complete with balance integration
- **User Management**: ✅ Complete with hierarchical approval
- **Casino Integration**: ✅ Operational with error handling
- **Rebate System**: ✅ Automated hierarchical processing
- **Admin Tools**: ✅ Comprehensive management interface

## Next Development Priorities
1. Advanced reporting and analytics
2. Mobile app development
3. Enhanced fraud detection
4. Automated compliance reporting
5. Multi-factor authentication
6. Backup and recovery systems

## Deployment Notes
- **Environment**: Node.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Frontend**: React with Vite, Tailwind CSS, Shadcn UI
- **Authentication**: Express sessions with role-based access
- **File Uploads**: Multer for receipt handling
- **Real-time**: WebSocket support for notifications