# Inventory Management System (MVP scaffold)

Role-based inventory with an AI assistant that proposes changes for the user to confirm.

Status: stubs only. MVP is assumed (CEO, Admin, Manager, Staff), pending your decisions.

## Run (Node 20.6+)
    npm install
    cp .env.example .env
    npm run dev:api
    npm run dev:web

## Scaffold shortcuts
- API uses Node `http`; the plan's NestJS, Prisma and PostgreSQL are still to be added.
- UI is static HTML; React is still to be added.
- Login is not built, so protected routes return 401.

## Open decisions
- Scope, roles and approval limits
- Batch, expiry, serial or barcode tracking
- Costing rules for receipts
- Approval to send data to a cloud AI service
