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
                             │ Request Correlation (X-Request-ID)
                             ▼
        ┌────────────────────┼────────────────────┐
        ▼                    ▼                    ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│ Product Svc   │    │   Auth Svc    │    │ Notification  │
│ (Port 3001)   │    │ (Port 3002)   │    │   Service     │
└───────┬───────┘    └───────┬───────┘    └───────┬───────┘
        │                    │                    │
        ▼                    ▼                    ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│  PostgreSQL   │    │  PostgreSQL   │    │   RabbitMQ    │
│ (product_db)  │    │  (auth_db)    │    │               │
└───────────────┘    └───────────────┘    └───────────────┘
```

---

## ✅ Progress & What Has Been Implemented Till Now

### 1. **API Gateway (`gateway/`)**
- **Framework & Setup**: Built with NestJS and running on **Port 3000**.
- **Request Routing & Proxying**:
  - Exposes endpoint `/api/v1/products` (and more to be added).
  - Proxies requests downstream via NestJS `HttpService` (`@nestjs/axios`).
- **Distributed Request Tracing**:
  - Implemented `RequestIdMiddleware` which inspects or generates a unique UUID (`x-request-id`) for incoming requests.
- **Structured Observability**:
  - Integrated `nestjs-pino` Logger for fast, structured JSON logging.
- **Rate Limiting**:
  - Implemented Redis-backed Fixed Window rate limiting (default 100 req/min).
  - Client identification via JWT User ID with IP fallback and fail-open resilience.

### 2. **Product Microservice (`services/product-service/`)**
- **Framework & Setup**: Built with NestJS and running on **Port 3001**.
- **Domain API Endpoints**:
  - CRUD operations for products (`GET`, `POST`, `GET /:id`).
- **Cloudinary Integration**:
  - Integrated Cloudinary for uploading and serving product images.
- **Database & Persistence**:
  - Integrated **Prisma ORM** connected to a PostgreSQL database (`product_db`).
  - Added support for product images in the Prisma schema and applied database migrations.
- **Request Tracing**:
  - Shared `RequestIdMiddleware` to parse and log correlation IDs across microservice calls.

### 3. **Auth Microservice (`services/auth-service/`)**
- **Authentication**: Dedicated microservice for handling user authentication and token generation.
- **Database**: Connected to its own separate PostgreSQL database (`auth_db`).

### 4. **Notification Microservice (`services/notification-service/`)**
- **Event-Driven Architecture**: Uses RabbitMQ for asynchronous event messaging and sending notifications securely and decoupled from the main request lifecycle.

### 5. **Containerized Infrastructure (`docker-compose.yml`)**
- **PostgreSQL**: Configured dual PostgreSQL containers (`flowgate-postgres-product` and `flowgate-postgres-auth`).
- **Redis**: Added Redis for caching and rapid state storage.
- **RabbitMQ**: Integrated RabbitMQ (`flowgate-rabbitmq`) for message brokering between services.
- **Volumes**: Configured persistent Docker volumes for databases, Redis, and RabbitMQ.

---

## 📁 Repository Directory Structure

```
FlowGate/
├── gateway/                        # API Gateway Service (Port 3000)
├── services/
│   ├── auth-service/               # Auth Microservice
│   ├── notification-service/       # Notification Microservice (RabbitMQ)
│   └── product-service/            # Product Microservice (Port 3001)
├── docker-compose.yml              # PostgreSQL, Redis, and RabbitMQ infrastructure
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

### 2. Start Infrastructure
Start the required PostgreSQL, Redis, and RabbitMQ containers:
```bash
docker compose up -d
```

### 3. Setup & Start Microservices
Run the setup for Product, Auth, and Notification services. For example, for Product Service:
```bash
cd services/product-service
npm install
npx prisma migrate dev
npm run start:dev
```
*(Repeat the setup process for the `auth-service` and `notification-service` as needed)*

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
- [ ] **Service Discovery & Dynamic Configuration**: Load balancing across multiple microservice instances.
- [ ] **Resilience & Circuit Breaking**: Implement timeouts and fallback strategies for downstream services.
- [ ] **Additional Services**: Build out the Order Service.
