# TMPay Component Reference

This document provides a comprehensive reference for the frontend components used in the TMPay Transaction Manager system.

## Component Architecture

TMPay is built using a component-based architecture with React and TypeScript. Components are organized into the following categories:

1. **Page Components**: Top-level components that represent complete pages
2. **Feature Components**: Components that implement specific features
3. **UI Components**: Reusable UI elements based on Shadcn UI
4. **Layout Components**: Components for layout and structure
5. **Form Components**: Components for data input and forms

## Page Components

Page components are top-level containers that render entire pages in the application.

### Dashboard Page

`client/src/pages/dashboard-page.tsx`

The main dashboard that displays relevant information based on user role.

**Props**:
- None

**Key Features**:
- Role-based dashboard views
- Transaction summary statistics
- Quick action buttons
- Recent activity list

**Usage Example**:
```tsx
<Route path="/" component={DashboardPage} />
```

### Transactions Page

`client/src/pages/transactions-page.tsx`

Displays a list of transactions with filtering and sorting options.

**Props**:
- None

**Key Features**:
- Transaction list with pagination
- Advanced filtering options
- Sort by date, amount, status
- Quick transaction creation

**Usage Example**:
```tsx
<Route path="/transactions" component={TransactionsPage} />
```

### Users Page

`client/src/pages/users-page.tsx`

Displays a list of users with management options.

**Props**:
- None

**Key Features**:
- User list with pagination
- Create, edit, delete users
- Role filtering
- Search functionality

**Usage Example**:
```tsx
<Route path="/users" component={UsersPage} />
```

### Auth Page

`client/src/pages/auth-page.tsx`

Handles user authentication with login and registration forms.

**Props**:
- None

**Key Features**:
- Login form
- Registration form
- Password reset
- Form validation

**Usage Example**:
```tsx
<Route path="/auth" component={AuthPage} />
```

## Feature Components

Feature components implement specific application features and functionality.

### Transaction Form

`client/src/components/transactions/transaction-form.tsx`

Form for creating new transactions (deposits and withdrawals).

**Props**:
- `type`: "deposit" | "withdrawal"
- `onSuccess`: (transaction: Transaction) => void
- `defaultValues?`: Partial<InsertTransaction>

**Key Features**:
- Dynamic form fields based on transaction type
- Amount validation
- Payment method selection
- Bank account selection

**Usage Example**:
```tsx
<TransactionForm 
  type="deposit" 
  onSuccess={(transaction) => {
    toast({ title: "Deposit created", description: `Deposit #${transaction.id} created successfully` });
  }} 
/>
```

### Transaction Approval

`client/src/components/transactions/transaction-approval.tsx`

Component for approving or rejecting transactions.

**Props**:
- `transaction`: Transaction
- `onApprove`: (transaction: Transaction) => void
- `onReject`: (transaction: Transaction, reason: string) => void

**Key Features**:
- Transaction details display
- Approve/reject actions
- Rejection reason input
- Receipt viewer integration

**Usage Example**:
```tsx
<TransactionApproval
  transaction={transaction}
  onApprove={handleApprove}
  onReject={handleReject}
/>
```

### User Form

`client/src/components/users/user-form.tsx`

Form for creating and editing users.

**Props**:
- `onSuccess`: (user: User) => void
- `defaultValues?`: Partial<InsertUser>
- `editing?`: boolean

**Key Features**:
- Role-based field control
- Upline user selection
- Rebate percentage setting
- Casino username validation

**Usage Example**:
```tsx
<UserForm
  defaultValues={selectedUser}
  editing={true}
  onSuccess={handleUserUpdated}
/>
```

### Bank Account Form

`client/src/components/banking/bank-account-form.tsx`

Form for creating and managing bank accounts.

**Props**:
- `onSuccess`: (bankAccount: BankAccount) => void
- `defaultValues?`: Partial<InsertBankAccount>
- `userId?`: number

**Key Features**:
- Account type selection
- Bank/eWallet selection
- Account details input
- Default account setting

**Usage Example**:
```tsx
<BankAccountForm
  userId={currentUser.id}
  onSuccess={handleAccountCreated}
/>
```

### Receipt Uploader

`client/src/components/transactions/receipt-uploader.tsx`

Component for uploading transaction receipts.

**Props**:
- `transactionId`: number
- `onSuccess`: (receiptUrl: string) => void
- `onError`: (error: Error) => void

**Key Features**:
- File selection
- Image preview
- Upload progress
- Error handling

**Usage Example**:
```tsx
<ReceiptUploader
  transactionId={transaction.id}
  onSuccess={handleReceiptUploaded}
  onError={handleUploadError}
/>
```

### Receipt Viewer

`client/src/components/transactions/receipt-viewer.tsx`

Component for viewing transaction receipts.

**Props**:
- `receiptUrl`: string
- `altText?`: string
- `downloadable?`: boolean

**Key Features**:
- Image display
- Zoom functionality
- Download option
- Fallback for missing receipts

**Usage Example**:
```tsx
<ReceiptViewer
  receiptUrl={transaction.receiptImageUrl}
  altText={`Receipt for transaction #${transaction.id}`}
  downloadable={true}
/>
```

### Payment Method Selector

`client/src/components/banking/payment-method-selector.tsx`

Component for selecting payment methods.

**Props**:
- `value`: string
- `onChange`: (value: string) => void
- `disabled?`: boolean

**Key Features**:
- Displays available payment methods
- Filters by enabled methods
- Groups methods by type
- Visual indicators for each method

**Usage Example**:
```tsx
<PaymentMethodSelector
  value={selectedMethod}
  onChange={setSelectedMethod}
/>
```

### Payment Method Admin

`client/src/components/banking/payment-method-admin.tsx`

Component for administrators to manage enabled payment methods.

**Props**:
- `onSave`: (methods: string[]) => void

**Key Features**:
- Multi-select interface
- Method grouping by type
- Save and reset functionality
- Real-time updates

**Usage Example**:
```tsx
<PaymentMethodAdmin
  onSave={handleSaveEnabledMethods}
/>
```

## UI Components

These are reusable UI components based on Shadcn UI that provide consistent styling and functionality.

### Card Components

`client/src/components/ui/card.tsx`

Card components for displaying information.

**Variants**:
- `Card`: Main container
- `CardHeader`: Card header section
- `CardTitle`: Card title
- `CardDescription`: Card description
- `CardContent`: Card content section
- `CardFooter`: Card footer section

**Usage Example**:
```tsx
<Card>
  <CardHeader>
    <CardTitle>Transaction Details</CardTitle>
    <CardDescription>View and manage transaction information</CardDescription>
  </CardHeader>
  <CardContent>
    {/* Transaction content */}
  </CardContent>
  <CardFooter>
    <Button>Approve</Button>
    <Button variant="outline">Reject</Button>
  </CardFooter>
</Card>
```

### Form Components

`client/src/components/ui/form.tsx`

Form components for data input.

**Variants**:
- `Form`: Main form container
- `FormField`: Field container
- `FormItem`: Form item wrapper
- `FormLabel`: Field label
- `FormControl`: Control wrapper
- `FormDescription`: Help text
- `FormMessage`: Validation message

**Usage Example**:
```tsx
<Form {...form}>
  <form onSubmit={form.handleSubmit(onSubmit)}>
    <FormField
      control={form.control}
      name="amount"
      render={({ field }) => (
        <FormItem>
          <FormLabel>Amount</FormLabel>
          <FormControl>
            <Input {...field} type="number" min="0" />
          </FormControl>
          <FormDescription>Enter the amount in PHP</FormDescription>
          <FormMessage />
        </FormItem>
      )}
    />
    <Button type="submit">Submit</Button>
  </form>
</Form>
```

### Dialog Components

`client/src/components/ui/dialog.tsx`

Dialog components for modal interfaces.

**Variants**:
- `Dialog`: Dialog container
- `DialogTrigger`: Trigger element
- `DialogContent`: Content container
- `DialogHeader`: Header section
- `DialogTitle`: Dialog title
- `DialogDescription`: Dialog description
- `DialogFooter`: Footer section
- `DialogClose`: Close button

**Usage Example**:
```tsx
<Dialog>
  <DialogTrigger asChild>
    <Button>Open Dialog</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Confirm Action</DialogTitle>
      <DialogDescription>Are you sure you want to proceed?</DialogDescription>
    </DialogHeader>
    <div>Dialog content here</div>
    <DialogFooter>
      <Button variant="outline" onClick={onCancel}>Cancel</Button>
      <Button onClick={onConfirm}>Confirm</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

### Table Components

`client/src/components/ui/table.tsx`

Table components for displaying data in tabular format.

**Variants**:
- `Table`: Table container
- `TableHeader`: Table header
- `TableBody`: Table body
- `TableFooter`: Table footer
- `TableRow`: Table row
- `TableHead`: Table header cell
- `TableCell`: Table cell
- `TableCaption`: Table caption

**Usage Example**:
```tsx
<Table>
  <TableCaption>List of recent transactions</TableCaption>
  <TableHeader>
    <TableRow>
      <TableHead>ID</TableHead>
      <TableHead>Date</TableHead>
      <TableHead>Type</TableHead>
      <TableHead>Amount</TableHead>
      <TableHead>Status</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {transactions.map((transaction) => (
      <TableRow key={transaction.id}>
        <TableCell>{transaction.id}</TableCell>
        <TableCell>{format(new Date(transaction.createdAt), 'PPP')}</TableCell>
        <TableCell>{transaction.type}</TableCell>
        <TableCell>{formatCurrency(transaction.amount)}</TableCell>
        <TableCell>{transaction.status}</TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
```

## Layout Components

Layout components structure the application UI.

### Sidebar Navigation

`client/src/components/layout/sidebar-navigation.tsx`

Provides navigation links in a sidebar layout.

**Props**:
- `collapsed?`: boolean
- `onToggle?`: () => void

**Key Features**:
- Role-based navigation items
- Collapsible interface
- Active link highlighting
- Icon and text display

**Usage Example**:
```tsx
<SidebarNavigation
  collapsed={sidebarCollapsed}
  onToggle={toggleSidebar}
/>
```

### Page Header

`client/src/components/layout/page-header.tsx`

Header component for page titles and actions.

**Props**:
- `title`: string
- `description?`: string
- `actions?`: React.ReactNode

**Usage Example**:
```tsx
<PageHeader
  title="Transactions"
  description="View and manage all transactions"
  actions={
    <Button onClick={handleCreateTransaction}>
      New Transaction
    </Button>
  }
/>
```

### User Menu

`client/src/components/layout/user-menu.tsx`

User profile menu component.

**Props**:
- None (uses authentication context)

**Key Features**:
- User profile display
- Dropdown menu
- Profile settings link
- Logout function

**Usage Example**:
```tsx
<UserMenu />
```

## Form Components

Form components specific to data input.

### Date Range Picker

`client/src/components/forms/date-range-picker.tsx`

Component for selecting a date range.

**Props**:
- `onChange`: (range: { from: Date; to: Date }) => void
- `value`: { from: Date; to: Date }
- `disabled?`: boolean

**Usage Example**:
```tsx
<DateRangePicker
  value={dateRange}
  onChange={setDateRange}
/>
```

### Status Selector

`client/src/components/forms/status-selector.tsx`

Component for selecting transaction status.

**Props**:
- `value`: string
- `onChange`: (value: string) => void
- `statuses?`: string[]
- `disabled?`: boolean

**Usage Example**:
```tsx
<StatusSelector
  value={status}
  onChange={setStatus}
  statuses={['pending', 'completed', 'rejected']}
/>
```

### Amount Input

`client/src/components/forms/amount-input.tsx`

Specialized input for currency amounts.

**Props**:
- `value`: number
- `onChange`: (value: number) => void
- `min?`: number
- `max?`: number
- `disabled?`: boolean
- `placeholder?`: string

**Usage Example**:
```tsx
<AmountInput
  value={amount}
  onChange={setAmount}
  min={100}
  max={50000}
  placeholder="Enter amount"
/>
```

## Hooks and Utilities

TMPay includes custom hooks and utilities to simplify common tasks.

### useAuth

`client/src/hooks/use-auth.tsx`

Hook for authentication state and functions.

**Returns**:
- `user`: Current user or null
- `isLoading`: Loading state
- `error`: Error state
- `loginMutation`: Login function
- `logoutMutation`: Logout function
- `registerMutation`: Register function

**Usage Example**:
```tsx
const { user, loginMutation } = useAuth();

// Login function
const handleLogin = (data) => {
  loginMutation.mutate(data, {
    onSuccess: () => {
      // Handle successful login
    }
  });
};
```

### useTransactions

`client/src/hooks/use-transactions.tsx`

Hook for transaction data and operations.

**Parameters**:
- `queryOptions?`: Query options

**Returns**:
- `transactions`: Transaction data
- `isLoading`: Loading state
- `error`: Error state
- `createTransaction`: Create function
- `updateTransaction`: Update function

**Usage Example**:
```tsx
const { 
  transactions, 
  isLoading, 
  createTransaction 
} = useTransactions({
  status: 'pending'
});

// Create transaction
const handleCreateDeposit = (data) => {
  createTransaction.mutate({
    ...data,
    type: 'deposit'
  });
};
```

### useBankAccounts

`client/src/hooks/use-bank-accounts.tsx`

Hook for bank account data and operations.

**Parameters**:
- `userId?`: User ID

**Returns**:
- `bankAccounts`: Bank account data
- `isLoading`: Loading state
- `error`: Error state
- `createBankAccount`: Create function
- `updateBankAccount`: Update function
- `deleteBankAccount`: Delete function

**Usage Example**:
```tsx
const { 
  bankAccounts, 
  createBankAccount 
} = useBankAccounts(user.id);

// Create bank account
const handleCreateAccount = (data) => {
  createBankAccount.mutate(data);
};
```

## Utility Functions

`client/src/lib/utils.ts`

Various utility functions used throughout the application.

**Key Functions**:
- `formatCurrency`: Formats numbers as currency
- `formatDate`: Formats dates in various formats
- `classNames`: Combines CSS class names
- `validateAmount`: Validates transaction amounts
- `calculateRebate`: Calculates rebate amounts

**Usage Example**:
```tsx
// Format currency
const formattedAmount = formatCurrency(1000); // "₱1,000.00"

// Format date
const formattedDate = formatDate(new Date(), 'PPP'); // "May 13, 2025"

// Combine class names
const className = classNames(
  "base-class",
  isActive && "active-class",
  isPending && "pending-class"
);
```

## Customizing Components

TMPay components can be customized through:

1. **Theme Variables**: Modify `client/src/index.css` for colors and styles
2. **Component Props**: Pass custom props to component instances
3. **Context Providers**: Wrap components with context providers for global state
4. **Higher-Order Components**: Create HOCs for extended functionality

## Component Best Practices

When using or extending TMPay components:

1. **Type Safety**: Ensure proper TypeScript types for all components
2. **State Management**: Use React Query for server state and React hooks for local state
3. **Error Handling**: Implement consistent error handling throughout
4. **Accessibility**: Maintain accessibility standards (ARIA attributes, keyboard navigation)
5. **Responsiveness**: Ensure components work on all device sizes
6. **Performance**: Optimize rendering performance with memoization where appropriate

## Extending the Component Library

To add new components to TMPay:

1. Create a new component file in the appropriate directory
2. Follow the existing component patterns
3. Export the component from the relevant index file
4. Add documentation for the new component
5. Create tests if applicable