# Project Delivery Plan

## Original idea

Create me an inventory management system along with multiple role based access and AI enabled to ease the CRUD operation. Remember different employee level should have different level of access. Ex: Ceo can view edit anything, and accordingly. ask me before start building and give me more idea of execution

---

# AI-Enabled Inventory Management System: Delivery Plan

**Status: planning only. I won't write any code until you've reviewed this and answered the [questions at the end](#before-i-build-your-decisions).**

## How this will work

A web app where every employee sees and does only what their role allows. They can use normal screens or type a request to an AI assistant:

> **Staff:** "We received 40 boxes of A4 paper at the Pune warehouse"
> **AI:** Shows a preview: *Stock In · A4 Paper · +40 boxes · Pune*, with **Confirm / Edit / Cancel**
> **Staff:** Confirms. Stock updates and the action is logged.

Three rules shape the design:

1. **The AI proposes, a human confirms.** It never changes data on its own.
2. **The AI has the same permissions as the person using it.** A staff member can't get cost prices by asking cleverly.
3. **Every stock change is recorded** with who, what, when and why.

**Build order:** foundation and roles → inventory core → approvals and purchasing → AI → reports and release. You get something to review at the end of each stage.

---

## 1. Vision, Goals, Scope

**Vision:** one trusted record of stock, quick to update, with access that matches each person's responsibility.

**Goals**
- Current stock visible per item and location
- Common tasks (receive, issue, transfer) completed in under 30 seconds
- No unauthorized access to data or actions
- Full traceability of changes
- Fewer stock-outs through low-stock alerts and reorder suggestions

**In scope (version 1)**
- Products, categories, suppliers, locations
- Stock in, stock out, transfers, adjustments, stock counts
- Purchase orders and receiving
- Role-based access and approval workflows
- AI assistant, document scanning, smart import, reorder suggestions
- Dashboards, reports, alerts, audit log

**Out of scope (version 1)**
- Accounting, payroll, invoicing to customers
- Sales orders and point of sale
- Native mobile apps (the web app will be mobile-friendly)
- Manufacturing and bills of materials
- Offline mode
- Batch, expiry and serial number tracking (see question 3)

**Assumptions (please correct any)**
- One company, multiple warehouses or stores
- Up to 200 users, 50,000 products, 10,000 stock movements a day
- English interface, one currency
- Cloud hosted, using a commercial LLM API

---

## 2. Requirements

### 2.1 Roles

| Role | Who | Data scope |
|---|---|---|
| **CEO / Owner** | Top management | Everything, all locations |
| **System Admin** | IT | Users and settings, no business transactions |
| **Inventory Head** | Department head | All locations |
| **Warehouse Manager** | Site manager | Assigned locations |
| **Purchase Officer** | Procurement | Suppliers and purchase orders |
| **Staff** | Floor employee | Assigned locations |
| **Auditor / Finance** | Reviewer | Read-only, all locations |

### 2.2 Permission matrix

✅ allowed · 🔶 limited or needs approval · ❌ not allowed

| Action | CEO | Admin | Inv. Head | WH Mgr | Purchase | Staff | Auditor |
|---|---|---|---|---|---|---|---|
| View stock | ✅ | ❌ | ✅ | 🔶 own site | ✅ | 🔶 own site | ✅ |
| View cost and value | ✅ | ❌ | ✅ | 🔶 own site | ✅ | ❌ | ✅ |
| Create/edit products | ✅ | ❌ | ✅ | 🔶 approval | ❌ | ❌ | ❌ |
| Delete (archive) products | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Stock in / out | ✅ | ❌ | ✅ | ✅ | ❌ | ✅ | ❌ |
| Transfer stock | ✅ | ❌ | ✅ | ✅ | ❌ | 🔶 request | ❌ |
| Adjust stock | ✅ | ❌ | ✅ | 🔶 up to limit | ❌ | 🔶 request | ❌ |
| Create purchase order | ✅ | ❌ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Approve purchase order | ✅ | ❌ | 🔶 up to limit | ❌ | ❌ | ❌ | ❌ |
| Manage suppliers | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ |
| Manage users and roles | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| View audit log | ✅ | ✅ | ✅ | 🔶 own site | ❌ | ❌ | ✅ |

**Two deliberate limits, even for the CEO:**
- The audit log cannot be edited or deleted by anyone through the app.
- Stock quantities are corrected by a new adjustment entry, never by overwriting history.

The Admin also cannot grant the CEO role or change their own role.

### 2.3 Functional requirements

| ID | Requirement |
|---|---|
| FR-1 | Login, logout, password reset, multi-factor authentication (MFA) |
| FR-2 | Role, location scope and field-level permissions, enforced on the server |
| FR-3 | Product, category, supplier and location management with archive/restore |
| FR-4 | Stock movements recorded in an append-only ledger |
| FR-5 | Configurable approval limits |
| FR-6 | Purchase order lifecycle: draft → submitted → approved → partly received → received / cancelled |
| FR-7 | AI natural-language search and create/update/archive with preview |
| FR-8 | AI extraction from supplier invoices and delivery notes (PDF, photo) |
| FR-9 | CSV/Excel import with AI column mapping and duplicate detection |
| FR-10 | Low-stock alerts and reorder suggestions |
| FR-11 | Reports: stock on hand, valuation, movements, slow-moving items; CSV export |
| FR-12 | Barcode/QR scanning with a phone camera |

### 2.4 Non-functional requirements

| Area | Target |
|---|---|
| Performance | API p95 under 500 ms; search under 1 s at 50,000 products |
| AI response | p95 under 8 s for text commands |
| Availability | 99.5% monthly; app fully usable if the AI is down |
| Integrity | No negative stock; no lost updates under concurrent use |
| Recovery | Data loss window ≤ 15 min; restore within 4 h |
| Accessibility | WCAG 2.1 AA |
| Browsers | Current Chrome, Edge, Safari, Firefox; screens 360 px and up |

### 2.5 User stories and acceptance criteria

**US-1: As a CEO, I want to view and edit everything so I have full control.**
- Given I'm logged in as CEO, when I open any module or location, then I can view it and make permitted changes.
- Every change I make appears in the audit log.

**US-2: As staff, I want to record received stock quickly.**
- Given I'm assigned to Pune, when I record +40 units, then Pune stock rises by 40 and a ledger entry is created.
- When I try this for Mumbai, the server rejects it.

**US-3: As staff, I must not see cost data.**
- Cost fields are absent from screens, API responses, exports and AI answers.

**US-4: As a warehouse manager, large adjustments should need approval.**
- Given my limit is exceeded, when I submit, then the status is Pending and stock is unchanged.
- When an authorized person approves, stock updates once. I cannot approve my own request.

**US-5: As any user, I want to make changes by typing a sentence.**
- The AI shows a preview before saving.
- If the item or location is ambiguous, it asks which one.
- If I lack permission, it says so and saves nothing.

**US-6: As a purchase officer, I want to upload a supplier invoice instead of typing it.**
- Extracted lines are shown beside the document, with uncertain fields highlighted.
- Nothing is saved until I confirm.

**US-7: As an inventory head, I want reorder suggestions.**
- Each suggestion shows current stock, average usage, lead time and suggested quantity.
- One click creates a draft purchase order.

---

## 3. Architecture and Tech Stack

```
 Browser (React)
       │ HTTPS
       ▼
 API (NestJS): Auth → Permission check → Business services ──► PostgreSQL
       │                                      ▲                   │
       ├─► AI module ─► LLM API               │              Audit log
       │      └── proposed action ─► user confirms
       ├─► Worker (alerts, imports, OCR)
       └─► File storage (S3-compatible) · Email
```

A **modular monolith**: one backend with clear modules. It's simpler to run than microservices and enough for the assumed scale.

| Layer | Choice | Why |
|---|---|---|
| Frontend | React, TypeScript, Vite | Mature, fast; no SEO need for an internal app |
| UI | Tailwind CSS, shadcn/ui | Accessible, customizable components |
| Backend | NestJS (TypeScript) | Guards suit role checks; one language across the stack |
| Database | PostgreSQL | Transactions and constraints protect stock accuracy |
| ORM | Prisma | Typed queries and migrations |
| Jobs | pg-boss | Uses PostgreSQL, so no extra server |
| AI | LLM with tool calling and vision, behind an adapter | Provider can be swapped |
| Deploy | Docker | Same build everywhere |

### 3.1 Data model

| Table | Key fields |
|---|---|
| `users` | id, email, password_hash, mfa_secret, status |
| `roles`, `permissions`, `role_permissions` | role and permission keys |
| `user_roles` | user_id, role_id, location_id (null = all) |
| `locations` | id, name, type, active |
| `categories` | id, name, parent_id |
| `products` | id, sku (unique), barcode, name, category_id, unit, cost_price, reorder_point, safety_stock, archived_at, version |
| `suppliers` | id, name, contact, lead_time_days |
| `stock_levels` | product_id + location_id (unique), quantity ≥ 0 |
| `stock_movements` | id, type, product_id, location_id, qty_delta, reason, reference, user_id, source (ui/ai/import), created_at |
| `transfers` | from, to, status, lines |
| `purchase_orders`, `po_lines` | supplier, location, status, ordered_qty, received_qty, unit_cost |
| `approvals` | entity, requester, approver, status, payload |
| `ai_actions` | user_id, prompt, proposed_payload, status, expires_at |
| `attachments`, `notifications`, `settings` | supporting data |
| `audit_log` | actor, action, entity, before, after, ip, timestamp |

Stock movements and `stock_levels` are updated **in the same database transaction**, with row locking.

### 3.2 APIs (REST, `/api/v1`)

| Endpoint | Purpose |
|---|---|
| `POST /auth/login`, `/auth/mfa`, `/auth/logout`, `/auth/reset` | Authentication |
| `GET /me` | Profile and effective permissions |
| `/users`, `/roles` | User management |
| `/products`, `/categories`, `/suppliers`, `/locations` | CRUD and archive |
| `GET /stock`, `GET /stock/movements` | Levels and history |
| `POST /stock/in`, `/stock/out`, `/stock/adjust` | Movements |
| `/transfers`, `/purchase-orders` | Workflows, including `/submit` and `/receive` |
| `GET /approvals`, `POST /approvals/:id/approve\|reject` | Approvals |
| `POST /ai/chat`, `/ai/actions/:id/confirm\|cancel` | AI assistant |
| `POST /ai/extract-document`, `/imports` | Scanning and import |
| `/reports/*`, `/audit-logs`, `/notifications` | Insights |

Conventions: OpenAPI documentation, pagination, a standard error format, `Idempotency-Key` on stock writes, and version checks to prevent overwriting someone else's edit.

### 3.3 AI design

| Step | What happens |
|---|---|
| 1 | User sends a request |
| 2 | The model receives only the tools that role may use |
| 3 | It returns a structured call, such as `record_stock_in` |
| 4 | Server validates input and permissions, then stores a pending action |
| 5 | User sees a before/after preview and confirms |
| 6 | Server rechecks permissions and runs the same service the screens use |

- Read queries use predefined, scoped tools. The model **never writes SQL**.
- Reorder quantity is calculated by formula: `max(0, avg_daily_use × lead_time + safety_stock − on_hand − on_order)`. The AI only explains it.
- Pending actions expire after 10 minutes and can execute only once.

### 3.4 Integrations

LLM API, email (SMTP or provider), file storage, error tracking. Accounting, ERP, e-commerce and single sign-on are possible later additions.

---

## 4. Frontend

### 4.1 Pages

| Page | Contents |
|---|---|
| Login / MFA / Reset | Authentication |
| Dashboard | Role-specific: CEO sees value and trends; staff see quick actions |
| Products | List, filters, detail, stock by location, history |
| Stock Operations | In, out, transfer, adjust, count, scan |
| Purchase Orders | List, editor, receive |
| Suppliers / Locations | Management |
| Approvals | Inbox with details and comments |
| Import / Documents | Upload, map, review |
| Reports | Filters, tables, charts, export |
| Users and Roles | Admin only |
| Audit Log / Settings | Restricted |

### 4.2 Key components

`AppShell`, `PermissionGate`, `DataTable`, `EntityForm`, `StockActionDialog`, `BarcodeScanner`, `ApprovalCard`, `AIAssistantPanel`, `ActionPreviewCard`, `DocumentReview`, `AuditTimeline`

### 4.3 UX flows

- **Receive goods:** scan or pick item → quantity → confirm → success with Undo (posts a reversing entry)
- **AI command:** open panel (`Ctrl+K`) → type → clarify if needed → preview → confirm
- **Approval:** notification → inbox → review before/after → approve or reject with reason
- **Invoice:** upload → extract → correct highlighted fields → match to purchase order → receive

### 4.4 Design system

- Neutral base with one brand color; light and dark themes
- Status colors always paired with a label or icon
- Inter font, 4 px spacing grid, large touch targets for warehouse use
- Every screen has loading, empty, error and no-access states

### 4.5 State management

| State | Tool |
|---|---|
| Server data | TanStack Query |
| Forms and validation | React Hook Form + Zod |
| UI state | Zustand |
| Filters | URL parameters |

`PermissionGate` only hides controls. **The server is the real enforcement.**

---

## 5. Backend and Infrastructure

**Modules:** Auth, Users/RBAC, Catalog, Stock, Purchasing, Approvals, AI, Import, Reports, Notifications, Audit.

**Request pipeline:** rate limit → authenticate → permission guard → location scope → validate → service → audit → field filter.

**Background jobs:** low-stock checks, document extraction, imports, email, nightly check that stock levels match the ledger.

**Infrastructure**
- Containers for web/API and worker
- Managed PostgreSQL with point-in-time recovery
- S3-compatible private file storage
- HTTPS load balancer, secrets manager
- Infrastructure defined in Terraform (or Docker Compose for a single server)

---

## 6. Security and Compliance

| Area | Controls |
|---|---|
| Authentication | Argon2id hashing, MFA required for CEO and Admin, lockout on repeated failures |
| Sessions | Secure HTTP-only cookies, CSRF protection, revocation on role change or deactivation |
| Authorization | Deny by default; checks on every endpoint and record |
| Data | Encryption in transit and at rest; input validation |
| Uploads | Type and size limits, malware scan, private links |
| AI | Treat prompts and document text as untrusted; confirmation required; no passwords or unnecessary personal data sent to the model; usage limits per user |
| Audit | Append-only; database permissions block update and delete by the app |
| Supply chain | Dependency and secret scanning |
| Compliance | OWASP ASVS Level 2 as the guide; GDPR or India's DPDP Act depending on your location; agreed data retention and LLM provider data terms |

---

## 7. Implementation Tasks

| # | Task | Depends on |
|---|---|---|
| **M1: Foundation** | | |
| 1 | Confirm requirements, roles, approval limits | None |
| 2 | Repository, Docker, linting, basic CI | 1 |
| 3 | Database schema, migrations, seed data | 2 |
| 4 | Authentication and MFA | 3 |
| 5 | Role, scope and field permissions, with tests | 4 |
| 6 | Audit logging | 3, 5 |
| 7 | App shell, design system, user management | 4, 5 |
| **M2: Inventory core** | | |
| 8 | Products, categories, suppliers, locations | 5, 6, 7 |
| 9 | Stock ledger and in/out operations | 8 |
| 10 | Transfers, adjustments, stock counts | 9 |
| 11 | Barcode scanning | 9 |
| **M3: Workflows** | | |
| 12 | Approval engine | 10 |
| 13 | Purchase orders and receiving | 9, 12 |
| 14 | Alerts and notifications | 9 |
| **M4: AI** | | |
| 15 | AI adapter, permission-filtered tools, evaluation set | 5, 9 |
| 16 | Assistant panel with preview and confirm | 12, 15 |
| 17 | CSV import with mapping and duplicates | 8, 15 |
| 18 | Invoice and delivery note extraction | 13, 15 |
| 19 | Reorder suggestions | 13, 14 |
| **M5: Release** | | |
| 20 | Dashboards and reports | 13, 14 |
| 21 | Security, performance and accessibility hardening | 16–20 |
| 22 | Staging deployment and UAT | 21 |
| 23 | Data migration, training, documentation | 22 |
| 24 | Production release and support handover | 23 |

**Effort:** I can generate the code in roughly 15–30 minutes of output time in total, assuming about 150,000–300,000 tokens. That excludes your reviews, running and fixing the code, UAT, deployment and data cleanup, which will set the real schedule. I'd deliver it milestone by milestone.

---

## 8. Testing Strategy

| Type | Coverage | Tool |
|---|---|---|
| Unit | Permissions, stock math, approvals, reorder formula | Vitest/Jest |
| Integration | API with real PostgreSQL; **every role against every endpoint** | Supertest, Testcontainers |
| Concurrency | Simultaneous stock-outs, duplicate submissions | Integration suite |
| End-to-end | Login, receive, transfer, approve, PO, AI command | Playwright |
| AI evaluation | At least 100 sample commands, including ambiguous, unauthorized and malicious ones | Custom harness |
| Performance | 200 concurrent users, 50,000 products | k6 |
| Security | Dependency, static and dynamic scans; penetration test before launch | CodeQL, OWASP ZAP |
| Accessibility | Automated and keyboard checks | axe |
| UAT | One real user per role, using realistic data | Signed checklist |

**AI release gate:** zero unauthorized or unconfirmed writes, and at least 90% correct action and fields on the sample commands.

---

## 9. CI/CD, Environments, Release

| Environment | Purpose | Data |
|---|---|---|
| Local | Development | Seed data |
| Staging | QA and UAT | Masked or synthetic |
| Production | Live use | Real |

**Pipeline:** pull request → lint, type check, tests, scans → build image → deploy to staging → smoke tests → manual approval → production.

**Release**
- Backward-compatible database migrations, with a backup beforehand
- Rollback by redeploying the previous image
- AI features behind an on/off switch
- Pilot at one location with a stock count and reconciliation, then roll out to the rest

---

## 10. Monitoring, Maintenance, Documentation

- **Monitor:** uptime, errors, response times, job failures, database health
- **AI metrics:** confirm/cancel rate, failures, response time, cost per user
- **Alerts:** downtime, ledger mismatch, failed backups, login attack spikes, AI spending limit
- **Maintenance:** monthly dependency updates, quarterly restore test and access review, AI evaluation before any model change
- **Documentation:** setup guide, architecture notes, API reference, role-wise user guides, admin guide, incident runbook

---

## 11. Definition of Done and Delivery Checklist

**A feature is done when**
- [ ] Acceptance criteria pass
- [ ] Permissions are enforced server-side and tested for each role
- [ ] Changes are audit logged
- [ ] Tests pass and code is reviewed
- [ ] Loading, error and empty states work on mobile and desktop
- [ ] Documentation is updated

**The release is ready when**
- [ ] UAT signed off by each role
- [ ] No open critical or high defects or security findings
- [ ] Performance and AI gates met
- [ ] Backup restore tested
- [ ] Monitoring and alerts live
- [ ] Opening stock imported and reconciled
- [ ] Users trained and admin accounts secured with MFA
- [ ] Source code, credentials handover and runbooks delivered

---

## Before I build: your decisions

| # | Question | My default |
|---|---|---|
| 1 | What kind of business and inventory? (retail, factory, pharmacy, IT assets, etc.) | General goods / warehouse |
| 2 | How many locations and users? | Up to 200 users, several locations |
| 3 | Do you need expiry dates, batches or serial numbers? | No. **Tell me now if yes**, as it changes the database design |
| 4 | Are the roles and permission table right? Any job titles to add? | As shown above |
| 5 | What approval limits? Can the CEO approve their own requests? | Set in Settings; CEO can, and it's logged |
| 6 | Do you have a preferred technology or existing system? | React + NestJS + PostgreSQL |
| 7 | Where will it be hosted? | Docker, runs locally or on any cloud |
| 8 | Which AI provider? Can business data be sent to an external AI service? | Swappable provider; external API allowed |
| 9 | Which country, currency and language? | English, single currency (you specify) |
| 10 | Full version at once, or a smaller first version (MVP)? | MVP: tasks 1–10, 12, 15 and 16 |

**You can reply "go with defaults"**, or just answer the ones you want to change. Questions 1, 3 and 4 matter most. Once you confirm, I'll start with Milestone 1.

---

# Project Manager Review

# Delivery Review: AI-Enabled Inventory Management System

## Verdict

**Approve the direction, but don't approve the plan as a build baseline yet.** The core principles are sound: a stock ledger, server-side permissions, and AI that proposes while a human confirms. However, the proposed MVP can't be released, the data model has expensive gaps, and there is no real schedule.

---

## 1. Gaps and contradictions

### Fix before any build

| # | Issue | Why it matters | Fix |
|---|---|---|---|
| 1 | **MVP (tasks 1–10, 12, 15, 16) excludes hardening, UAT, migration and release** (21–24) | It can't safely go live | Add slimmed versions of all four |
| 2 | **No way to load opening data in the MVP** (import is task 17, migration task 23) | A pilot can't start empty | Add a plain CSV import; AI mapping later |
| 3 | **No unit-of-measure conversion** | The headline example, "40 boxes", fails if stock is held in reams | Add base unit and pack conversions |
| 4 | **No costing method**; movements carry no unit cost | Valuation reports will be unreliable | Choose weighted average or FIFO; store cost on movements |
| 5 | **Admin can create another user with business rights** and log in as them | Bypasses "Admin has no business transactions" | Require CEO approval for privileged role grants |
| 6 | **Admin can view the audit log**, which holds before/after values | Likely leaks cost data | Filter audit fields by permission |
| 7 | **CEO self-approval (question 5) conflicts with US-4** ("I cannot approve my own request") | Unclear control rule | State that only the CEO is exempt, or nobody is |
| 8 | **Adjustments (task 10) need approvals (task 12)** | Work is sequenced backwards | Build the approval engine first |

### Fix during design

- **Permission matrix is incomplete.** It has no rows for approving transfers or adjustments, receiving POs, stock counts, imports, exports, settings, locations or categories.
- **Approval bottleneck:** above the Inventory Head's limit, only the CEO can approve POs. Name a delegate.
- **Missing data:** no stock count tables or APIs, no product–supplier link (needed for lead time), and no in-transit transfer state.
- **Reorder logic:** `reorder_point` isn't used in the formula, and the usage averaging window is undefined.
- **Undo on receipt:** Staff can't adjust stock directly, so define whether Undo is allowed, for how long, and what happens if the stock has already been issued.
- **"No negative stock":** floor staff sometimes issue goods before the receipt is entered. Agree the procedure.
- **Hosting:** "single server" or "runs locally" is hard to reconcile with 99.5% availability and 15-minute data loss.
- **Staging** appears as task 22, but the pipeline deploys to it continuously. Create it in Sprint 1.
- **No tasks** for monitoring, backups, file storage, email or the penetration test.
- **Goals lack baselines.** Measure current stock accuracy, stock-outs and entry time before building.
- **The 15–30 minute figure** covers code generation only. It should not appear where a sponsor could read it as a delivery estimate.

---

## 2. Delivery timeline

Assumes two-week sprints, the team in section 3 using AI-assisted coding, and decisions returned within three working days. Treat as **±30%** until Sprint 0 ends.

| Sprint | Weeks | Deliverables | Milestone / exit criteria |
|---|---|---|---|
| S0 Discovery | 1–2 | Workflow walkthroughs, matrix, data model, UX sketches, data audit | **G0:** baseline signed |
| S1 Foundation | 3–4 | CI, staging, login, MFA, RBAC | Role tests pass on staging |
| S2 Catalog | 5–6 | Audit log, users, products, locations, CSV import | Real sample data loaded |
| S3 Stock | 7–8 | Ledger, in/out, approval engine | Concurrency tests pass |
| S4 Control | 9–10 | Transfers, adjustments, counts, low-stock alerts, stock report | **G1:** stock core demo |
| S5 AI-lite | 11–12 | AI search, stock in/out with preview | AI gate passes |
| S6 Pilot | 13–14 | Hardening, restore test, UAT, training, one-site go-live | **G2:** MVP live, week 14 |
| S7 Purchasing | 15–16 | Suppliers, PO lifecycle, receiving | PO flow accepted |
| S8 AI documents | 17–18 | Invoice extraction, AI import mapping | Extraction accuracy agreed and met |
| S9 Insights | 19–20 | Reorder suggestions, dashboards, barcode | Feature complete |
| S10 Rollout | 21–22 | Penetration test, UAT, remaining sites | **G3:** v1 live, week 22 |

Run the pilot alongside the existing process for at least two weeks. Expansion depends on reconciliation results.

---

## 3. Team and effort

| Role | FTE | MVP (person-weeks) | Full v1 (person-weeks) | Accountable for |
|---|---|---|---|---|
| PM / business analyst | 0.5 | 7 | 11 | Scope, decisions, UAT |
| Tech lead | 1.0 | 14 | 22 | Architecture, security, review |
| Full-stack developers | 2.0 | 28 | 44 | Features and AI module |
| QA engineer | 1.0 | 14 | 22 | Permission tests, AI evaluation |
| UX designer | 0.3 | 4 | 6.5 | Floor workflows |
| DevOps | 0.3 | 4 | 6.5 | Environments, recovery, monitoring |
| **Total** | **5.1** | **~71** | **~112** | |

**Client side, not included above:** a product owner (about 1 day a week), one user per role for UAT, someone to clean data and count stock, and an external penetration tester.

---

## 4. Top risks

| Risk | Likelihood / impact | Mitigation | Owner |
|---|---|---|---|
| Opening data is dirty or incomplete | High / High | Audit in S0; trial imports from S2; physical count before go-live | Client PO |
| Staff keep using paper or spreadsheets | High / High | Observe floor work; test on real devices; site champion | PM |
| Permission or cost-data leak | Medium / High | Deny by default; automated role × endpoint tests; include exports, audit and AI | Tech lead |
| Scope creep (sales, accounting, batches) | High / Medium | Change log; anything added displaces something | PM |
| AI misreads item, quantity or unit | Medium / High | Show unit and location in preview; ask when ambiguous; recheck stock at confirm | Tech lead |
| Users confirm previews without reading | Medium / High | Highlight unusual quantities; require approval above limits | PO |
| Poor warehouse connectivity | Medium / High | Test coverage in S0; idempotent retries; paper fallback | DevOps |
| External AI provider is not approved | Medium / Medium | Decide in S0; normal screens work without AI | Sponsor |
| Sign-offs are slow | Medium / High | Named decision maker; three-day turnaround | Sponsor |

---

## 5. Dependencies and blockers

| Needed | By | Blocks |
|---|---|---|
| Industry; batch, expiry and serial needs | Week 1 | Data model |
| Units, costing method, approval rules | Week 2 | Schema, ledger |
| Hosting account and budget | Week 2 | Staging |
| AI provider, data terms, spend limit | Week 6 | AI work |
| Sample product and supplier files | Week 3 | Import |
| Sample invoices, varied quality | Week 13 | Extraction |
| Devices, scanners, site Wi-Fi | Week 7 | Floor testing |
| Penetration tester booked | Week 8 | Go-live |

**Current blockers:** the draft's questions are unanswered, and no sponsor or decision maker is named.

**Pilot security:** do a focused external security test in S6 and a full one in S10.

---

## 6. Scope: MVP versus later

| MVP (week 14) | Later (by week 22) | Beyond v1 |
|---|---|---|
| CEO, Admin, Inventory Head, Manager, Staff | Purchase Officer, Auditor | Custom role builder |
| Products, locations, plain CSV import | Suppliers, POs, AI import mapping | ERP and accounting links |
| In, out, transfer, adjust, count | Camera scanning | Offline mode, native apps |
| Single-level approvals | Multi-level limits | Configurable workflows |
| AI search and stock in/out | AI catalog edits, invoice extraction | Voice, local languages |
| Low-stock alert, stock report | Reorder suggestions, dashboards | Demand forecasting |

**If time is short, cut in this order:** AI writes (keep search), transfer automation (use an issue and a receipt), dashboards. **Never cut** permissions, the ledger, audit, backups or UAT.

This MVP changes FR-7 and the role list for the first release, so it needs explicit sponsor agreement. If batches or expiry are required, re-estimate.

---

## 7. Quality gates

| Gate | Pass criteria |
|---|---|
| **G0 Baseline** | Matrix, data model, MVP and success metrics signed |
| **Every sprint** | Draft's Definition of Done met; demo on staging |
| **G1 Stock core** | Ledger matches stock levels; no lost updates; no role leaks |
| **AI gate** | Zero unauthorized or unconfirmed writes; ≥90% correct overall, **reported separately for quantity, item, unit and location** |
| **G2 Pilot** | No critical or high defects; restore tested; opening stock reconciled |
| **G3 Rollout** | Agreed pilot accuracy (suggest ≥98% of counted lines) and adoption targets met |

Expand the AI test set from 100 to 300 or more using real staff phrasing, and hold some back from prompt tuning.

---

## 8. Stakeholder communication

| Forum | Frequency | Audience | Output |
|---|---|---|---|
| Stand-up | Daily, 15 min | Delivery team | Blockers |
| Product owner check-in | Twice weekly | PM, PO | Decisions |
| Sprint demo | Fortnightly | PO, site users | Feedback |
| Status report (one page) | Weekly | Sponsor | Progress, risks, decisions needed |
| Steering review | Monthly and at gates | CEO, sponsor | Go/no-go, budget |
| Pilot huddle | Daily for first two weeks | Site team, PM | Issues and mismatches |

---

## 9. Ideas to improve and de-risk

1. **Prototype the riskiest parts in S0:** 30 real commands and 10 real invoices will test the AI assumptions early.
2. **Add one-tap shortcuts** for frequent items. These may beat typing a sentence on the floor.
3. **Support USB or Bluetooth scanners early.** Most act as keyboards, so they cost much less than camera scanning.
4. **Ship AI read-only first**, then enable writes by role and site with a feature switch.
5. **Add a "view as role" test screen** so the CEO can check access before sign-off.
6. **Track corrections** to AI previews and add them to the evaluation set.

---

## Decisions to get this week

1. Who is the sponsor, and who makes day-to-day decisions?
2. What is the industry, and are batches, expiry or serials needed?
3. Is the revised MVP acceptable?
4. What are the budget, team and target date?
5. Can business data go to an external AI provider?