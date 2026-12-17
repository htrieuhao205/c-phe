# Security Spec
## Data Invariants
- Admin has full access to all collections
- Users can read products and inventory
- Users can create orders and reports, but can't act as admin
- `orders` must have branchId and staffId (staffId matching current user)

## Dirty Dozen Payloads
1. User creating order with mismatched staffId
2. User spoofing role to Admin
3. User modifying inventory without Admin role

## Test Runner
```typescript
```
