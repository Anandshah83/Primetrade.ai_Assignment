# TaskFlow — Scalability & Architecture Notes

## Current Architecture

```
Client (React) → Express API → PostgreSQL
```

Monolithic, single-process, suitable for early-stage or intern-level scope.

---

## Scaling Strategy

### 1. Horizontal Scaling (Immediate Win)

The API is **stateless by design** — JWT tokens carry all auth state, no server-side sessions. This means multiple instances can run behind a load balancer with zero changes.

```
Load Balancer (Nginx / AWS ALB)
    ├── API Instance 1 (Node.js)
    ├── API Instance 2 (Node.js)
    └── API Instance 3 (Node.js)
            ↓
    PostgreSQL (Primary + Read Replicas)
```

- Use **PM2 cluster mode** locally: `pm2 start src/server.js -i max`
- Use **AWS ECS / Kubernetes** for cloud deployment

---

### 2. Caching with Redis

Add Redis to reduce DB load on frequently-read, rarely-written data:

```js
// Example: cache task stats per user for 60 seconds
const cacheKey = `stats:${userId}`;
const cached = await redis.get(cacheKey);
if (cached) return JSON.parse(cached);

const stats = await TaskModel.getStats(userId);
await redis.setex(cacheKey, 60, JSON.stringify(stats));
return stats;
```

**Cache candidates:**
- Task stats (TTL: 60s)
- User profile (TTL: 300s, invalidate on update)
- Admin user list (TTL: 120s)

---

### 3. Database Optimizations

- **Connection pooling** — Already using `pg.Pool` with max 20 connections
- **Read replicas** — Route `GET` queries to replicas, `POST/PATCH/DELETE` to primary
- **Indexes** — Already added on `email`, `user_id`, `status`, `priority`, `due_date`
- **Pagination** — All list endpoints are paginated (LIMIT/OFFSET)
- **Future:** Switch OFFSET pagination to cursor-based for millions of rows

---

### 4. Microservices Migration Path

When the monolith becomes a bottleneck, split by domain:

```
API Gateway (Kong / AWS API Gateway)
    ├── Auth Service          (handles /auth/*)
    ├── Task Service          (handles /tasks/*)
    ├── User Service          (handles /users/*)
    └── Notification Service  (email/push — new)
```

Each service:
- Has its own database
- Communicates via REST or message queue (RabbitMQ / Kafka)
- Deployable and scalable independently

---

### 5. Message Queue for Async Tasks

Offload slow operations to a queue:
- Sending welcome emails on registration
- Sending due-date reminder notifications
- Audit logging

```
API → RabbitMQ/BullMQ → Worker Process → Email/Notification Service
```

---

### 6. Docker Deployment

`docker-compose.yml` layout:

```yaml
services:
  api:
    build: ./backend
    environment:
      - DB_HOST=postgres
    ports: ["5000:5000"]
    depends_on: [postgres, redis]
  
  frontend:
    build: ./frontend
    ports: ["3000:80"]
  
  postgres:
    image: postgres:16
    volumes: [pgdata:/var/lib/postgresql/data]
  
  redis:
    image: redis:7-alpine
```

---

### 7. Security at Scale

- **Rotate JWT secrets** using secret management (AWS Secrets Manager / HashiCorp Vault)
- **Refresh token rotation** — invalidate old refresh tokens server-side (store in Redis with TTL)
- **Rate limiting per IP + per user** using Redis-backed `express-rate-limit`
- **API versioning** (`/api/v1/`) ensures non-breaking changes

---

### 8. Monitoring & Observability

- **Logging:** Winston → centralize to ELK Stack or Datadog
- **Metrics:** Prometheus + Grafana for request rates, error rates, latency
- **Tracing:** OpenTelemetry for distributed request tracing
- **Alerts:** PagerDuty or Opsgenie on error spikes

---

## Summary

| Concern          | Solution                                      |
|------------------|-----------------------------------------------|
| Stateless auth   | JWT — scales horizontally by default          |
| DB load          | Redis cache + read replicas                   |
| High traffic     | Load balancer + multiple API instances        |
| Async tasks      | BullMQ / RabbitMQ worker queue                |
| Deployment       | Docker + Kubernetes or AWS ECS                |
| Service growth   | Microservices split by domain                 |
| Observability    | Winston → ELK, Prometheus → Grafana           |
