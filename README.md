# FlowGate 🚀

**FlowGate** is an API Gateway that sits in front of multiple microservices and manages how clients securely and reliably communicate with those services.

---

## 📌 Architecture Overview

FlowGate serves as the single entry point for clients, routing HTTP traffic to underlying domain microservices while handling request correlation, structured logging, and system observability.

```
                  ┌──────────────────────┐
                  │    Client / App      │
                  └──────────┬───────────┘
                             │ HTTP Requests
                             ▼
                  ┌──────────────────────┐
                  │   FlowGate Gateway   │ (Port 3000)
                  │ (/api/v1/products)  │
                  └──────────┬───────────┘
                             │ Request Correlation (X-Request-ID)
                             ▼
                  ┌──────────────────────┐
                  │   Product Service    │ (Port 3001)
                  │    (/products)       │
                  └──────────┬───────────┘
                             │ Prisma ORM
                             ▼
                  ┌──────────────────────┐
                  │  PostgreSQL Database │ (Port 5432)
                  └──────────────────────┘
```

---

## ✅ Progress & What Has Been Implemented Till Now

### 1. **API Gateway (`gateway/`)**
- **Framework & Setup**: Built with NestJS and running on **Port 3000**.
- **Request Routing & Proxying**:
  - Exposes endpoint `/api/v1/products`.
  - Proxies requests downstream to the **Product Service** (`http://localhost:3001/products`) via NestJS `HttpService` (`@nestjs/axios`).
- **Distributed Request Tracing**:
  - Implemented `RequestIdMiddleware` which inspects or generates a unique UUID (`x-request-id`) for incoming requests.
  - Automatically attaches the `X-Request-ID` header to downstream microservice calls and client HTTP response headers for end-to-end request correlation.
- **Structured Observability**:
  - Integrated `nestjs-pino` Logger for fast, structured JSON logging correlated with request IDs.

### 2. **Product Microservice (`services/product-service/`)**
- **Framework & Setup**: Built with NestJS and running on **Port 3001**.
- **Domain API Endpoints**:
  - `GET /products`: Fetches all products ordered by creation date (`createdAt: desc`).
  - `GET /products/:id`: Fetches single product details by UUID.
  - `POST /products`: Creates a new product record (`name`, `description`, `price`, `category`, `stock`).
- **Database & Persistence**:
  - Integrated **Prisma ORM** connected to a PostgreSQL database.
  - **Prisma Schema (`schema.prisma`)**: Defined `Product` model schema (`id`, `name`, `description`, `price`, `category`, `stock`, `createdAt`, `updatedAt`).
  - **Database Migration**: Created initial migration `20260823225839_create_product`.
- **Request Tracing Middleware**:
  - Shared `RequestIdMiddleware` to parse and log correlation IDs across microservice calls.

### 3. **Containerized Infrastructure (`docker-compose.yml`)**
- **PostgreSQL 16 Service**: Configured container `flowgate-postgres-product` running on port `5432`.
- **Database**: Dedicated `product_db` instance with persistent Docker volume storage (`product_postgres_data`).

### 4. **Workspace & Tooling Fixes**
- **Repository Structure**: Structured monorepo layout separating `gateway/`, `services/product-service/`, and container infrastructure.
- **Git Hygiene (`.gitignore`)**: Fixed `.gitignore` rules to recursively exclude `node_modules/`, `dist/`, `.env*` files, logs, and database files across all microservice directories.

---

## 📁 Repository Directory Structure

```
FlowGate/
├── gateway/                        # API Gateway Service (NestJS - Port 3000)
│   ├── src/
│   │   ├── middleware/             # Request ID correlation middleware
│   │   ├── products/               # Product gateway controller & proxy service
│   │   ├── app.module.ts           # Module configuration & Pino logger
│   │   └── main.ts
│   └── package.json
├── services/
│   └── product-service/            # Product Microservice (NestJS - Port 3001)
│       ├── prisma/                 # Database schema & migrations
│       ├── src/
│       │   ├── database/           # Prisma service integration
│       │   ├── products/           # Product controller & business logic
│       │   └── main.ts
│       └── package.json
├── docker-compose.yml              # PostgreSQL development container
├── .gitignore                      # Workspace Git ignore rules
└── README.md                       # Main documentation
```

---

## 🛠️ API Routing Table

| Service | Public Gateway Route | Downstream Target Route | Method | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Product** | `/api/v1/products` | `http://localhost:3001/products` | `GET` | List all products |
| **Product** | Direct Service Access | `http://localhost:3001/products/:id` | `GET` | Get product details by ID |
| **Product** | Direct Service Access | `http://localhost:3001/products` | `POST` | Create a new product |

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- [Docker](https://www.docker.com/) & Docker Compose
- npm or pnpm

### 1. Clone & Setup Environment
```bash
git clone https://github.com/AgrimGupta195/flowgate.git
cd flowgate
```

### 2. Start Database Infrastructure
Start the PostgreSQL container for Product Service:
```bash
docker compose up -d
```

### 3. Setup & Start Product Microservice
```bash
cd services/product-service
npm install

# Run database migrations
npx prisma migrate dev

# Start in development mode (Port 3001)
npm run start:dev
```

### 4. Setup & Start FlowGate Gateway
In a new terminal window:
```bash
cd gateway
npm install

# Start in development mode (Port 3000)
npm run start:dev
```

---

## 🧪 Testing the Setup

### Fetch Products via API Gateway
```bash
curl -X GET http://localhost:3000/api/v1/products \
  -H "x-request-id: custom-trace-id-123"
```
*Note: The response will include the `X-Request-ID: custom-trace-id-123` header returned from the API Gateway.*

### Create a Product directly on Product Service
```bash
curl -X POST http://localhost:3001/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mechanical Keyboard",
    "description": "RGB Wireless Mechanical Keyboard",
    "price": 99,
    "category": "Peripherals",
    "stock": 50
  }'
```

---

## 🗺️ Roadmap & Next Steps
- [ ] **Authentication & Security**: Add JWT token verification and API key validation at Gateway level.
- [ ] **Rate Limiting & Throttling**: Protect backend microservices from traffic spikes.
- [ ] **Service Discovery & Dynamic Configuration**: Load balancing across multiple microservice instances.
- [ ] **Resilience & Circuit Breaking**: Implement timeouts and fallback strategies for downstream services.
- [ ] **Additional Services**: Add User Service, Auth Service, and Order Service.

