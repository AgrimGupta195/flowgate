# FlowGate 🚀

**FlowGate** is a scalable, resilient microservices ecosystem featuring an intelligent API Gateway, domain-driven microservices, event-driven asynchronous messaging, and a modern frontend dashboard.

---

## 📌 System Architecture

FlowGate serves as the unified entry point for clients, handling HTTP request routing, correlation IDs, structured logging, JWT authentication, distributed rate limiting, and circuit breaking before proxying traffic to backend microservices.

```
                            ┌────────────────────────┐
                            │  React Client / Admin  │
                            │      (Vite + TS)       │
                            └───────────┬────────────┘
                                        │ HTTP Requests
                                        ▼
                            ┌────────────────────────┐
                            │    FlowGate Gateway    │ (Port 3000)
                            │     (/api/v1/...)      │
                            └───────────┬────────────┘
                                        │
           ┌────────────────────────────┼────────────────────────────┐
           │ Rate Limiting, Correlation │ Circuit Breaking, Proxying │
           ▼                            ▼                            ▼
  ┌──────────────────┐        ┌──────────────────┐         ┌──────────────────┐
  │   Auth Service   │        │ Product Service  │         │  Order Service   │
  │   (Port 3001)    │        │   (Port 3002)    │         │   (Port 3003)    │
  └────────┬─────────┘        └────────┬─────────┘         └────────┬─────────┘
           │                           │                            │
      ┌────┴─────┐                     │                            │
      │          ▼                     ▼                            ▼
      │   ┌───────────────┐     ┌───────────────┐            ┌───────────────┐
      │   │  PostgreSQL   │     │  PostgreSQL   │            │  PostgreSQL   │
      │   │   (authdb)    │     │  (productdb)  │            │   (orderdb)   │
      │   └───────────────┘     └───────────────┘            └───────────────┘
      ▼
┌──────────────┐
│    Redis     │  (OTP state, Refresh tokens, Gateway rate limiting)
└──────────────┘
      │
      │ Event Publishing
      ▼
┌──────────────┐
│   RabbitMQ   │  (Topic exchange: flowgate.events)
└──────┬───────┘
       │
       │ Consume: otp.email.queue / order.email.queue
       ▼
┌─────────────────────────┐
│  Notification Service   │
│  (Retry & DLQ Handling) │
└──────────┬──────────────┘
           │
           ▼
┌─────────────────────────┐
│    SMTP Email Server    │
│  (OTP & Confirmations)  │
└─────────────────────────┘
```

---

## 🛠️ Microservices & Components

### 1. **API Gateway (`gateway/`) — Port 3000**
- **Framework**: NestJS with strict TypeScript configuration.
- **Routing & Proxying**: Seamlessly proxies routes:
  - `/api/v1/auth/*` ➔ Auth Service
  - `/api/v1/products/*` ➔ Product Service
  - `/api/v1/orders/*` ➔ Order Service
- **Resilience & Circuit Breaking**:
  - Outbound proxy calls are guarded by a Circuit Breaker (threshold: 5 errors, reset: 10s) to prevent cascading failures.
- **Rate Limiting**:
  - Redis-backed sliding window rate limiter (default: 100 requests/minute per client).
- **Security & Headers**:
  - Hardened with **Helmet**, request ID injection (`X-Request-ID`), and environment-driven CORS configuration.
- **Observability**:
  - Structured JSON logging using `nestjs-pino`.

### 2. **Auth Microservice (`services/auth-service/`) — Port 3001**
- **Identity & Security**:
  - User registration and login with **Argon2** password hashing.
  - JWT Access Token (15m) + Refresh Token (7d) generation.
  - Refresh token rotation with cryptographic revocation.
- **OTP Verification Flow**:
  - Generates secure random 6-digit verification codes.
  - Stores argon2-hashed OTPs in Redis with TTL (5 minutes) and 60s cooldown.
  - Publishes `OTP_EMAIL_REQUESTED` events asynchronously to RabbitMQ.
- **Persistence**: PostgreSQL (`authdb`) managed via **Prisma ORM**.

### 3. **Notification Microservice (`services/notification-service/`)**
- **Asynchronous Event Processing**:
  - Listens to RabbitMQ topic exchange `flowgate.events` (`otp.email` routing key).
  - Handles automated email delivery for verification OTPs and order confirmations.
- **Resilience & Retry Architecture**:
  - Exponential retry queues (`otp.retry.5s`, `otp.retry.30s`, `otp.retry.2m`).
  - Dead Letter Queue (`otp.dlq` via `flowgate.dlx`) for unrecoverable errors.
  - Redis idempotency guards (`processed:otp:<messageId>`) to prevent duplicate email dispatch.

### 4. **Product Microservice (`services/product-service/`) — Port 3002**
- **Product Catalog Management**:
  - Full CRUD API for products and categories.
  - Cloudinary asset integration for high-performance media uploads.
- **Persistence**: Dedicated PostgreSQL database (`productdb`) with Prisma ORM.

### 5. **Order Microservice (`services/order-service/`) — Port 3003**
- **Order Lifecycle**:
  - Creation, tracking, and management of user orders.
  - Publishes order events to RabbitMQ for notification and downstream processing.
- **Persistence**: Dedicated PostgreSQL database (`orderdb`) with Prisma ORM.

### 6. **Frontend Client (`frontend/`)**
- **Stack**: React, TypeScript, Vite, Tailwind CSS.
- **Features**: Authentication views (Signup, OTP verification, Login), product browsing, and order tracking.

---

## 📁 Project Directory Structure

```text
FlowGate/
├── gateway/                        # API Gateway (Port 3000)
├── frontend/                       # React / Vite Client Application
├── services/
│   ├── auth-service/               # Auth Microservice (Port 3001)
│   ├── product-service/            # Product Microservice (Port 3002)
│   ├── order-service/              # Order Microservice (Port 3003)
│   └── notification-service/       # Notification Microservice (RabbitMQ + SMTP)
├── docker-compose.yml              # Complete container orchestration
├── .gitignore                      # Workspace Git rules
└── README.md                       # Documentation
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [Docker](https://www.docker.com/) & Docker Compose

### 1. Clone the Repository
```bash
git clone https://github.com/AgrimGupta195/flowgate.git
cd flowgate
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` in each service that requires configuration:

```bash
# Gateway
cp gateway/.env.example gateway/.env

# Auth Service
cp services/auth-service/.env.example services/auth-service/.env

# Notification Service (Configure your SMTP details here)
cp services/notification-service/.env.example services/notification-service/.env

# Product Service
cp services/product-service/.env.example services/product-service/.env

# Order Service
cp services/order-service/.env.example services/order-service/.env
```

> **Note on Email OTP**: In `services/notification-service/.env`, configure your `SMTP_USER` and `SMTP_PASSWORD` (use a 16-character Google App Password if using Gmail) to enable OTP emails.

### 3. Launch via Docker Compose (Recommended)
Run all services and infrastructure (PostgreSQL databases, Redis, RabbitMQ, Gateway, and Microservices):

```bash
docker compose up -d --build
```

To verify all containers are healthy:
```bash
docker compose ps
```

### 4. Running Microservices Locally (Development Mode)
Alternatively, you can run databases and brokers in Docker while running services locally:

```bash
# Start DBs, Redis, and RabbitMQ
docker compose up -d auth-db product-db order-db redis rabbitmq

# Auth Service
cd services/auth-service
npm install
npx prisma migrate dev
npm run start:dev

# Notification Service
cd services/notification-service
npm install
npm run start:dev

# Gateway
cd gateway
npm install
npm run start:dev

# Frontend
cd frontend
npm install
npm run dev
```

---

## 📡 Key API Routes (via Gateway `http://localhost:3000`)

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/signup` | Register new account & trigger email OTP | No |
| `POST` | `/api/v1/auth/verify-email` | Verify registration OTP | No |
| `POST` | `/api/v1/auth/login` | Authenticate & receive token pair | No |
| `POST` | `/api/v1/auth/refresh` | Rotate refresh token | Yes |
| `GET`  | `/api/v1/products` | List catalog products | No |
| `POST` | `/api/v1/products` | Create product (with image upload) | Yes |
| `GET`  | `/api/v1/orders` | List user orders | Yes |
| `POST` | `/api/v1/orders` | Place a new order | Yes |

---

## 🗺️ Roadmap & Features
- [x] **API Gateway**: Reverse proxying, rate limiting, and circuit breaking.
- [x] **Secure Auth**: Argon2 password hashing, JWT token rotation, and email OTP verification.
- [x] **Event-Driven Architecture**: RabbitMQ asynchronous messaging with retry queues and DLQ.
- [x] **Isolated Databases**: Database-per-service pattern using PostgreSQL and Prisma.
- [x] **Observability**: Pino structured logging and correlation IDs across all hops.
- [ ] **Service Discovery & Load Balancing**: Dynamic discovery for horizontal scaling.
- [ ] **Automated CI/CD**: GitHub Actions workflows for continuous integration and automated testing.
