# Database and Data Model — BusinessOS: Small Business Operations (B01)

**Verification Status:** `IMPLEMENTED AND VERIFIED`

## 1. Database Technology
- Infrastructure images: postgres:16-alpine, redis:7-alpine

## 2. Detected Entities / Tables
- `User`
- `Party`
- `Item`
- `StockMovement`
- `SalesOrder`
- `SalesOrderLine`
- `PurchaseOrder`
- `PurchaseOrderLine`
- `Expense`
- `AuditLog`
- `InventoryItem`
- `Partner`
- `Order`
- `StaffMember`

## 3. Entity Relationship Diagram
```mermaid
erDiagram
    User {
        int id PK
    }
    Party {
        int id PK
    }
    Item {
        int id PK
    }
    StockMovement {
        int id PK
    }
    SalesOrder {
        int id PK
    }
    SalesOrderLine {
        int id PK
    }
    PurchaseOrder {
        int id PK
    }
    PurchaseOrderLine {
        int id PK
    }
    Expense {
        int id PK
    }
    AuditLog {
        int id PK
    }
```

## 4. Migrations & Seed Data
- Schema creation and seed data are executed during service startup or via project migration commands documented in `DEVELOPMENT_AND_SETUP.md`.
