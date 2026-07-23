# Smart Warehouse Routing API  
## Engineering Presentation

**Audience:** University defense · Technical interview · Client briefing · Team onboarding  
**Scope:** Based only on what exists in the current repository  
**Stack (as implemented):** Python · FastAPI · SQLAlchemy · SQLite · Pydantic · Uvicorn

---

# 1. Project Introduction

## What is this project?

**Smart Warehouse Routing** is a RESTful logistics optimization API. Given a customer order (one or more products by SKU, a destination latitude/longitude, and a priority), it recommends the **best warehouse** that can fulfill the entire order, plus ranked alternatives.

It is a backend-only service. There is **no frontend application** in this repository.

## What problem does it solve?

When inventory is spread across many warehouses, choosing “the nearest warehouse” is often wrong: that warehouse may lack stock, may be slower due to traffic, or may be more expensive. This system scores candidate warehouses using:

- inventory availability (must cover **all** line items)
- geographical distance (Haversine)
- estimated delivery time (distance ÷ speed × traffic factor)
- logistics cost (distance × cost per km)
- a composite **Route Optimization Score**
- customer priority: **fastest** or **cheapest**

## Why was it created?

Per the project README, it was built as a **logistics optimization challenge / educational research** solution, with emphasis on clean, modular architecture so the allocation engine can grow without rewriting the API layer.

## Who are the users?

| User type | How they interact |
|-----------|-------------------|
| Logistics / fulfillment systems | Call `POST /allocate` programmatically |
| Developers / operators | Use Swagger UI at `/docs` (FastAPI auto-docs) |
| End customers | **Not found in the current repository** (no customer UI) |

## What is the business goal?

Recommend a warehouse that can fulfill the order while optimizing for **delivery speed** or **shipping cost**, then **persist the order** and **decrement inventory** at the chosen warehouse—so allocation is not only advisory but also transactional for stock.

---

# 2. Existing Problem

## Real-world situation before this software

Traditional warehouse selection often looks like:

1. Look up stock in a spreadsheet or ERP screen.
2. Pick the closest branch (or a fixed regional hub).
3. Discover later that another SKU in the cart is missing.
4. Split the order manually, renegotiate cost/time, or cancel lines.

## Difficulties users faced

- **Fragmented inventory visibility** across cities/regions.
- **Single-metric decisions** (nearest only) ignore cost and traffic.
- **Multi-item carts** fail when one SKU is missing at the “best” location.
- **No ranked alternatives**—if the first choice fails operationally, there is no ready Plan B.
- **Manual recalculation** of distance, ETA, and cost for each candidate.

## Why traditional workflow was not enough

Nearest-warehouse rules break under multi-SKU orders and uneven stock distribution. Without a scoring model and inventory-aware filtering, operators either over-ship from expensive hubs or fail orders that another warehouse could have fulfilled completely.

---

# 3. Our Solution

## Workflow (simple language)

1. Client sends an order: list of `{sku, quantity}`, destination coordinates, and priority (`fastest` / `cheapest`).
2. API finds products and builds per-warehouse stock maps.
3. Warehouses that **cannot fulfill every item** are discarded.
4. For each remaining warehouse, the system computes distance, cost, time, and score.
5. Results are sorted by priority.
6. The best warehouse is returned with alternatives.
7. The system creates an `Order` + `OrderItem` rows and **reduces inventory** at the winning warehouse.

## Technical implementation

| Layer | Responsibility |
|-------|----------------|
| `app/routes.py` | HTTP endpoints, HTTP status codes, persistence after allocation |
| `app/schemas.py` | Pydantic request validation (items, coords, priority; merges duplicate SKUs) |
| `app/services.py` | `AllocationService` — inventory filter + scoring + ranking |
| `app/utils.py` | Haversine distance (km) |
| `app/database.py` | SQLAlchemy models + SQLite engine/session |
| `app/models.py` | Domain object `AllocationResult` |
| `app/dependensies.py` | Singleton holder for `AllocationService` |
| `app/main.py` | FastAPI app + lifespan wiring |
| `seed.py` | Demo data: 20 products, 33 Iran warehouses, inventory |

**Constants used by the engine** (`services.py`):

- Average speed: **60 km/h**
- Cost: **5000 Rial/km**
- Score starts at **100**, then subtracts weighted distance, time, and cost; floored at 0
- Delivery time: `(distance / AVERAGE_SPEED) * warehouse.traffic_factor`

---

# 4. Why These Technologies?

> Principle: explain fit for **this** project, not dictionary definitions.

### Why FastAPI?

- Natural fit for a **small, API-first** optimization service with automatic OpenAPI/Swagger.
- Async-capable ASGI stack (Uvicorn) with excellent Pydantic integration for request validation.
- **Alternatives:** Django REST Framework (heavier for a single allocation endpoint), Flask (more manual docs/validation), Node/Express (team chose Python for numeric/geo logic and SQLAlchemy).  
- **Chosen because:** minimal surface area, strong typing/validation, fast iteration for a challenge/education project.

### Why Python?

- Clear expression of the Haversine formula and scoring math.
- Mature ORM (SQLAlchemy) and data-scripting ergonomics for `seed.py`.
- **Alternatives:** Go/Java (stronger for extreme concurrency; overkill here), Node.js (fine for I/O APIs; less natural for this numeric core in the given codebase).

### Why Pydantic?

- Declares the allocate contract (`OrderRequest`, `OrderItemRequest`, `Priority`) and enforces `quantity >= 1`, non-empty `items`, and enum priority.
- Merges duplicate SKUs in one validator—business rule at the boundary.
- **Alternatives:** marshmallow, manual validation—more boilerplate for little gain with FastAPI.

### Why SQLAlchemy + SQLite?

- SQLAlchemy 2.0 typed mappings give a clear domain model (Product, Warehouse, Inventory, Order, OrderItem).
- SQLite removes ops overhead for local demos and education—no DB server required.
- **Alternatives:** PostgreSQL (better concurrency/production), raw SQL, MongoDB (weaker for relational inventory constraints).  
- **Why not PostgreSQL yet:** project is demo/educational; SQLite is explicit in README and connection string `sqlite:///sqlite.db`.

### Why Uvicorn?

- Standard production-capable ASGI server for FastAPI; pairs with `--reload` for development.
- **Alternatives:** Hypercorn, Daphne—functionally similar; Uvicorn is the FastAPI default path.

### Why REST API?

- One clear write/command endpoint (`POST /allocate`) and a health check (`GET /`).
- Easy to call from any client (curl, Postman, another service).
- **Alternatives:** GraphQL (unnecessary query flexibility for one allocation use case), gRPC (stronger for internal mesh; heavier client tooling for a teaching demo).

### Why layered architecture (not microservices)?

- The problem domain is one cohesive allocation pipeline.
- Layers keep HTTP, scoring, and persistence separable without network complexity.
- **Alternatives:** microservices (warehouse service, inventory service, scoring service)—would add latency and DevOps cost with no proven scale need in this repo.

### Technologies **not** in this repository

| Technology | Status |
|------------|--------|
| React / Next.js / Vite / Tailwind | **Not found** |
| Django | **Not found** |
| Docker / docker-compose | **Not found** |
| JWT / OAuth / session auth | **Not found** |
| Redis / cache | **Not found** |
| Message broker (RabbitMQ/Kafka) | **Not found** |
| API gateway | **Not found** |
| CI/CD pipelines | **Not found** |
| Automated tests | **Not found** |

---

# 5. Project Architecture

## Overall shape

**Modular monolith** with a layered request path:

```
Client (HTTP)
    │
    ▼
FastAPI (`main.py`) ── lifespan creates AllocationService singleton
    │
    ▼
APIRouter (`routes.py`)
    │
    ├──► AllocationService.allocate() ──► SQLAlchemy queries + Haversine scoring
    │
    └──► SessionLocal transaction ──► Order / OrderItem insert + Inventory decrement
              │
              ▼
         SQLite (`sqlite.db`)
```

## Frontend

**Not found in the current repository.** Clients are expected to call the HTTP API directly (or use `/docs`).

## Backend

Single FastAPI application under `app/`. Business logic lives primarily in `AllocationService`.

## Gateway

**Not found in the current repository.** The FastAPI app is the public API surface.

## Database

SQLite via SQLAlchemy. Tables:

| Entity | Role |
|--------|------|
| `products` | SKU + name |
| `warehouses` | name, lat/lon, `traffic_factor` |
| `inventory` | warehouse ↔ product quantity |
| `orders` | destination coords + `status` (Pending/Completed) |
| `order_items` | line items (order_id, product_id, quantity) |

ORM validators enforce latitude/longitude ranges and `quantity >= 1` on `OrderItem`.

## Authentication

**Not found in the current repository.** Endpoints are open (no auth middleware, JWT, API keys, or roles).

## Storage

- Relational data in SQLite file (`*.db` is gitignored).
- No object/file storage service found.

## Services

- **AllocationService** (singleton via `dependensies.py`, set in app lifespan).
- No separate background workers or external microservices.

## Communication

- Synchronous HTTP/JSON over REST.
- No WebSocket business flows, no message queue.

## Request lifecycle (`POST /allocate`)

1. Pydantic validates body → `OrderRequest` (duplicate SKUs merged).
2. Route fetches `AllocationService` singleton.
3. Service loads products/inventories/warehouses, filters, scores, sorts.
4. If empty list → **404** “No warehouse can fulfill this order.”
5. Route opens a **new** DB session, re-loads products, creates Order + OrderItems.
6. Re-checks stock at best warehouse; on shortfall → rollback + **409**.
7. Decrements inventory, commits.
8. Returns **200** with `best_option`, `alternative_options`, and echoed `items`.

## Response lifecycle

JSON via `JSONResponse` with explicit status codes: 200, 404, 409, 422 (on `ValueError` from validators during persistence).

---

# 6. Development Process

> Exact chronological history from git is **not fully verified in this write-up** (shell history access was limited during generation). The following is inferred from **code structure + README vs implementation differences**.

## Likely implementation order (inferred)

1. **Domain + DB models** — Product, Warehouse, Inventory foundation (inventory-aware routing requires this first).
2. **Distance utility** — Haversine as the geographic primitive.
3. **Allocation service** — filter → score → sort by priority.
4. **API route** — expose `/allocate` and health check.
5. **Seed script** — 33 Iranian cities + 20 SKUs for realistic demos.
6. **Multi-item evolution** — `OrderItem` / `items[]` request shape (README still shows an older single-`sku` example).
7. **Transactional fulfillment** — persist order and decrement stock after ranking.
8. **Lifespan DI** — `AllocationService` singleton wiring in `main.py`.

## Why this order?

You cannot meaningfully rank warehouses before inventory and coordinates exist. The scoring engine is the product core; HTTP and seeding wrap it. Multi-item support and stock mutation are natural second-wave features once single-line allocation works.

## Challenges that appear in the code (and how addressed)

| Challenge | Evidence | Approach in code |
|-----------|----------|------------------|
| Multi-SKU carts | `items` list + `_can_fulfill_all` | Warehouse must cover **all** SKUs |
| Duplicate SKUs in one request | `merge_duplicate_skus` validator | Quantities summed before allocation |
| Inventory race after ranking | allocate session ≠ mutate session | Re-check stock before decrement; 409 on conflict |
| Traffic variability | `traffic_factor` on Warehouse | Multiplies ETA |
| Demo realism | `seed.py` | Iran-wide warehouses + hub-biased stock |

---

# 7. Problems We Solved

### 1) Inventory-aware selection
- **Problem:** Closest warehouse may lack stock for part of the cart.  
- **Solution:** Build stock map per warehouse; keep only warehouses where every SKU meets required quantity.  
- **Benefit:** Recommendations are fulfillable as a single-warehouse shipment.

### 2) Multi-criteria optimization
- **Problem:** Distance alone ignores cost and traffic.  
- **Solution:** Compute distance, cost, time, and composite score; sort by `fastest` or `cheapest`.  
- **Benefit:** Aligns allocation with business priority.

### 3) Geographic correctness without map APIs
- **Problem:** Need comparable distances without paid routing APIs.  
- **Solution:** Haversine great-circle distance in km.  
- **Benefit:** Deterministic, dependency-free metric suitable for ranking.

### 4) API input integrity
- **Problem:** Bad quantities, empty carts, invalid priority strings.  
- **Solution:** Pydantic models/enums + Field constraints + SKU merge.  
- **Benefit:** Invalid payloads fail at the boundary with clear validation errors.

### 5) Post-allocation stock consistency (best-effort)
- **Problem:** Ranking without mutating inventory leaves stale stock.  
- **Solution:** After choosing best warehouse, create order lines and decrement inventory in a transaction; conflict → 409.  
- **Benefit:** Allocation has operational side effects, not only advice.

### 6) Code organization / maintainability
- **Problem:** Mixing HTTP, math, and SQL in one file hurts change velocity.  
- **Solution:** Routes / services / schemas / utils / database separation.  
- **Benefit:** Scoring can evolve without rewriting transport.

### Security / scalability / microservices / API versioning
These are **only partially addressed or not present**:

- Authentication/authorization: **Not found**
- Horizontal scaling story: **Not found** (SQLite + in-process singleton session limit this)
- API versioning (`/v1/...`): **Not found**
- Distributed messaging: **Not found**

---

# 8. Engineering Decisions

### Why this folder structure?

Flat `app/` package with role-named modules (`routes`, `services`, `schemas`, `database`, `utils`, `models`, `dependensies`). Appropriate for a small service—avoids deep package trees without payoff.

### Why layered architecture?

Separates **transport** (FastAPI), **domain logic** (allocation), and **persistence** (SQLAlchemy). Matches README design principles: SRP and separation of responsibilities.

### Why naming conventions?

- DB tables plural (`products`, `warehouses`, …)
- Pydantic request DTOs (`OrderRequest`, `OrderItemRequest`)
- Enum priorities as lowercase API strings (`fastest`, `cheapest`)
- Note: filename `dependensies.py` is a spelling variant of “dependencies”; `app/__init__.py` contains a **stale stub** of `AllocationService` that is not the real implementation in `services.py`.

### Why not separate microservices?

Single allocation pipeline; splitting would add operational cost without evidence of independent scale needs in this repo.

### Why a service class (not fat routes)?

Routes stay thin on decision logic; `AllocationService.allocate` owns filtering and ranking. Persistence currently remains partly in the route (order write + stock decrement)—a pragmatic split, not a pure hexagonal ports/adapters design.

### Why dependency “injection” via lifespan + module singleton?

`main.py` constructs `AllocationService` once and registers it through `set_allocation_service`. Routes call `get_allocation_service()`. This is a lightweight DI pattern without a full container (e.g. `dependency-injector`).

### Why no formal Repository pattern?

Queries live inside `AllocationService` and the route. Acceptable at current size; a repository layer is a future maintainability option, not a present abstraction.

### Why serializers / schemas?

Pydantic schemas are the request contract. Response shaping is done manually with dicts in `JSONResponse` (not response models).

### Why middleware / gateway?

**Not found** beyond FastAPI defaults. No custom auth/logging middleware module is present.

---

# 9. Features

### 1) Health check — `GET /`
- **Purpose:** Confirm service is up.  
- **Workflow:** Returns `{"status": "Running"}`.  
- **Business value:** Basic liveness for demos/ops.  
- **Implementation:** Simple route handler.

### 2) Multi-item order allocation — `POST /allocate`
- **Purpose:** Choose best warehouse for a cart.  
- **Workflow:** Validate → score warehouses → persist order → decrement stock → return best + alternatives.  
- **Business value:** Faster fulfillment decisions, cost/speed trade-off.  
- **Implementation:** `AllocationService` + transactional route logic.

### 3) Inventory filtering
- **Purpose:** Only propose warehouses that can ship the full cart.  
- **Workflow:** Aggregate inventory by warehouse/SKU; `_can_fulfill_all`.  
- **Business value:** Fewer failed dispatches.  
- **Implementation:** `defaultdict` stock maps in service.

### 4) Haversine distance
- **Purpose:** Comparable geographic distance.  
- **Workflow:** Radians + Haversine with Earth radius 6371 km.  
- **Business value:** Location-aware routing without external map billing.  
- **Implementation:** `utils.calculate_distance`.

### 5) Delivery time estimation
- **Purpose:** Approximate ETA.  
- **Workflow:** `(distance / 60) * traffic_factor`.  
- **Business value:** Supports “fastest” priority.  
- **Implementation:** Constants + warehouse attribute.

### 6) Logistics cost calculation
- **Purpose:** Approximate shipping cost in Rials.  
- **Workflow:** `distance * 5000`.  
- **Business value:** Supports “cheapest” priority.  
- **Implementation:** `COST_PER_KM` in service.

### 7) Route Optimization Score
- **Purpose:** Single 0–100 style health metric for a candidate.  
- **Workflow:** Start 100; subtract weighted distance/time/cost; clamp at 0.  
- **Business value:** Human-readable quality signal alongside ranked lists.  
- **Implementation:** Inline scoring in `allocate`.

### 8) Priority-based ranking
- **Purpose:** Honor business preference.  
- **Workflow:** Sort by `time` or `cost`.  
- **Business value:** Same engine serves different customer promises.  
- **Implementation:** `Priority` enum.

### 9) Order persistence + stock mutation
- **Purpose:** Record demand and update available quantity.  
- **Workflow:** Insert `Order`/`OrderItem`; decrement matching inventory rows.  
- **Business value:** Moves from recommendation to operational allocation.  
- **Implementation:** SQLAlchemy session transaction in route.

### 10) Demo seeding
- **Purpose:** Realistic Iranian geography dataset.  
- **Workflow:** Reset schema; seed 20 products, 33 warehouses, randomized inventory with hub bias.  
- **Business value:** Reliable demos and experiments.  
- **Implementation:** `seed.py`.

### Not present as features
- User login / roles  
- Admin UI / warehouse management UI  
- Multi-warehouse split shipments  
- Live traffic/map APIs  
- Caching  
- Billing/payment  

---

# 10. Advantages

| Strength | Why this project has it |
|----------|-------------------------|
| **Performance (demo scale)** | In-process scoring over tens of warehouses is cheap; SQLite fine for local use |
| **Maintainability** | Clear module boundaries; scoring isolated from HTTP |
| **Readability** | Small codebase; formulas and constants are explicit |
| **Developer experience** | FastAPI `/docs`, simple `uvicorn` run, one `requirements.txt`, seed script |
| **Extensibility** | New scoring terms or priorities can extend `AllocationService` |
| **Validation** | Pydantic + ORM validators |
| **Educational clarity** | Architecture matches teaching goals in README |

**Security / large-scale scalability / automated testing:** currently weak or absent—see Limitations.

---

# 11. Limitations

Be honest about the current repository:

1. **No authentication or authorization** — anyone who can reach the API can allocate and mutate stock.
2. **No frontend** — not a full product UI.
3. **SQLite** — limited concurrent writes; not ideal for multi-worker production without migration to PostgreSQL/MySQL.
4. **Long-lived DB session in `AllocationService`** — service opens `SessionLocal()` in `__init__` and reuses it; risky for connection/session lifecycle under concurrency.
5. **TOCTOU gap** — ranking reads stock in one session; mutation re-checks in another, but concurrent requests can still contend (SQLite locking / lost updates without stronger locking strategies).
6. **Single-warehouse fulfillment only** — cannot split one order across warehouses.
7. **Simplified physics** — constant speed, linear cost, synthetic `traffic_factor`; not live traffic or road networks.
8. **Order status** — model supports `Completed`, but allocate path leaves default `Pending` (no status transition found).
9. **No automated tests** found.
10. **No Docker / CI/CD / monitoring / caching** found.
11. **README drift** — docs still show single-SKU payload; code expects `items: [...]`.
12. **Minor quality issues** — response key `"EstimatedDeliveryTime  "` (trailing spaces) on `best_option`; stale stub in `app/__init__.py`; `dependensies` spelling.

### Technical debt (summary)

Session management, auth, response models, tests, README sync, and production database choice are the main debt items.

---

# 12. Lessons Learned

1. **Separate scoring from HTTP early** — allocation math stays testable and replaceable.
2. **Validate at the boundary** — merging duplicate SKUs in Pydantic prevents subtle stock bugs.
3. **Inventory checks must be all-or-nothing for single-warehouse promises** — partial stock is a failed candidate, not a partial win.
4. **Advisory ranking ≠ transactional fulfillment** — re-check stock before decrement.
5. **Keep geography deterministic for demos** — Haversine beats brittle external API dependency for teaching.
6. **Documentation must evolve with the API** — schema changes without README updates confuse consumers.
7. **Singletons need careful session hygiene** — DI is useful; sharing one ORM session is a footgun.
8. **Educational architecture can still be production-minded** — layers chosen now make PostgreSQL/auth/tests easier later.

---

# 13. Future Roadmap

### Already listed in README (project intent)

- Multiple products per order *(largely implemented via `items`)*  
- Multi-warehouse allocation  
- Traffic-aware delivery estimation (beyond static factor)  
- Time-window optimization  
- Warehouse combination comparison  
- Real map API integration  
- Route caching  
- Performance improvements  
- Historical traffic analysis  

### Engineering roadmap (recommended, not yet in repo)

| Area | Direction |
|------|-----------|
| Database | Migrate to PostgreSQL; connection pooling |
| Auth | API keys or JWT for service-to-service calls |
| Sessions | Request-scoped SQLAlchemy sessions (FastAPI `Depends`) |
| API | Response models; fix key typos; `/v1` versioning |
| Fulfillment | Split-shipment optimizer; reservation/hold before commit |
| Frontend | Ops dashboard for warehouses/orders *(not present today)* |
| Cache | Redis for warehouse geo + inventory snapshots |
| Observability | Structured logging, metrics, tracing |
| Delivery | Docker images + compose; CI lint/test |
| Quality | Unit tests for Haversine/scoring; integration tests for `/allocate` |
| Concurrency | Row-level locks / optimistic versioning on inventory |

---

# 14. Frequently Asked Questions

### Why FastAPI instead of Django / Node.js?

This repo is a focused allocation API, not a full CMS/admin product. FastAPI minimizes boilerplate and maximizes validation/docs. Django would add unused batteries; Node.js is valid but the team’s numeric/ORM path is Python/SQLAlchemy.

### Why not Next.js / React?

**No UI exists in this repository.** A frontend is optional; the deliverable is the optimization API.

### Why REST instead of GraphQL?

Clients need one command (“allocate this cart”), not flexible document queries. REST matches the use case with less complexity.

### Why SQLite instead of PostgreSQL?

Speed of setup for education/demo. For multi-writer production traffic, PostgreSQL would be the natural upgrade—**not implemented here**.

### Why JWT / how is authentication secured?

**JWT/auth is not implemented.** Security today relies on network exposure control only—unacceptable for public production without adding auth.

### Why Haversine instead of Google Maps / OSRM?

Deterministic, offline, free ranking metric. Road distance and live traffic are roadmap items, not current dependencies.

### Why a singleton AllocationService?

Simple lifespan wiring for a small app. A better production pattern is request-scoped dependencies with short-lived DB sessions.

### How does scaling work today?

**Not found as a designed mechanism.** Vertically running more Uvicorn workers would conflict with SQLite write limits and the long-lived service session. Scaling to “millions of users” would require PostgreSQL, stateless app instances, caching, and likely async job design for heavy optimization—**none of which are in the repo**.

### How would you support millions of users?

Conceptually (future): API gateway + auth, PostgreSQL, read replicas for catalog, inventory reservations with strong consistency, cache hot warehouse metadata, horizontal FastAPI replicas, and possibly precomputed distance matrices. **This is aspirational—not current architecture.**

### Does the system split orders across warehouses?

**No.** A warehouse must fulfill **all** items; otherwise it is excluded.

### Is inventory decremented?

**Yes**, for the best warehouse, inside the allocate route transaction (after a re-check).

### Is there Docker?

**Not found in the current repository.**

---

# 15. Presentation Script (20–30 minutes)

*(Speak naturally; treat headings as beats, not slides to read verbatim.)*

---

Good [morning/afternoon]. Today I’ll present **Smart Warehouse Routing**—a FastAPI service that decides **which warehouse should fulfill a customer order** when inventory, distance, time, and cost all matter.

### The problem (2–3 min)

Imagine a retailer with stock in Tehran, Isfahan, Mashhad, and thirty other cities. A customer near Karaj orders a PlayStation, headphones, and a monitor. The nearest warehouse might have the console but not the monitor. A farther hub might ship everything today at a better total cost. If humans solve this with spreadsheets, they either fail orders or overuse expensive hubs. We needed an **inventory-aware, priority-driven allocator**.

### What we built (2 min)

We built a **REST API**, not a full web app. The core endpoint is `POST /allocate`. You send line items, destination coordinates, and a priority—`fastest` or `cheapest`. You get back the best warehouse, scored alternatives, and the system records the order while reducing stock.

### How the engine thinks (5–6 min)

First, validation: Pydantic ensures quantities are positive and merges duplicate SKUs so we don’t under-count demand.

Second, inventory filtering: we load stock and keep only warehouses that can cover **every** SKU in the cart. Partial matches are out—because this version promises single-warehouse fulfillment.

Third, geography: Haversine distance between warehouse and customer, in kilometers—no external map API required.

Fourth, economics and time: cost is distance times 5000 Rials per km; time is distance over 60 km/h, multiplied by each warehouse’s traffic factor.

Fifth, a route optimization score starts at 100 and decays with distance, time, and cost—useful as a dashboard-friendly signal.

Finally, we sort: by time for fastest, by cost for cheapest. The first row is the recommendation; the rest are alternatives.

### After ranking comes the transaction (2–3 min)

Recommendation alone is not enough. The route layer opens a database transaction, writes `Order` and `OrderItem` rows, re-checks inventory at the winning warehouse, and decrements quantities. If stock vanished between ranking and commit, we return **409 Conflict** and roll back. That pattern—**rank, then re-validate, then mutate**—is deliberate.

### Architecture choices (4–5 min)

We chose a **layered monolith**: routes, service, schemas, utils, database. Why not microservices? The domain is one pipeline. Network hops would buy complexity without a scaling requirement we can demonstrate.

Why FastAPI? It’s API-first, pairs with Pydantic, and gives us Swagger for free—ideal for a challenge and for onboarding.

Why SQLAlchemy and SQLite? Clear relational modeling for products, warehouses, inventory, and orders; zero-ops database for demos. We’re honest that SQLite and a long-lived service session are **limits**, not virtues, for high concurrency.

We did **not** implement authentication, Docker, Redis, or a frontend in this repository. That is intentional scope for an educational optimization engine—but it is also technical debt if this were productized tomorrow.

### What went well / what we’d improve (3–4 min)

Strengths: readable scoring, multi-item support, Iran-scale seed data, explicit priorities, and a clean separation that lets us change the formula without rewriting HTTP.

Limitations: no auth; simplified traffic; no split-shipment; README still shows an older single-SKU example; order status stays Pending; tests and CI are missing.

Roadmap from here is clear: PostgreSQL, request-scoped sessions, multi-warehouse combinations, real routing/traffic, caching, Docker/CI, and a proper auth story.

### Closing (1–2 min)

Smart Warehouse Routing turns a messy operational question—“which warehouse should ship this cart?”—into a deterministic API decision grounded in stock and scored trade-offs. The engineering lesson is bigger than the formula: **put business rules in a service layer, validate at the edge, and never trust a read-time decision without a write-time confirmation.**

I’m happy to take questions—about the scoring weights, the data model, why we rejected split fulfillment for now, or how we would harden this for production.

---

## Appendix A — Repository map

```
smart-warehouse/
├── app/
│   ├── main.py           # FastAPI app + lifespan DI
│   ├── routes.py         # GET / , POST /allocate
│   ├── services.py       # Allocation engine
│   ├── schemas.py        # Request DTOs + Priority
│   ├── database.py       # SQLAlchemy models + SQLite
│   ├── models.py         # AllocationResult
│   ├── utils.py          # Haversine
│   ├── dependensies.py   # Service singleton accessors
│   └── __init__.py       # Contains stale stub (note)
├── seed.py               # Demo dataset
├── requirements.txt
└── README.md
```

## Appendix B — Example allocate contract (as implemented)

```json
{
  "items": [
    { "sku": "PS5", "quantity": 1 },
    { "sku": "HP01", "quantity": 2 }
  ],
  "latitude": 35.6892,
  "longitude": 51.3890,
  "priority": "fastest"
}
```

---

*Document generated from repository analysis. Claims marked “Not found in the current repository” were verified against the file set present at analysis time.*
