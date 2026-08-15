# Phase 2: Architecture — System Design & Implementation Plan

Design the overall system architecture with visual diagrams and detailed component interactions.

## Objectives
1. Create detailed architecture document (text + interactive HTML diagram)
2. Define all new/modified components and their relationships
3. Specify database schema changes
4. Document API contracts
5. Create ordered implementation plan with dependencies

## Output Files
- `architecture.md` — Text-based architecture document
- `architecture.html` — Interactive visual diagram
- `implementation-plan.md` — Task ordering with dependencies

## Architecture Document Template

```markdown
# Architecture — PROJ-1234

## Overview
[High-level description of the system changes]

## Components

### Frontend Components
- **PaymentForm**: Modal form for entering payment details
  - Props: onSubmit, defaultValues
  - State: formData, isLoading, errors
  
### Backend Services
- **PaymentService**: Handles payment processing
  - createPaymentMethod(userId, details)
  - deletePaymentMethod(paymentMethodId)

### Database Schema
- **PaymentMethod table**
  ```sql
  CREATE TABLE payment_methods (
    id UUID PRIMARY KEY,
    user_id UUID FOREIGN KEY,
    provider STRING,
    last_four STRING,
    created_at TIMESTAMP
  )
  ```

## API Contracts

### POST /api/payments/methods
Request:
```json
{
  "provider": "stripe",
  "token": "pm_...",
  "isDefault": true
}
```

Response:
```json
{
  "id": "pm_123",
  "provider": "stripe",
  "lastFour": "4242",
  "isDefault": true
}
```

## Data Flow
[Detailed description of how data flows through the system]

## Dependency Graph
[List of dependencies between components]
```

## Guidelines
- Be specific about API contracts
- Define database changes precisely
- Identify all integration points
- Call out performance considerations
