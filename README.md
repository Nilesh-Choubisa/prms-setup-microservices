## Property Rent Management Microservices (TypeScript / Node.js)

This repository contains a **modular microservice-based backend** for a property rent management system, built with **TypeScript**, **Node.js**, **Express**, **TypeORM**, and **MySQL**.

Microservices:

- **Auth Service**: User signup/login, roles (`admin`, `landlord`, `tenant`), JWT authentication
- **Tenant Service**: CRUD operations for tenants
- **Contract Service**: Create, update, terminate rental contracts
- **Invoice Service**: Generate, list, and track invoices
- **Payment Service**: Record and reconcile payments

Each service:

- Is written in **TypeScript** with **Express**
- Uses **TypeORM** and **MySQL**
- Exposes **REST APIs** with basic validation and centralized error handling
- Uses **environment variables** for configuration
- Ships with a **Dockerfile**
- Has **Kubernetes** Deployment + Service manifests

---

### Tech Stack

- **Runtime**: Node.js (TypeScript)
- **Framework**: Express
- **ORM**: TypeORM
- **Database**: MySQL (external/local/remote, not Dockerized)
- **Auth**: JWT (HS256) with role-based users
- **Containerization**: Docker
- **Orchestration**: Kubernetes
- **Dev Workflow**: Skaffold (`skaffold dev`) with file sync and live reload inside containers

---

### Project Structure

```text
.
├─ services/
│  ├─ auth-service/
│  │  ├─ src/
│  │  ├─ package.json
│  │  ├─ tsconfig.json
│  │  └─ Dockerfile
│  ├─ tenant-service/
│  ├─ contract-service/
│  ├─ invoice-service/
│  └─ payment-service/
├─ k8s/
│  ├─ auth.yaml
│  ├─ tenant.yaml
│  ├─ contract.yaml
│  ├─ invoice.yaml
│  └─ payment.yaml
└─ skaffold.yaml
```

---

### 1. Environment Configuration & MySQL

All services use the same environment variable names for database access:

- `MYSQL_USER=fuelsense_user`
- `MYSQL_PASSWORD=P%40%24fefdefefe%24word%40123%21`
- `MYSQL_HOST=flefewfetsenefefese-uat-db.cxso8a2oes25.ap-south-1.rds.amazonaws.com`
- `MYSQL_PORT=3306`
- `MYSQL_DB=fuelsense`

Additional common environment variables:

- `JWT_SECRET` (for Auth and any service verifying JWT)
- `PORT` (port inside the container; each service uses a different default)

Each service includes a `.env.example`. To configure locally:

1. **Create a `.env` file** per service (next to its `package.json`), e.g. `services/auth-service/.env`:

   ```env
   PORT=3001
   MYSQL_USER=fuelsense_user
   MYSQL_PASSWORD=P%40%24fefdefefe%24word%40123%21
   MYSQL_HOST=flefewfetsenefefese-uat-db.cxso8a2oes25.ap-south-1.rds.amazonaws.com
   MYSQL_PORT=3306
   MYSQL_DB=fuelsense
   JWT_SECRET=super-secret-change-me
   ```

2. Repeat with appropriate `PORT` for each service:

   - Auth: `3001`
   - Tenant: `3002`
   - Contract: `3003`
   - Invoice: `3004`
   - Payment: `3005`

3. Make sure your MySQL server:

   - Is reachable from your Kubernetes cluster / local machine
   - Has the `fuelsense` database created
   - Has a user `fuelsense_user` with the password and privileges on `fuelsense`

> **Note**: For production, move DB credentials and JWT secrets into **Kubernetes Secrets** rather than plain env in manifests.

---

### 2. Local Development Without Kubernetes

You can run any service directly on your machine.

From the repository root:

```bash
cd services/auth-service
npm install
cp .env.example .env   # then edit if needed
npm run dev            # starts the Auth service in watch mode
```

Repeat for other services (changing the folder).

Available scripts (per service):

- `npm run dev` – Start in dev mode with `ts-node-dev` (auto-reload)
- `npm run build` – Compile TypeScript to `dist`
- `npm start` – Run compiled JS (`dist/index.js`)

---

### 3. Running with Docker Only (Optional)

From a service folder, e.g. `services/auth-service`:

```bash
docker build -t auth-service .
docker run --env-file .env -p 3001:3001 auth-service
```

Each Dockerfile:

- Installs dependencies
- Copies source files and `tsconfig.json`
- Runs the service in **dev/watch mode** by default (`npm run dev`)

For production, you may want to:

- Change the Docker `CMD` to use `npm run build && npm start`, or
- Use a multi-stage Dockerfile that builds and runs from `dist/`

---

### 4. Kubernetes & Skaffold

#### Prerequisites

- A working Kubernetes cluster (Docker Desktop, Minikube, KinD, etc.)
- `kubectl` configured to point at that cluster
- `skaffold` installed

#### Quick Start with Skaffold

From the repository root:

```bash
skaffold dev
```

What this does:

- Builds Docker images for each microservice
- Applies manifests from `k8s/*.yaml`
- Syncs local `src/**/*.ts` into running containers for **live reload**
- Tails logs for all services

Services are exposed inside the cluster as `ClusterIP` services:

- `auth-service` on port `3001`
- `tenant-service` on port `3002`
- `contract-service` on port `3003`
- `invoice-service` on port `3004`
- `payment-service` on port `3005`

The `skaffold.yaml` also includes `portForward` rules so that services are reachable from your host:

- `http://localhost:3001` → Auth
- `http://localhost:3002` → Tenant
- `http://localhost:3003` → Contract
- `http://localhost:3004` → Invoice
- `http://localhost:3005` → Payment

> **Note**: The MySQL instance is expected to be reachable from each Pod using the `MYSQL_HOST` value. Ensure firewall/security group rules allow connections from your cluster.

---

### 5. REST APIs (High-Level)

#### Auth Service (`/api/auth`)

- `POST /signup`
  - Body: `{ email, password, role }`
  - Roles: `admin`, `landlord`, `tenant`
  - Creates a new user with hashed password
- `POST /login`
  - Body: `{ email, password }`
  - Returns `{ token, user }` on success
- `GET /me`
  - Requires `Authorization: Bearer <token>`
  - Returns the decoded user profile

#### Tenant Service (`/api/tenants`)

- `POST /`
  - Create a tenant (basic info like name, email, phone)
- `GET /`
  - List tenants
- `GET /:id`
  - Get tenant by ID
- `PUT /:id`
  - Update tenant
- `DELETE /:id`
  - Delete tenant (soft delete flag in entity)

#### Contract Service (`/api/contracts`)

- `POST /`
  - Create a rental contract (tenantId, propertyAddress, dates, rentAmount, etc.)
- `GET /`
  - List contracts
- `GET /:id`
  - Get contract by ID
- `PUT /:id`
  - Update contract
- `POST /:id/terminate`
  - Mark contract as terminated

#### Invoice Service (`/api/invoices`)

- `POST /generate`
  - Generate invoice(s) for a contract and billing period
- `GET /`
  - List invoices, optional filters by contract, status
- `GET /:id`
  - Get invoice details
- `PATCH /:id/status`
  - Update invoice status (e.g. `PAID`, `OVERDUE`)

#### Payment Service (`/api/payments`)

- `POST /`
  - Record a payment against an invoice
- `GET /`
  - List payments
- `GET /:id`
  - Get payment by ID
- `POST /:id/reconcile`
  - Reconcile a payment (updates related invoice status)

> All services include basic request validation and centralized error handling. Auth tokens can be verified in downstream services using a shared `JWT_SECRET` configured via environment variables.

---

### 6. Testing APIs Locally

Once services are running (via `npm run dev` or `skaffold dev`), you can use `curl`, Postman, or any API client.

#### Example: Signup & Login

```bash
# Signup
curl -X POST http://localhost:3001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "Password123!", "role": "admin"}'

# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "Password123!"}'
```

Copy the `token` from the login response and use it in subsequent requests:

```bash
curl http://localhost:3002/api/tenants \
  -H "Authorization: Bearer <TOKEN_FROM_LOGIN>"
```

---

### 7. Production Notes

- Replace in-manifest credentials with **Kubernetes Secrets**
- Use a **dedicated MySQL instance per environment** (dev / staging / prod)
- Review and harden:
  - Password policies and hashing parameters (`bcrypt` rounds)
  - JWT expiration and refresh token strategy
  - Input validation rules
- Add observability:
  - Central logging (ELK, Loki, etc.)
  - Metrics (Prometheus / Grafana)
  - Distributed tracing if you add more cross-service calls

This scaffold is intended to be a **clean, extensible starting point** for a production-ready, modular microservice architecture.

