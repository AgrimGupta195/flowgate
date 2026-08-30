# FlowGate 🚀

**FlowGate** is an API Gateway that sits in front of multiple microservices and manages how clients securely and reliably communicate with those services.

---

## 📌 Architecture Overview

FlowGate serves as the single entry point for clients, routing HTTP traffic to underlying domain microservices while handling request correlation, structured logging, system observability, authentication, and asynchronous event notifications.

```
                  ┌──────────────────────┐
                  │    Client / App      │
                  └──────────┬───────────┘
                             │ HTTP Requests
                             ▼
                  ┌──────────────────────┐
                  │   FlowGate Gateway   │ (Port 3000)
                  │ (/api/v1/...)        │
                  └──────────┬───────────┘
                             │ Request Correlation, Rate Limiting, Auth, Circuit Breaking
                             ▼
        ┌────────────────────┼──────────────────────────────┐
        ▼                    ▼              ▼               ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐ ┌───────────────┐
│   Auth Svc    │    │ Product Svc   │    │  Order Svc    │ │ Notification  │
│ (Port 3001)   │    │ (Port 3002)   │    │ (Port 3003)   │ │   Service     │
└───────┬───────┘    └───────┬───────┘    └───────┬───────┘ └───────┬───────┘
        │                    │                    │                 │
        ▼                    ▼                    ▼                 ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐ ┌───────────────┐
│  PostgreSQL   │    │  PostgreSQL   │    │  PostgreSQL   │ │   RabbitMQ    │
│  (auth_db)    │    │ (product_db)  │    │  (order_db)   │ │               │
└───────────────┘    └───────────────┘    └───────────────┘ └───────────────┘
```

---

## ✅ Progress & What Has Been Implemented Till Now

### 1. **API Gateway (`gateway/`)**
- **Framework & Setup**: Built with NestJS and running on **Port 3000**.
- **Security**: Hardened with **Helmet** (XSS protection, no-sniff, etc.) and environment-driven **CORS**.
- **Request Routing & Proxying**:
  - Fully proxies Auth (`/api/v1/auth/*`), Products (`/api/v1/products`), and Orders (`/api/v1/orders`).
  - Utilizes a robust `HttpClientService` built on native `fetch` with strict timeout controls.
- **Resilience & Circuit Breaking**:
  - Outbound proxy calls are wrapped in a **Circuit Breaker** (Threshold: 5, Reset: 10s) to prevent cascading failures and immediately shed load when a downstream service dies.
- **Distributed Request Tracing**:
  - Implemented `RequestIdMiddleware` which inspects or generates a unique UUID (`X-Request-ID`) for incoming requests.
- **Structured Observability**:
  - Integrated `nestjs-pino` Logger for fast, structured JSON logging.
- **Rate Limiting**:
  - Implemented Redis-backed Fixed Window rate limiting (default 100 req/min).
  - Client identification via JWT User ID with IP fallback and fail-open resilience.
- **Authentication**:
  - JWT verification middleware restricts access to protected endpoints directly at the gateway layer.

### 2. **Product Microservice (`services/product-service/`)**
- **Framework & Setup**: Built with NestJS and running on **Port 3002**.
- **Domain API Endpoints**:
  - CRUD operations for products (`GET`, `POST`, `GET /:id`).
- **Cloudinary Integration**:
  - Integrated Cloudinary for uploading and serving product images.
- **Database & Persistence**:
  - Integrated **Prisma ORM** connected to a PostgreSQL database (`product_db`).
  - Extensive unit testing across core business logic services.

### 3. **Auth Microservice (`services/auth-service/`)**
- **Authentication**: Dedicated microservice for handling user authentication, Argon2 password hashing, JWT pairs, and refresh token rotation.
- **Database**: Connected to its own separate PostgreSQL database (`auth_db`).
- **Quality**: Features 100% test coverage for `AuthService`, `TokensService`, and `UsersService`.

### 4. **Notification Microservice (`services/notification-service/`)**
- **Event-Driven Architecture**: Uses RabbitMQ for asynchronous event messaging (like email OTP verification), decoupling notifications from the main HTTP request lifecycle.

### 5. **Containerized Infrastructure (`docker-compose.yml`)**
- **PostgreSQL**: Configured isolated PostgreSQL containers for each microservice.
- **Redis**: Added Redis for caching, rate limiting, and rapid state storage.
- **RabbitMQ**: Integrated RabbitMQ (`flowgate-rabbitmq`) for message brokering between services.
- **Volumes**: Configured persistent Docker volumes for databases, Redis, and RabbitMQ.

---

## 📁 Repository Directory Structure

```text
FlowGate/
├── gateway/                        # API Gateway Service (Port 3000)
├── services/
│   ├── auth-service/               # Auth Microservice (Port 3001)
│   ├── product-service/            # Product Microservice (Port 3002)
│   ├── order-service/              # Order Microservice (Port 3003)
│   └── notification-service/       # Notification Microservice
├── docker-compose.yml              # Database, Redis, and RabbitMQ infrastructure
├── .gitignore                      # Workspace Git ignore rules
└── README.md                       # Main documentation
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Docker](https://www.docker.com/) & Docker Compose

### 1. Clone & Setup Environment
```bash
git clone https://github.com/AgrimGupta195/flowgate.git
cd flowgate
```
*(Make sure to copy the `.env.example` to `.env` in all service directories and fill them with valid credentials!)*

### 2. Start Infrastructure
Start the required PostgreSQL, Redis, and RabbitMQ containers:
```bash
docker compose up -d
```

### 3. Setup & Start Microservices
Run the setup for Product, Auth, and Order services. For example, for Product Service:
```bash
cd services/product-service
npm install
npx prisma migrate dev
npm run start:dev
```
*(Repeat the setup process for the `auth-service`, `order-service` and `notification-service` as needed)*

### 4. Setup & Start FlowGate Gateway
In a new terminal window:
```bash
cd gateway
npm install
npm run start:dev
```

---

## 🗺️ Roadmap & Next Steps
- [x] **Rate Limiting & Throttling**: Protect backend microservices from traffic spikes.
- [x] **Resilience & Circuit Breaking**: Implemented timeouts and fail-fast fallback strategies for downstream services.
- [x] **Testing**: Extensive unit testing across the gateway, auth, and product services.
- [ ] **Feature Expansion**: Build out the business logic for the Order Service.
- [ ] **API Design**: Implement pagination and filtering for Products.
- [ ] **Service Discovery**: Load balancing across multiple microservice instances.
- [ ] **CI/CD**: Build GitHub actions pipelines for automated testing.
