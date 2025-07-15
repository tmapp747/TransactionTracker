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

### July 15, 2025 - Sophisticated Glassmorphism & Premium Dark Theme
**Latest Update: Comprehensive Neon Effects with Universal Dark Theme Enforcement**

✅ **Complete Neon Border Implementation**
- Applied light thin neon borders to all forms, cards, containers throughout the project
- Enhanced electric blue (#00d4ff) accent borders with multiple glow intensity levels
- Updated all UI components (buttons, inputs, modals, dialogs) with consistent neon styling
- Fixed sample credentials modal white background issues with proper dark glass effect

✅ **Universal Text Color Enforcement**
- Eliminated all black text throughout the application with comprehensive CSS overrides
- Ensured all buttons maintain white/light text visibility during hover states
- Applied proper foreground colors to all headings, paragraphs, and interactive elements
- Enhanced text readability with consistent light color palette

✅ **Advanced Button Styling System**
- Updated button component variants with proper neon border effects
- Implemented hover states that maintain text visibility while enhancing glow effects
- Applied glassmorphism backgrounds that prevent any light/white backgrounds
- Created comprehensive button styling that works across all UI components

**Previous Update: Professional Glassmorphism with Neon Accents & Minimalist Design**

✅ **Sophisticated Glassmorphism Implementation**
- Applied premium glass morphism with deep gradient black backgrounds
- Enhanced backdrop blur effects (24px) with subtle transparency layers
- Implemented sophisticated glass borders with refined contrast ratios
- Added glass highlight effects with inset lighting simulation
- Created floating glass panels with professional elevation shadows

✅ **Premium Neon Accent System**
- Electric neon blue (#00d4ff) primary color with sophisticated glow effects
- Subtle neon purple highlights for secondary elements and gradients
- Professional button animations with shimmer effects and gradient transitions
- Enhanced focus states with electric ring glows and smooth transforms
- Refined neon text effects with pulsing animations and crisp typography

✅ **Minimalist Dark Foundation**
- Deep gradient black background with radial purple/blue accent gradients
- Clean, crisp white text with optimal contrast ratios for accessibility
- Elevated glass surfaces using refined charcoal and slate color palette
- Professional spacing and typography with enhanced letter spacing
- Minimalist scrollbar styling with neon accent hover states

✅ **High-Tech Interactive Elements**
- Premium button hover effects with scale transforms and glow enhancement
- Glass card hover states with elevation changes and border lighting
- Tab states with glass morphism and electric blue active indicators
- Enhanced input fields with glass backgrounds and neon focus rings
- Smooth cubic-bezier transitions for professional motion design

**Previous Update: PWA Implementation & Enhanced Mobile Experience**

✅ **Progressive Web App (PWA) Features**
- Created comprehensive web app manifest with proper icons and metadata
- Implemented service worker for offline functionality and caching
- Added install prompt component with iOS and Android support
- Configured background sync and push notification capabilities
- Enhanced favicon and metadata for better app representation

**Previous Update: Optimized Auth Page & Darker Color Scheme**

✅ **Logo Size Optimization**
- Made auth page logo smaller (60x180) to reduce visual gap with form
- Updated player dashboard logo to 40x120 for compact header
- Reduced sidebar logo to 32x96 for better sidebar proportion
- Standardized header logo across all dashboards to 40x120
- Applied darker gradient colors for more premium appearance

✅ **Enhanced Dark Color Scheme**
- Updated all gradient backgrounds to use darker shades (slate-800, purple-900, slate-900)
- Applied darker body background gradient for consistency
- Maintained proper contrast while achieving deeper, more sophisticated look
**Major Enhancement: 3D Animated Preloader with Three.js & Final Dark Theme Polish**

✅ **Advanced 3D Preloader**
- Created sophisticated preloader with 747Live logo and Three.js casino elements
- Animated dice, poker chips, and playing cards floating in 3D space
- Dynamic lighting with point lights and directional lighting
- 7-second loading experience with progress bar and contextual messages
- Logo glow animations with neon effects and rotation
- Session-based display (shows only on first visit)

✅ **Complete Dark Theme Implementation**
- Updated all remaining white background components to dark theme
- Fixed Rebates Summary tables with proper dark colors
- Updated Recent Transactions table with white/yellow text on dark backgrounds
- Enhanced pagination text colors to match theme
- Applied glass morphism effects consistently across all cards

✅ **Enhanced CSS Animations**
- Added custom keyframe animations for logo glow effects
- Implemented neon text pulsing animations
- Created smooth fade-in transitions for preloader elements
- Enhanced Three.js camera orbital movements

✅ **Project Cleanup**
- Removed all duplicate and backup files from the project
- Verified no conflicting CSS or component files exist
- Maintained clean project structure with no redundant assets

✅ **Complete Dark Theme Implementation**
- Updated all pages to use consistent dark theme with glass morphism
- Fixed auth page background and card styling with gradient
- Converted all light backgrounds (bg-white, bg-gray-50, bg-slate-50) to dark variants
- Updated all text colors from light theme to dark theme appropriate colors
- Applied glass-card effects with proper borders and transparency
- Enhanced status badges and alerts with dark theme colors

### July 15, 2025 - Critical Bug Fixes & Reliability Improvements
**Major Update: Enhanced Error Handling & Data Validation**

✅ **Authentication System Fixes**
- Added proper error handling in Passport.js authentication strategy
- Fixed user deserialization error handling with null checks
- Improved session management with better error recovery

✅ **Transaction Amount Type Safety**
- Fixed inconsistent number/string handling in transaction calculations
- Added NaN validation for all numeric operations
- Implemented safeParseNumber utility for robust type conversion
- Enhanced rebate calculation reliability

✅ **Enhanced API Error Handling**
- Replaced generic error catches with specific error type detection
- Added detailed error messages for database constraint violations
- Implemented proper HTTP status codes for different error scenarios
- Enhanced casino API error handling with connection-specific messages

✅ **Database Operation Improvements**
- Added validation for balance operations with insufficient funds checks
- Enhanced hasEnoughBalance method with proper error handling
- Improved numeric validation in storage operations
- Added database connection and timeout error handling

✅ **Frontend Error Boundary**
- Implemented React ErrorBoundary component for graceful error recovery
- Added development vs production error display modes
- Enhanced query retry logic for network and authentication errors
- Improved user experience during error states

✅ **Validation Utilities**
- Created shared validation-utils.ts for consistent data validation
- Added currency formatting and number parsing utilities
- Implemented email and phone number validation
- Enhanced input sanitization for security

### June 18, 2025 - Advanced Balance Management & Analytics
**Major Enhancement: Complete Balance Ecosystem with Analytics & Transfers**

✅ **Real-time Admin Notifications**
- 5-second polling for admin dashboards
- Instant alerts for new player transactions
- Sound notifications with toast messages
- Automatic transaction count tracking

✅ **Enhanced File Upload System**
- Fixed transaction receipt upload functionality
- FormData handling in transaction API
- Proper file storage with receipt URL tracking
- Support for both manual and enhanced transaction forms

✅ **Advanced Balance Analytics**
- `BalanceAnalytics` component with comprehensive insights
- Weekly activity trends with deposit/withdrawal tracking
- Transaction status breakdown with approval rates
- Risk assessment with withdrawal ratio analysis
- Monthly summaries and net flow calculations

✅ **Balance Transfer System**
- `BalanceTransferModal` for peer-to-peer transfers
- `/api/balance/transfer` - Secure balance transfers between users
- `/api/users/transfer-eligible` - Get approved transfer recipients
- Real-time notifications for both sender and recipient
- Complete audit trail with transaction records

✅ **Enhanced Balance Overview Page**
- Four-tab interface: Overview, Analytics, Transfer, Users
- Quick action buttons for transfers and history
- Comprehensive balance analytics dashboard
- User management with search and filtering

✅ **Database Schema Updates**
- Balance transfer API routes implemented
- Transaction records for internal transfers
- Notification system for transfer confirmations
- User eligibility filtering for transfers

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

✅ **Transaction Integration**
- Pending amounts tracked when transactions created
- Balance updates when transactions approved/rejected
- Automatic pending amount adjustments
- Real-time balance calculations with rebate processing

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