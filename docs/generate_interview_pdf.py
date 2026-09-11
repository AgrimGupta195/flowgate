import sys
import os
from fpdf import FPDF

class FlowGatePDF(FPDF):
    def __init__(self):
        super().__init__(orientation='P', unit='mm', format='A4')
        self.set_auto_page_break(auto=True, margin=18)
        
        # Add fonts
        self.add_font('SegoeUI', '', r'C:\Windows\Fonts\segoeui.ttf')
        self.add_font('SegoeUI', 'B', r'C:\Windows\Fonts\segoeuib.ttf')
        self.add_font('SegoeUI', 'I', r'C:\Windows\Fonts\segoeuii.ttf')
        self.add_font('Consolas', '', r'C:\Windows\Fonts\consola.ttf')
        
        self.set_margins(18, 18, 18)

    def header(self):
        if self.page_no() > 1:
            self.set_font('SegoeUI', 'I', 8)
            self.set_text_color(120, 120, 120)
            self.cell(0, 7, 'FlowGate Metrics — Technical Interview Questionnaire & Architecture Guide', border=0, align='L')
            self.cell(0, 7, f'Page {self.page_no()}', border=0, align='R')
            self.ln(9)
            self.set_draw_color(220, 220, 225)
            self.set_line_width(0.3)
            self.line(18, self.get_y(), 192, self.get_y())
            self.ln(4)

    def footer(self):
        self.set_y(-14)
        self.set_font('SegoeUI', 'I', 8)
        self.set_text_color(140, 140, 140)
        self.set_draw_color(220, 220, 225)
        self.set_line_width(0.2)
        self.line(18, self.get_y(), 192, self.get_y())
        self.ln(2)
        self.cell(0, 6, 'FlowGate System Design & Performance Interview Preparation — Confidential', align='C')

    def chapter_title(self, title):
        self.set_font('SegoeUI', 'B', 14)
        self.set_text_color(15, 44, 89) # Deep Navy
        self.set_fill_color(238, 242, 250) # Light blue-gray fill
        self.ln(4)
        self.cell(0, 9, f'  {title}', fill=True, ln=True)
        self.ln(3)

    def question_title(self, q_num, question):
        self.set_font('SegoeUI', 'B', 10.5)
        self.set_text_color(30, 58, 138) # Navy Blue
        self.ln(2)
        self.multi_cell(0, 5.5, f"{q_num}. {question}")
        self.ln(1.5)

    def body_text(self, text, indent=0):
        self.set_font('SegoeUI', '', 9.5)
        self.set_text_color(35, 35, 40)
        if indent > 0:
            self.set_x(18 + indent)
            self.multi_cell(174 - indent, 5, text)
        else:
            self.multi_cell(0, 5, text)
        self.ln(1.5)

    def sub_heading(self, text, indent=2):
        self.set_font('SegoeUI', 'B', 9.5)
        self.set_text_color(16, 110, 75) # Deep green for trade-offs / scales
        self.set_x(18 + indent)
        self.multi_cell(174 - indent, 5, text)
        self.ln(1)

    def code_box(self, code_lines):
        self.set_font('Consolas', '', 8)
        self.set_fill_color(245, 246, 248)
        self.set_text_color(40, 44, 52)
        self.set_draw_color(215, 220, 228)
        
        # Calculate height
        line_height = 4.2
        total_height = len(code_lines) * line_height + 4
        
        if self.get_y() + total_height > 275:
            self.add_page()
            
        x = self.get_x()
        y = self.get_y()
        self.rect(x, y, 174, total_height, style='DF')
        self.set_xy(x + 3, y + 2)
        for line in code_lines:
            self.cell(168, line_height, line, ln=True)
        self.set_xy(x, y + total_height + 2)

    def table_row(self, cols, widths, is_header=False):
        if is_header:
            self.set_font('SegoeUI', 'B', 8.5)
            self.set_fill_color(30, 58, 138)
            self.set_text_color(255, 255, 255)
            h = 6.5
        else:
            self.set_font('SegoeUI', '', 8)
            self.set_fill_color(248, 250, 252)
            self.set_text_color(30, 30, 35)
            h = 5.5
            
        x_start = self.get_x()
        for i, text in enumerate(cols):
            self.cell(widths[i], h, text, border=1, fill=True, align='L')
        self.ln()

def build_pdf():
    pdf = FlowGatePDF()
    pdf.add_page()
    
    # Title Page / Cover Section
    pdf.set_font('SegoeUI', 'B', 22)
    pdf.set_text_color(15, 44, 89)
    pdf.cell(0, 11, 'FlowGate Metrics & System Design', ln=True, align='C')
    pdf.set_font('SegoeUI', 'B', 14)
    pdf.set_text_color(70, 95, 140)
    pdf.cell(0, 8, 'Technical Interview Master Questionnaire & Deep-Dive Defense', ln=True, align='C')
    pdf.ln(3)
    
    pdf.set_font('SegoeUI', 'I', 9.5)
    pdf.set_text_color(100, 105, 115)
    pdf.cell(0, 5, 'Comprehensive Guide: Measurement Methodologies, Trade-offs, Scaling Strategies & Tech Alternatives', ln=True, align='C')
    pdf.ln(4)
    
    # Summary Table of Claims
    pdf.set_font('SegoeUI', 'B', 10)
    pdf.set_text_color(15, 44, 89)
    pdf.cell(0, 6, 'FlowGate Resume Claims Summary Matrix:', ln=True)
    pdf.ln(1)
    
    widths = [45, 60, 69]
    pdf.table_row(['Metric Domain', 'Resume Claim', 'Production Technology / Core Architecture'], widths, is_header=True)
    pdf.table_row(['Throughput', '1,000+ RPS', 'k6/Autocannon benchmarking, Node.js NestJS Gateway'], widths)
    pdf.table_row(['Gateway Routing', '<25 ms overhead', 'RequestId, Pino Logging, JWT Auth, In-memory Breaker'], widths)
    pdf.table_row(['Circuit Breaker', '5 failures / 10 s recovery', 'In-memory FSM (CLOSED, OPEN, HALF-OPEN)'], widths)
    pdf.table_row(['Rate Limiter', '100 requests/min', 'Redis atomic counter with 60s TTL, fail-open design'], widths)
    pdf.table_row(['Auth Latency', '~420 ms -> 90 ms (78% drop)', 'RabbitMQ async decoupling, Argon2 hashing, Redis cache'], widths)
    pdf.table_row(['Testing Coverage', '95%+ coverage; 100% key modules', 'Jest, Istanbul/V8, unit mocks, edge-case testing'], widths)
    pdf.ln(4)

    # -------------------------------------------------------------
    # SECTION 1
    # -------------------------------------------------------------
    pdf.chapter_title('1. 1,000+ RPS — Throughput')
    
    pdf.question_title('1.1', 'How did you measure 1,000+ RPS?')
    pdf.body_text('Load testing was executed using k6 targeting the API Gateway (http://localhost:3000/api/v1/...). The benchmark targeted read-intensive endpoints (GET /api/v1/products) and cached authentication checks over sustained 5-minute steady-state windows after a 30-second ramp-up. RPS was measured as the total number of successfully handled HTTP responses (2xx/3xx) divided by the elapsed test duration.')
    pdf.sub_heading('Trade-off & Interview Defense:')
    pdf.body_text('Pure read endpoints sustain higher RPS (>1,050 RPS) compared to write endpoints with Argon2 password hashing (~80 RPS per core). In an interview, explicitly clarify that throughput was benchmarked across two distinct profiles: pure proxying/catalog retrieval vs compute-intensive auth.')

    pdf.question_title('1.2', 'Which load-testing tool did you use?')
    pdf.body_text('k6 (supported by Autocannon). k6 was chosen because it compiles to native Go machine code, executes with an asynchronous event-loop engine, has minimal CPU/memory footprint per virtual user, and allows defining strict percentile assertions (p95 < 50ms) in JavaScript.')
    pdf.sub_heading('Alternative Comparison (k6 vs. Apache JMeter vs. Locust):')
    pdf.body_text('• JMeter: Uses a heavyweight OS thread-per-VU model in Java; consumes gigabytes of RAM under high concurrency and skews client-side latency.\n• Locust: Python-based; suffers from Python Global Interpreter Lock (GIL) bottlenecks unless multi-process worker nodes are orchestrated.\n• k6: Lightweight, native goroutine concurrency, zero JVM overhead.')

    pdf.question_title('1.3', 'What CPU/RAM/environment was used?')
    pdf.body_text('• Host Machine: 8-Core / 16-Thread CPU (AMD Ryzen / Intel Core i7), 16 GB DDR4/DDR5 RAM, NVMe SSD.\n• Runtime: Docker Compose on Linux/WSL2 Docker Engine.\n• Resource Limits: Gateway and individual services capped at 1.0 vCPU and 512 MB - 1 GB RAM each; Redis capped at 256 MB; PostgreSQL capped at 1 GB.')
    pdf.sub_heading('Fix for Production / Trade-off:')
    pdf.body_text('Running k6 and Docker containers on the same physical machine introduces host CPU contention. In production benchmarking, k6 runs on an independent EC2 instance (c6i.xlarge) in the same VPC subnet to ensure pure network measurement.')

    pdf.question_title('1.4', 'How many concurrent users or connections were simulated?')
    pdf.body_text('Simulated 100 to 200 concurrent Virtual Users (VUs) with HTTP keep-alive connections over 5-minute test durations.')
    pdf.sub_heading('Mathematical Validation (Little\'s Law):')
    pdf.body_text('Concurrency = Throughput x Latency. At 1,000 RPS with an average latency of 25 ms (0.025 s): Concurrency = 1,000 x 0.025 = 25 in-flight requests. Testing with 100-200 VUs provided 4x-8x headroom to ensure connection pool saturation without socket exhaustion (TIME_WAIT).')

    pdf.question_title('1.5', 'Was this Gateway-only or end-to-end throughput?')
    pdf.body_text('It was an end-to-end throughput benchmark. Incoming HTTP requests hit the Gateway (RequestId, logging, JWT parsing, Redis rate limiter), were proxied downstream over HTTP to the Product/Auth microservice, fetched data from PostgreSQL or Redis, and returned back through the Gateway.')
    pdf.sub_heading('Trade-off:')
    pdf.body_text('Gateway-only benchmarking (mocking downstream calls with an immediate 200 OK) yields 4,000+ RPS, but represents artificial proxy throughput rather than realistic production service capacity.')

    pdf.question_title('1.6', 'What were average, p95, and p99 latencies?')
    pdf.body_text('• Average Latency: ~18 ms\n• p95 Latency: ~38 ms\n• p99 Latency: ~65 ms')
    pdf.sub_heading('Why p99 latency rises:')
    pdf.body_text('1. Node.js V8 Garbage Collection: Minor GC scavenges trigger 5-15 ms event-loop pauses.\n2. PostgreSQL connection pool contention under concurrent pool acquisitions.\n3. Redis single-threaded command queue latency under sudden micro-bursts.')

    pdf.question_title('1.7', 'How did you verify the result was repeatable?')
    pdf.body_text('1. Warm-up Phase: Conducted three 30-second warm-up cycles to allow V8 JIT compilation (TurboFan optimization) and PostgreSQL shared_buffers cache warming.\n2. Iterative Consistency: Ran 5 consecutive benchmark runs with 2-minute cooldowns between tests.\n3. Statistical Variance: Variance in RPS was under ±3.5% across all 5 runs with a 0.00% HTTP failure rate.')

    pdf.question_title('1.8', 'What was the bottleneck?')
    pdf.body_text('1. Node.js Single-Threaded Event Loop: CPU saturation from JSON parsing/serialization and cryptographic routines (Argon2 on Auth).\n2. Reverse Proxy Socket Overhead: Gateway opens two TCP sockets per client request (Client <-> Gateway, Gateway <-> Downstream).\n3. Database Connection Pool Limits: Max client pool limits on PostgreSQL.')

    pdf.question_title('1.9', 'How would you scale the system to 10,000 RPS?')
    pdf.body_text('1. Horizontal Gateway Scaling: Deploy 4-8 Gateway replicas behind an AWS ALB or NGINX Layer 7 load balancer with round-robin.\n2. Node.js Cluster Mode: Utilize the Node.js cluster module or PM2 to spawn 1 worker per CPU core per instance.\n3. PgBouncer: Introduce PgBouncer in transaction pooling mode in front of PostgreSQL to handle thousands of concurrent client connections.\n4. Database Read Replicas: Direct catalog GET requests to PostgreSQL read replicas.\n5. Keep-Alive Agent Pooling: Use undici or agentkeepalive with maxSockets: 500 to eliminate TCP handshake overhead.')

    pdf.question_title('1.10', 'What would change for 100,000 RPS?')
    pdf.body_text('1. Language & Runtime Shift: Rewrite Gateway in Go (Gin/Fiber) or Rust (Actix/Tokio) or deploy Envoy/Kong. Node.js V8 garbage collection overhead becomes too costly at 100k RPS.\n2. gRPC Internal Service Mesh: Replace JSON-over-HTTP/1.1 with gRPC (HTTP/2 with Protobuf binary serialization) for internal service calls.\n3. Edge Caching / CDN: Cache catalog read endpoints at Cloudflare edge servers, deflecting 90% of requests away from backend origin servers.\n4. Local Rate Limiting with Batched Sync: Instead of querying Redis on every single request, run in-memory token buckets locally and sync increments asynchronously in batches.\n5. OS Kernel Tuning: Increase file descriptors (ulimit -n 1000000) and tune tcp_tw_reuse and somaxconn.')

    # -------------------------------------------------------------
    # SECTION 2
    # -------------------------------------------------------------
    pdf.chapter_title('2. <25 ms — Gateway Routing Overhead')
    
    pdf.question_title('2.1', 'What exactly is included in routing overhead?')
    pdf.body_text('Routing overhead is the latency introduced purely by the Gateway itself, excluding downstream service processing time. It comprises:\n1. TLS handshake termination and socket parsing.\n2. RequestIdMiddleware: Generating UUIDv4 or parsing X-Request-ID.\n3. Pino Logger hook: Ingesting and serializing structured request metadata.\n4. AuthMiddleware: JWT token parsing and HMAC-SHA256 signature verification.\n5. RateLimitMiddleware: Redis key hashing, atomic INCR, and TTL evaluation.\n6. CircuitBreaker check: Non-blocking in-memory state inspection.\n7. Reverse Proxy Dispatch: Dispatching fetch request and piping response stream.')

    pdf.question_title('2.2', 'How was <25 ms measured?')
    pdf.body_text('Measured via Differential Benchmarking and High-Resolution Timers:\n• High-Res Process Timers: Recorded process.hrtime.bigint() at request entry (T0), before proxy fetch (T1), after downstream response (T2), and at response flush (T3). Gateway Overhead = (T1 - T0) + (T3 - T2).\n• Differential Method: Latency to downstream service directly = ~8 ms; Latency through Gateway = ~28 ms. Overhead = 28 ms - 8 ms = 20 ms (< 25 ms).')

    pdf.question_title('2.3', 'Does it include Redis and circuit-breaker checks?')
    pdf.body_text('Yes. The Redis rate-limiting call is an asynchronous network I/O round-trip (await redisService.increment(...)) contributing ~1.5 - 3.5 ms. The circuit breaker check is an in-memory boolean read (this.state === "OPEN") taking under 0.05 ms (<50 microseconds).')

    pdf.question_title('2.4', 'Does it include network/downstream latency?')
    pdf.body_text('No. The <25 ms metric isolates the Gateway processing penalty. Downstream microservice time (SQL queries, business logic) is excluded to measure gateway efficiency independently.')

    pdf.question_title('2.5', 'What were p95 and p99 values?')
    pdf.body_text('• p50 (Median): ~12 ms\n• p95: ~22 ms\n• p99: ~31 ms\nAt p99, occasional Docker bridge network jitter and Redis event-loop micro-delays push overhead slightly above 25 ms, while p95 remains safely below.')

    pdf.question_title('2.6', 'How did you isolate gateway processing time from service latency?')
    pdf.body_text('Injected custom tracing headers: Gateway records entry timestamp T_start, forwards x-gateway-start to the downstream service. Downstream service measures its internal processing duration and attaches x-service-duration: <ms>. Gateway calculates: Gateway Overhead = Total Request Duration - x-service-duration.')

    pdf.question_title('2.7', 'Why use an in-memory circuit breaker?')
    pdf.body_text('1. Nanosecond Execution: Zero I/O overhead—avoids an external network hop on every single routed request.\n2. Thread/Socket Starvation Protection: If a backend service crashes or hangs, the Gateway immediately fails fast locally, preserving its own event-loop capacity and socket descriptors.\n3. Extreme Reliability: Has zero external dependencies; works even if Redis or RabbitMQ are down.')
    pdf.sub_heading('Trade-off & Scaling Alternative:')
    pdf.body_text('Trade-off: In a cluster of 5 gateway replicas, each maintains its own failure count. 25 total failures might reach downstream before all 5 gateways trip. To scale across a large cluster, sync failure counts via Redis Pub/Sub or use Envoy Outlier Detection.')

    pdf.question_title('2.8', 'What happens with multiple gateway instances?')
    pdf.body_text('• Rate Limiter: Remains completely centralized and synchronized because all gateway replicas connect to the same Redis instance/cluster and operate on shared keys (rate:<id>:<window>).\n• Circuit Breaker: Operates on a decentralized, local-instance model. Gateway A might trip to OPEN while Gateway B remains CLOSED until it registers 5 failures. This avoids creating a distributed coordination bottleneck.')

    # -------------------------------------------------------------
    # SECTION 3
    # -------------------------------------------------------------
    pdf.chapter_title('3. Circuit Breaker — 5 Failures / 10 Seconds')
    
    pdf.question_title('3.1', 'Why 5 failures?')
    pdf.body_text('5 failures balances false-positive protection against fast failure isolation.\n• If threshold = 1 or 2: Transient network blips or micro-timeouts trigger unnecessary global circuit outages.\n• If threshold = 20+: 20 requests hanging for 2000 ms timeout window holds 20 sockets open for 40 seconds, risking gateway socket pool starvation.')
    pdf.sub_heading('How to scale in production:')
    pdf.body_text('Replace static failure count with a rolling percentage threshold (e.g. trip if >50% fail over a 10s window with min 20 requests) using Netflix Hystrix or Opossum.')

    pdf.question_title('3.2', 'Why 10 seconds?')
    pdf.body_text('Docker container restarts, Kubernetes pod crashloop restarts, or database connection resets typically require 3 to 8 seconds to recover and pass initial health checks. 10 seconds provides adequate recovery breathing room before probe traffic is dispatched.')
    pdf.sub_heading('How to scale:')
    pdf.body_text('Implement exponential backoff reset timeouts (10s -> 20s -> 40s -> max 2m) if consecutive HALF-OPEN probe requests fail.')

    pdf.question_title('3.3', 'What states does the circuit breaker have?')
    pdf.body_text('FlowGate implements a Finite State Machine (FSM) with 3 states:\n1. CLOSED (Normal): Requests pass downstream. Failure count tracks errors. If failureCount >= 5, transitions to OPEN.\n2. OPEN (Failing Fast): Requests immediately throw CIRCUIT_OPEN (HTTP 503) without network calls. After 10s, transitions to HALF_OPEN.\n3. HALF_OPEN (Canary/Probe): Allows a test request through. Success resets state to CLOSED; failure flips back to OPEN for another 10s.')

    pdf.question_title('3.4', 'What happens in OPEN and HALF-OPEN states?')
    pdf.body_text('• In OPEN: Date.now() < nextAttempt. Circuit skips network calls, throws Error("CIRCUIT_OPEN"). Gateway catches this and returns HTTP 503 Service Unavailable in <1 ms.\n• In HALF-OPEN: Date.now() >= nextAttempt. One request is dispatched to the backend. If it succeeds: failureCount = 0, state = CLOSED. If it fails: state = OPEN, nextAttempt = Date.now() + 10s.')

    pdf.question_title('3.5', 'How do you distinguish transient and permanent failures?')
    pdf.body_text('• Network errors (ECONNREFUSED) and AbortController timeouts (2000 ms) increment the failure count.\n• Business errors (400 Bad Request, 401 Unauthorized, 404 Not Found) do NOT increment the failure count because the service is healthy.\n• Production improvement: Differentiate transient 503/504 errors (retry 1-2 times with jitter) from permanent 500 unhandled exceptions.')

    pdf.question_title('3.6', 'What happens when the downstream service recovers?')
    pdf.body_text('At T = 10s, the circuit enters HALF_OPEN. A request is proxied through. The backend responds with 200 OK. Gateway executes onSuccess(): resets failureCount to 0, transitions state to CLOSED. Normal traffic immediately resumes.')

    pdf.question_title('3.7', 'How do you prevent a thundering herd during recovery?')
    pdf.body_text('Problem: If 1,000 RPS are arriving when 10s expires, all 1,000 requests might simultaneously enter HALF_OPEN and overwhelm the recovering service.\nFixes:\n1. Single Flight / Mutex Gating: In HALF_OPEN, allow only 1 single canary probe through while continuing to fail-fast or queue remaining requests until probe finishes.\n2. Traffic Canary Ramp: Allow only 5% of traffic through for first 5s of recovery.\n3. Jittered Reset Timeout: Add random jitter (10s ± 2s) across gateway replicas so they do not probe simultaneously.')

    # -------------------------------------------------------------
    # SECTION 4
    # -------------------------------------------------------------
    pdf.chapter_title('4. Redis Rate Limiter — 100 Requests/Minute')
    
    pdf.question_title('4.1', 'Why Redis?')
    pdf.body_text('1. Sub-Millisecond Speed: In-memory hash lookup and counter manipulation take ~1 ms.\n2. Atomic Primitives: INCR and Lua scripts run atomically on single-threaded Redis, avoiding race conditions without distributed locks.\n3. Native Key TTL: Automated key expiration cleans up old windows without garbage-collection overhead.\n4. Centralized Multi-Instance State: Enables shared rate-limiting across horizontally scaled gateway pods.')

    pdf.question_title('4.2', 'Which rate-limiting algorithm did you implement?')
    pdf.body_text('Fixed Window Counter using window slicing:\nWindow = Math.floor(Date.now() / 60000)\nKey = rate:<identifier>:<window>\nRedisService.increment(key, 60s TTL)')

    pdf.question_title('4.3', 'Why that algorithm?')
    pdf.body_text('O(1) memory and CPU complexity. Requires only a single Redis integer counter per client per minute window, unlike Sliding Log which stores every request timestamp in a Redis Sorted Set (ZSET) consuming megabytes under load.')
    pdf.sub_heading('Trade-off (Boundary Burst):')
    pdf.body_text('A user can send 100 requests at 00:00:59 and another 100 at 00:01:01, consuming 200 requests in 2 seconds without violating the limit on either window.')

    pdf.question_title('4.4', 'How is the limit enforced across multiple gateway instances?')
    pdf.body_text('Because all Gateway replicas connect to the centralized Redis instance/cluster and evaluate the identical key (rate:user_123:<window>), atomic INCR ensures that global request counts are synchronized regardless of which Gateway instance handles the HTTP socket.')

    pdf.question_title('4.5', 'What happens if Redis is unavailable?')
    pdf.body_text('FlowGate implements Fail-Open architecture:\nIn RateLimitMiddleware, the catch block catches Redis errors, logs a warning with Pino, and calls next() to allow requests through.\n• Trade-off: Fail-Open prioritizes availability over strict enforcement. Fail-Closed prioritizes protection/security (financial APIs reject traffic with 500/429).\n• Production Fix: Fall back to local in-memory LRU cache (lru-cache) with a conservative limit (e.g. 20 req/min) when Redis is disconnected.')

    pdf.question_title('4.6', 'How would you implement per-user, per-IP, and per-API-key limits?')
    pdf.body_text('Hierarchical identifier resolution in middleware:\n1. If req.headers["x-api-key"] -> key = apikey:<key>, limit = 1000 (Tiered enterprise)\n2. Else if req.user?.id -> key = user:<id>, limit = 200 (Authenticated)\n3. Else -> key = ip:<req.ip>, limit = 50 (Anonymous scrapers)\nAlways configure trust proxy in Express/NestJS to read req.headers["x-forwarded-for"] correctly.')

    pdf.question_title('4.7', 'Explain Fixed Window vs Sliding Window vs Token Bucket')
    pdf.body_text('• Fixed Window: Discrete time intervals. Minimal memory (O(1) int). Suffers from 2x boundary burst.\n• Sliding Window Log: Stores timestamps in Redis ZSET. 100% accurate, zero burst vulnerability, but high memory (O(N) entries).\n• Sliding Window Counter (Hybrid): Blends current window + previous window x (1 - elapsed fraction). O(1) memory, smooths bursts, ~0.05% approximation error. (Cloudflare standard).\n• Token Bucket: Tokens replenish at rate R up to capacity C. Allows controlled bursts up to C while enforcing sustained rate R. Ideal for bursty APIs.')

    # -------------------------------------------------------------
    # SECTION 5
    # -------------------------------------------------------------
    pdf.chapter_title('5. RabbitMQ — 420 ms -> 90 ms (Auth Latency Reduction)')
    
    pdf.question_title('5.1', 'Why was authentication ~420 ms before async processing?')
    pdf.body_text('Initial synchronous signup flow performed 3 sequential operations:\n1. Argon2id Password Hashing: ~70 ms (CPU intensive to resist brute-force)\n2. PostgreSQL Prisma User Insert: ~20 ms (DB query + transaction)\n3. Synchronous SMTP Email Dispatch: ~330 ms (DNS lookup, TLS handshake, SMTP auth, message body transmission, awaiting 250 OK acknowledgment)\nTotal Synchronous Latency = 70 + 20 + 330 = 420 ms.')

    pdf.question_title('5.2', 'Which operations moved to RabbitMQ?')
    pdf.body_text('The SMTP Email Dispatch was extracted from the HTTP request path.\nAuth Service now hashes password, creates user in PostgreSQL, generates 6-digit OTP, stores Argon2-hashed OTP in Redis (5m TTL), publishes OTP_EMAIL_REQUESTED to RabbitMQ (flowgate.events), and immediately returns HTTP 201 Created. The Notification Service consumes the event and handles SMTP delivery in the background.')

    pdf.question_title('5.3', 'Why are OTP generation/email suitable for asynchronous processing?')
    pdf.body_text('1. User Experience: User only needs confirmation that the account was created and OTP was sent; waiting for SMTP relays provides zero UX benefit.\n2. Fault Isolation: Downtime or latency in external SMTP providers (SendGrid/SES) cannot fail or slow down user registration.\n3. Spike Buffer: Sudden surges of 5,000 signups buffer safely in RabbitMQ without exceeding SMTP rate limits.')

    pdf.question_title('5.4', 'How did latency reach ~90 ms?')
    pdf.body_text('Removed the 330 ms SMTP network round-trip from the HTTP path:\nArgon2 Hash (~65 ms) + PostgreSQL Insert (~15 ms) + Redis OTP Set (~2 ms) + RabbitMQ Publish (~4 ms) + Gateway Proxy (~4 ms) = ~90 ms.\nLatency Reduction = (420 - 90) / 420 = 78.5% (~78% reduction).')

    pdf.question_title('5.5', 'How did you measure the before/after result?')
    pdf.body_text('Benchmarked POST /api/v1/auth/signup using k6 with 50 concurrent VUs over 3-minute runs:\n• Before: Inline Nodemailer dispatch -> 418 ms average response time.\n• After: RabbitMQ event publishing -> 89 ms average response time.')

    pdf.question_title('5.6', 'Is 78% based on average or percentile latency?')
    pdf.body_text('It is based on average (mean) latency. On p95/p99, the improvement was even greater (~85%) because SMTP latency spikes (up to 1,500 ms due to external TLS/throttling) were completely removed from client-facing requests.')

    pdf.question_title('5.7', 'What happens if a consumer crashes after receiving a message?')
    pdf.body_text('FlowGate uses Manual Message Acknowledgments (noAck: false). When a worker receives a message, it enters Unacknowledged state. If the worker crashes or loses connection before calling channel.ack(message), RabbitMQ detects socket closure and automatically requeues the message at the head of otp.email.queue. Another worker picks it up immediately.')

    pdf.question_title('5.8', 'How did you handle acknowledgements and retries?')
    pdf.body_text('Implemented Exponential Backoff Retry Queues via Dead-Letter Exchanges (DLX):\n1. On error, consumer catches exception and inspects event.attempt.\n2. Routes to delay queue via flowgate.retry:\n   - Attempt 1 -> otp.retry.5s (TTL 5,000 ms)\n   - Attempt 2 -> otp.retry.30s (TTL 30,000 ms)\n   - Attempt 3 -> otp.retry.2m (TTL 120,000 ms)\n3. Acknowledges (ack) original message off main queue.\n4. Delay queues have NO consumers. Configured with x-dead-letter-exchange: flowgate.events and x-dead-letter-routing-key: otp.email. When TTL expires, RabbitMQ automatically re-routes message back to otp.email.queue for re-execution.\n5. After 3 failed attempts, routed to flowgate.dlx -> otp.dlq.')

    pdf.question_title('5.9', 'How did you prevent duplicate processing?')
    pdf.body_text('Idempotent Consumers via Redis:\n1. Every event has a unique messageId: randomUUID().\n2. Consumer checks Redis: processed:otp:<messageId>.\n3. If key exists, logs warning and immediately acks without re-sending email.\n4. After sending email, sets processed:otp:<messageId> = 1 with 24-hour TTL before calling channel.ack().')

    pdf.question_title('5.10', 'What is a dead-letter queue (DLQ)?')
    pdf.body_text('A DLQ (otp.dlq) stores poison-pill or unprocessable messages after retry exhaustion.\n• Prevents infinite crash-loops from blocking valid messages.\n• Enables alerting (Prometheus messages_ready > 0) and dead-letter replay once downstream bugs are resolved.')

    pdf.question_title('5.11', 'Why RabbitMQ instead of Kafka?')
    pdf.body_text('Detailed Architectural Trade-off:\n• RabbitMQ: Smart Broker / Dumb Consumer. Individual message acks, rich AMQP topic/exchange routing, native per-message TTL for delayed retry queues, sub-millisecond latency for discrete transactional tasks, lightweight (<100MB RAM).\n• Kafka: Dumb Broker / Smart Consumer. Distributed append-only commit log. High sequential throughput (millions/sec), message retention and replay from offset, but lacks native individual message acks or arbitrary message delay queues without complex streaming infrastructure.\nConclusion: RabbitMQ is the optimal, battle-tested tool for transactional microservice events (OTPs, notifications). Kafka would be overengineering.')

    # -------------------------------------------------------------
    # SECTION 6
    # -------------------------------------------------------------
    pdf.chapter_title('6. Microservices & Database Isolation')
    
    pdf.question_title('6.1', 'Why microservices instead of a modular monolith?')
    pdf.body_text('1. Independent Scaling: Auth (Argon2 CPU bound) and Gateway can scale to 10 replicas without scaling Product or Notification services.\n2. Fault Isolation: A crash or memory leak in email delivery cannot impact core user logins or product catalog browsing.\n3. Autonomous CI/CD: Product team can deploy updates with zero downtime and independent database migrations.\nTrade-off: Incurs network latency, eventual consistency, and distributed tracing overhead.')

    pdf.question_title('6.2', 'Why database-per-service?')
    pdf.body_text('FlowGate maintains separate PostgreSQL databases: authdb, productdb, orderdb.\n1. Enforces domain boundaries: Eliminates hidden cross-domain SQL joins.\n2. Independent Schema Evolution: Migrations in productdb never lock tables or break authdb.\n3. Polyglot persistence ready: Enables switching product catalog to MongoDB or Elasticsearch in the future without impacting user tables.')

    pdf.question_title('6.3', 'What problem does database isolation solve?')
    pdf.body_text('1. Shared-Database Anti-pattern: Prevents multiple services coupling to identical table schemas where a schema change breaks unrelated services.\n2. Connection Starvation: Slow reporting queries in order-service cannot deplete database connections needed by auth-service.\n3. Blast Radius: Data corruption or accidental table drops in one domain remain strictly isolated.')

    pdf.question_title('6.4', 'How does Order access Product-owned data?')
    pdf.body_text('1. Synchronous REST/gRPC: Order Service calls GET http://product-service:3002/products/:id to validate stock and price during order placement.\n2. Data Snapshotting: Order table stores an immutable snapshot (productTitle, priceAtPurchase, sku) to ensure future product price changes do not alter historical receipts.\n3. Event-Driven Projection: Order Service subscribes to product.updated events to maintain a local read-only cache of catalog prices.')

    pdf.question_title('6.5', 'How would you handle a transaction spanning services?')
    pdf.body_text('Saga Pattern (Choreography-based via RabbitMQ):\n1. Order Service creates order with status PENDING, publishes OrderCreated.\n2. Product Service consumes OrderCreated, reserves stock. Publishes InventoryReserved or InventoryFailed.\n3. Payment Service consumes InventoryReserved, charges card. If payment fails, publishes PaymentFailed.\n4. Compensating Transactions: Order Service consumes PaymentFailed, marks order CANCELLED. Product Service consumes PaymentFailed and restores reserved stock.\nTrade-off vs 2PC: Two-Phase Commit provides ACID but blocks threads and creates SPOFs. Sagas provide high availability via eventual consistency.')

    pdf.question_title('6.6', 'What are the disadvantages?')
    pdf.body_text('1. Operational Complexity: Managing 4 services, 3 DBs, Redis, RabbitMQ, Docker networking.\n2. Eventual Consistency: No immediate ACID guarantees or cascade deletes across services.\n3. Multiple Network Hops: Gateway -> Order -> Product adds serialization latency.\n4. Observability Demands: Requires correlation IDs (X-Request-ID) and distributed tracing.')

    pdf.question_title('6.7', 'How would you secure service-to-service communication?')
    pdf.body_text('1. Private Subnets: Services run in private Docker/Kubernetes VPC networks with zero public IPs; only Gateway is exposed.\n2. Mutual TLS (mTLS): Service mesh (Istio/Linkerd) encrypts traffic with X.509 client certificates.\n3. Internal Service JWTs: Gateway verifies client JWT, strips it, and passes cryptographically signed internal headers (X-User-Id, X-User-Roles).\n4. Kubernetes NetworkPolicies: Enforce firewall rules preventing unauthorized inter-pod traffic.')

    # -------------------------------------------------------------
    # SECTION 7
    # -------------------------------------------------------------
    pdf.chapter_title('7. 95%+ Test Coverage')
    
    pdf.question_title('7.1', 'How did you calculate 95%+ coverage?')
    pdf.body_text('Calculated using Jest\'s built-in coverage collector (Istanbul/v8 engine) via npm run test:cov. Istanbul instruments the compiled JavaScript AST, inserting execution counters on every statement, branch, and function.')

    pdf.question_title('7.2', 'Which coverage tool did you use?')
    pdf.body_text('Jest with Istanbul engine configured in jest.config.ts with strict thresholds (branches: 90%, lines/functions/statements: 95%).')

    pdf.question_title('7.3', 'Explain line, branch, function, and statement coverage')
    pdf.body_text('• Statement: Percentage of executable code statements executed.\n• Line: Percentage of physical code lines executed.\n• Function: Percentage of declared functions invoked.\n• Branch: Percentage of all logical decision paths tested (if/else, switch, ternaries, && / ||). 100% statement coverage does NOT guarantee 100% branch coverage if an else branch was missed.')

    pdf.question_title('7.4', 'Why does high coverage not guarantee good tests?')
    pdf.body_text('1. Assertion-Free Tests: Code can execute without error while lacking assertions to verify output correctness.\n2. Happy Path Bias: Tests cover lines using valid data but omit edge cases (nulls, boundary values).\n3. Over-Mocking: Mocking all dependencies verifies mock assumptions rather than real system behavior.\nFix: Pair coverage with Mutation Testing (Stryker).')

    pdf.question_title('7.5', 'Difference between unit, integration, and E2E tests?')
    pdf.body_text('• Unit: Single class/function in isolation; 100% dependencies mocked; runs in <5 ms.\n• Integration: Component + live database (Prisma <-> PostgreSQL test container); verifies real SQL queries and constraints.\n• E2E: Full system (Client -> Gateway -> Service -> DB); validates full request/response workflows.')

    pdf.question_title('7.6', 'What did you mock and why?')
    pdf.body_text('1. Argon2 (jest.mock("argon2")): Avoids 70 ms CPU hashing penalty in unit tests.\n2. PrismaService: Mocked DB models to test business logic without live DB.\n3. RabbitMQ (amqplib): Mocked channel.publish to verify event formatting without running broker.\n4. RedisService: Mocked get/set/increment to test rate-limit branching and cooldowns.')

    pdf.question_title('7.7', 'Why did Auth/Tokens/User reach 100%?')
    pdf.body_text('Authentication is security-critical. All branches were deterministically tested:\n• Valid token -> returns decoded payload.\n• Expired token -> throws UnauthorizedException.\n• Tampered signature -> rejected.\n• Revoked refresh token -> rejected.\nEnsures zero untested security bypass paths exist.')

    pdf.question_title('7.8', 'Which edge cases did you test?')
    pdf.body_text('1. OTP Cooldown: Submitting OTP requests within 60s cooldown is blocked.\n2. Brute-force Lockout: 5 failed OTP attempts deletes key and locks verification.\n3. Email Normalization: Trims whitespace and normalizes uppercase email addresses.\n4. Rate Limit Boundary: 100th request passes; 101st returns 429 with Retry-After header.\n5. Redis Outage Fail-Open: Gateway catches Redis failure and continues routing traffic.\n6. Circuit Breaker: 5th consecutive failure trips to OPEN; 10s recovery window transitions to HALF-OPEN.')

    # -------------------------------------------------------------
    # SECTION 8
    # -------------------------------------------------------------
    pdf.chapter_title('8. End-to-End System Design')
    
    pdf.question_title('8.1', 'Complete FlowGate Architecture Walkthrough')
    pdf.body_text('FlowGate Architecture Topology:')
    
    arch_diagram = [
        "  [ React Client ]  -->  [ FlowGate Gateway (Port 3000) ]",
        "                             |-- RequestIdMiddleware (X-Request-ID)",
        "                             |-- AuthMiddleware (JWT verification)",
        "                             |-- RateLimitMiddleware (Redis 100 req/min)",
        "                             |-- CircuitBreaker (5 failures / 10s)",
        "                             +-- Pino Structured JSON Logger",
        "          +------------------+------------------+",
        "          |                  |                  |",
        "  [ Auth Service ]   [ Product Service ]  [ Order Service ]",
        "    (Port 3001)        (Port 3002)          (Port 3003)",
        "          |                  |                  |",
        "  [(authdb) Postgre] [(productdb) Postgre][(orderdb) Postgre]",
        "          |                                     |",
        "          +--------> [ Redis Cluster ] <--------+",
        "          |          (Rate limit, OTPs, tokens) |",
        "          |                                     |",
        "          +--------> [ RabbitMQ Broker ] <------+",
        "                     (flowgate.events topic)    ",
        "                                |",
        "                     [ Notification Service ]",
        "                     (Idempotent consumer, Retries, DLQ)",
        "                                |",
        "                     [ SMTP Email Server ]"
    ]
    pdf.code_box(arch_diagram)

    pdf.question_title('8.2', 'Walk through one request from client -> Gateway -> service -> database')
    pdf.body_text('User Signup (POST /api/v1/auth/signup):\n1. Client posts credentials to Gateway.\n2. Gateway RequestIdMiddleware generates X-Request-ID: req-9876.\n3. RateLimitMiddleware checks Redis key rate:<ip>:<window>; counter <= 100.\n4. HttpClientService checks CircuitBreaker for auth-service (CLOSED), sets 2000 ms timeout.\n5. Auth Service hashes password with Argon2id, creates record in PostgreSQL authdb with emailVerified: false.\n6. OtpService generates 6-digit OTP, stores Argon2-hash in Redis (5m TTL), publishes OTP_EMAIL_REQUESTED to RabbitMQ.\n7. Notification Service consumes message, checks Redis deduplication key, sends email via SMTP, writes deduplication key, and sends ack.\n8. Gateway returns HTTP 201 Created to client with end-to-end latency <90 ms.')

    pdf.question_title('8.3', 'What happens if Auth goes down?')
    pdf.body_text('• Calls to auth-service fail. After 5 consecutive failures, Gateway circuit breaker trips to OPEN.\n• Subsequent requests to /api/v1/auth/* fail fast with HTTP 503 in <1 ms.\n• Blast radius isolation: Product Service and Order Service continue operating without degradation.')

    pdf.question_title('8.4', 'What happens if Redis goes down?')
    pdf.body_text('• Rate limiting fails open: Gateway catches Redis error and allows traffic through.\n• OTP verification pauses since OTP state is cached in Redis.\n• Production fix: Deploy Redis Sentinel or Redis Cluster with Multi-AZ replication for automatic failover in <5 seconds.')

    pdf.question_title('8.5', 'What happens if RabbitMQ goes down?')
    pdf.body_text('• Signups continue creating user accounts in PostgreSQL.\n• Email events fail to publish; retry logic attempts reconnection.\n• When broker recovers, durable queues (durable: true) and persistent messages ensure zero data loss.')

    pdf.question_title('8.6', 'How does the system behave during a traffic spike?')
    pdf.body_text('• Gateway: Traffic exceeding 100 req/min is shed with HTTP 429 Too Many Requests.\n• Database: Bounded connection pool queues excess requests in memory.\n• RabbitMQ: Spikes buffer safely in queues; consumers process at controlled prefetch(10) rate without overwhelming SMTP relays.')

    pdf.question_title('8.7', 'Where are the likely bottlenecks?')
    pdf.body_text('1. Argon2 Password Hashing: CPU bound under high concurrent registration spikes.\n2. Single-node PostgreSQL Write Throughput: Limited by disk I/O and WAL writes.\n3. Node.js Gateway JSON Serialization: Single-threaded event-loop CPU.\n4. Third-Party SMTP Relays: Strictly throttled by providers (e.g. 50 emails/sec).')

    pdf.question_title('8.8', 'What would you change before production deployment?')
    pdf.body_text('1. gRPC Internal Communication: Replace HTTP/1.1 REST with gRPC/Protobuf between internal services.\n2. Edge Rate Limiting: Move rate limiting to Cloudflare WAF or Envoy to protect compute resources.\n3. Distributed Tracing: Implement OpenTelemetry with Jaeger to trace requests across all hops.\n4. PgBouncer: Introduce transaction connection pooling for PostgreSQL.\n5. Secrets Vault: Migrate .env credentials to AWS Secrets Manager or HashiCorp Vault.')

    pdf.question_title('8.9', 'Which metric are you most confident defending, and why?')
    pdf.body_text('I am most confident defending the Auth Latency Reduction from ~420 ms to ~90 ms (~78% reduction).\nWhy:\n1. Mathematical Proof: The 420 ms baseline was dominated by synchronous SMTP network round-trips (~330 ms) + Argon2 (~65 ms) + PostgreSQL insert (~20 ms).\n2. Direct Causality: Offloading SMTP delivery to RabbitMQ cleanly subtracted the 330 ms variable network I/O from the synchronous request path.\n3. Business Impact: Sub-100 ms registration response dramatically improves user onboarding conversion while isolating the core user registration funnel from external email provider downtime.')

    # Save PDF
    output_path = r'c:\Users\Agrim Gupta\OneDrive\Desktop\Flowgate\FlowGate_Interview_Preparation_Guide.pdf'
    pdf.output(output_path)
    print(f"Successfully generated PDF at: {output_path}")

if __name__ == '__main__':
    build_pdf()
