# API Request Format Guide

## Backend Request Structure

The backend expects **all POST/PATCH/DELETE requests** to send data as an **array in the request body**, even for single objects.

### Pattern
```typescript
// ❌ Wrong - Backend won't parse this correctly
await apiClient.post('/endpoint', { field: 'value' });

// ✅ Correct - Backend expects array
await apiClient.post('/endpoint', [{ field: 'value' }]);
```

### Backend Access Pattern
The backend accesses the first element: `request.payload[0]`

## Endpoint URL Patterns

Most customer endpoints require the **CustId** in the URL path:

```typescript
// Customer Details
GET /Customer/Details/:CustId
PATCH /Customer/Details/:CustId

// Dashboard
GET /Customer/DashboardDetails/:CustId

// Classes
GET /Customer/Classes/v2/:CustId?Status=COMPLETED

// Assignments
GET /Customer/SearchAssignments/:CustId?page=1&pageSize=10&BatchId=...
POST /Customer/Assignments/:CustId

// Certificates
GET /Customer/Certificates/:CustId

// Cart (v2)
GET /v2/Customer/Carts/:CustId
POST /v2/Customer/Cart/Items/:CustId
DELETE /v2/Customer/Cart/Items/:CustId/:ItemId
POST /v2/Customer/Checkout/:CustId
PATCH /Customer/Carts/:CustId  // Apply coins

// Wallet
GET /Customer/Wallets/:CustId
GET /Customer/WalletTransactions/:CustId?limit=10

// Referrals
GET /Customer/Referrals/:CustId
PATCH /Customer/Referrals/:CustId
GET /Customer/Referrals/:CustId/Referred

// Jobs
GET /Organisation/Jobs/  // All jobs (no CustId)
GET /Customer/Jobs/AppliedJobs/:CustId?page=1&pageSize=10
POST /Customer/Jobs/AppliedJobs/

// Notifications
GET /Customer/Notifications?CustId=...
GET /Customer/Notifications/UnreadCount?CustId=...
POST /Customer/Notifications/MarkRead
POST /Customer/Notifications/MarkAllRead

// Promotions
GET /Customer/Promotions/?Type=course&Active=false

// Profile Picture
GET /Customer/ProfilePicture/:CustId
POST /Customer/ProfilePicture/:CustId

// Class Resources
GET /Organisation/ClassRecordings?BatchId=...&page=1&pageSize=10
GET /Organisation/ClassNotes?BatchId=...&page=1&pageSize=10

// Free Enrollment
POST /Customer/FreeEnrollment/

// Session
GET /session/validate/
```

## Request Types

### GET Requests
- **Query Parameters**: Use `params` in axios config
- **Path Parameters**: Include in URL (especially CustId)
```typescript
// Query params with CustId in path
await apiClient.get(`/Customer/Classes/v2/${custId}`, { 
  params: { Status: 'COMPLETED' } 
});

// Query params only
await apiClient.get('/Customer/Notifications', {
  params: { CustId: custId, page: 1 }
});
```

### POST/PATCH Requests
- **Always wrap data in array**
- **Use PascalCase for field names** (backend convention)
```typescript
// Simple data
await apiClient.post(`/Customer/Doubts/${custId}`, [{
  Title: 'My Question',
  Description: 'Details here',
  Priority: 'HIGH'
}]);

// With files (FormData)
const formData = new FormData();
formData.append('payload', JSON.stringify([{
  Title: 'Assignment Title',
  Content: 'Assignment content'
}]));
formData.append('AssignmentLink', file);
await apiClient.post(`/Customer/Assignments/${custId}`, formData);
```

### DELETE Requests
- **Usually use path parameters**
```typescript
// Path params - CustId and ItemId
await apiClient.delete(`/v2/Customer/Cart/Items/${custId}/${itemId}`);
```

## Services Updated with CustId

All services now automatically get CustId from the auth store:

```typescript
// Helper function in each service
const getCustId = (): string => {
  const { customer } = useAuthStore.getState();
  const custId = customer?.custId;
  if (!custId) {
    throw new Error('Customer ID not found');
  }
  return custId.toString();
};
```

### ✅ Customer Service
- `getProfile()` - GET /Customer/Details/:CustId
- `updateProfile()` - PATCH /Customer/Details/:CustId
- `getDashboardStats()` - GET /Customer/DashboardDetails/:CustId
- `uploadProfilePicture()` - POST /Customer/ProfilePicture/:CustId
- `getProfilePicture()` - GET /Customer/ProfilePicture/:CustId

### ✅ Classes Service
- `getClasses()` - GET /Customer/Classes/v2/:CustId
- `getRecordings()` - GET /Organisation/ClassRecordings?BatchId=...
- `getNotes()` - GET /Organisation/ClassNotes?BatchId=...

### ✅ Assignments Service
- `getAssignments()` - GET /Customer/SearchAssignments/:CustId
- `submitAssignment()` - POST /Customer/Assignments/:CustId

### ✅ Certificates Service
- `getCertificates()` - GET /Customer/Certificates/:CustId

### ✅ Cart Service
- `getCart()` - GET /v2/Customer/Carts/:CustId
- `addToCart()` - POST /v2/Customer/Cart/Items/:CustId
- `removeFromCart()` - DELETE /v2/Customer/Cart/Items/:CustId/:ItemId
- `checkout()` - POST /v2/Customer/Checkout/:CustId
- `applyCoins()` - PATCH /Customer/Carts/:CustId

### ✅ Wallet Service
- `getWallet()` - GET /Customer/Wallets/:CustId
- `getTransactions()` - GET /Customer/WalletTransactions/:CustId
- `getReferralStats()` - GET /Customer/Referrals/:CustId
- `updateReferral()` - PATCH /Customer/Referrals/:CustId
- `getReferredList()` - GET /Customer/Referrals/:CustId/Referred

### ✅ Jobs Service
- `getJobs()` - GET /Organisation/Jobs/
- `applyForJob()` - POST /Customer/Jobs/AppliedJobs/
- `getAppliedJobs()` - GET /Customer/Jobs/AppliedJobs/:CustId

### ✅ Notifications Service
- `getNotifications()` - GET /Customer/Notifications?CustId=...
- `getUnreadCount()` - GET /Customer/Notifications/UnreadCount?CustId=...
- `markAsRead()` - POST /Customer/Notifications/MarkRead
- `markAllAsRead()` - POST /Customer/Notifications/MarkAllRead

### ✅ Doubts Service
- `getDoubts()` - GET /Customer/Doubts/:CustId
- `createDoubt()` - POST /Customer/Doubts/:CustId

### ✅ Promotions Service (NEW)
- `getPromotions()` - GET /Customer/Promotions/?Type=...&Active=...

### ✅ Enrollments Service (NEW)
- `freeEnrollment()` - POST /Customer/FreeEnrollment/

## Field Name Convention

Backend uses **PascalCase** for field names. Always convert from camelCase:

```typescript
// Frontend (camelCase)
{
  custId: 123,
  firstName: 'John',
  lastName: 'Doe',
  emailAddress: 'john@example.com'
}

// Backend Payload (PascalCase)
[{
  CustId: 123,
  FirstName: 'John',
  LastName: 'Doe',
  EmailAddress: 'john@example.com'
}]
```

## FormData Pattern

For file uploads with data:

```typescript
const formData = new FormData();

// Add data as JSON array
formData.append('payload', JSON.stringify([{
  Field1: 'value1',
  Field2: 'value2'
}]));

// Add files with backend-expected field names
formData.append('ProfilePicture', file1);
formData.append('AssignmentLink', file2);
formData.append('Attachments', file3);

await apiClient.post(`/endpoint/${custId}`, formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
```

## Common File Field Names

Based on backend endpoints:
- `ProfilePicture` - Customer profile pictures
- `AssignmentLink` - Assignment submissions
- `Attachments` - Doubt/message attachments
- `ResumeFile` - Job application resumes

## Testing Checklist

When testing endpoints:
1. ✅ Check CustId is included in URL path where required
2. ✅ Check payload is wrapped in array for POST/PATCH
3. ✅ Verify field names are PascalCase
4. ✅ For FormData, include 'payload' JSON + files
5. ✅ Confirm correct file field names
6. ✅ Check backend logs for `request.payload[0]` structure

## Error Messages to Watch For

If you see these errors, check payload format:
- "No payload received" → Missing array wrapper
- "Cannot read property of undefined" → Wrong field name case
- "Validation failed" → Missing required fields or wrong format
- "Customer ID not found" → Auth store not initialized or user not logged in
