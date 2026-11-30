# 05 — Application Integration

> Decoupling and elasticity are core to "Design Resilient Architectures". Know how
> Auto Scaling and ELB keep a tier elastic, how SQS/SNS/EventBridge decouple
> components, how API Gateway fronts services, and how Step Functions orchestrates them.

---

## 1. EC2 Auto Scaling

An **Auto Scaling group (ASG)** keeps between **min** and **max** instances running, aiming for **desired** capacity, across one or more AZs.
The ASG itself is free; you pay for the instances.

- **Launch template** — AMI, instance type, SG, key pair, user data, IAM role. Supports versions, Spot, and multiple instance types.
  **Launch configurations are legacy** (no new instance types) — prefer launch templates.
- Spread the ASG across **multiple AZs** for HA. It rebalances instances across AZs (**AZRebalance**).
- **Health checks**:
  - **EC2** (default) — instance status checks only.
  - **ELB** — enable it so instances that fail the load balancer health check are replaced, not just ones with a dead OS.
  - **Health check grace period** — time after launch before health checks count (bootstrapping).
- Unhealthy instances are **terminated and replaced** (not rebooted).

### Scaling policies

| Policy | How it works | Choose when |
|---|---|---|
| **Target tracking** | Keep a metric at a target (e.g. CPU 50%, `ALBRequestCountPerTarget` 1000) | Default choice; simplest |
| **Step scaling** | CloudWatch alarm + different step sizes per breach size | Need different reactions to small vs large breaches |
| **Simple scaling** | One alarm → one action, then wait for **cooldown** (default 300 s) | Legacy; prefer step/target tracking |
| **Scheduled** | Change min/desired/max at a set time | Known load patterns (business hours, Monday 9:00) |
| **Predictive** | ML forecast from history, scales **ahead** of load | Recurring daily/weekly patterns with slow boot times |

- **Scale on SQS backlog**: publish a custom metric "backlog per instance" = `ApproximateNumberOfMessagesVisible / running instances` and target-track it.
- **Instance warmup** — newly launched instances don't count toward metrics until warmed up.
- **Cooldown** applies to simple scaling; target tracking and step scaling use warmup instead.

### Lifecycle, termination, and other features

- **Lifecycle hooks** — pause an instance in `Pending:Wait` (install software, register) or `Terminating:Wait` (drain, copy logs) before it continues. Default timeout 1 hour. Can notify via EventBridge/SNS/SQS.
- **Default termination policy** — first balance AZs (pick the AZ with most instances), then terminate the instance with the **oldest launch template/configuration**, then the one closest to the next billing hour.
- **Scale-in protection** — protect specific instances from scale-in. **Standby** — take an instance out of service for troubleshooting without it being replaced.
- **Warm pools** — keep pre-initialized (stopped or running) instances ready to cut scale-out latency for apps with long boot.
- **Instance refresh** — rolling replacement of instances after updating the launch template (new AMI), with minimum healthy percentage and checkpoints.
- **Mixed instances policy** — mix **On-Demand + Spot** and several instance types in one ASG.
  Spot allocation strategy **price-capacity-optimized** (recommended). **Capacity Rebalancing** proactively replaces Spot instances at elevated interruption risk.
- **Application Auto Scaling** scales other services: ECS services, DynamoDB capacity, Aurora replicas, Lambda provisioned concurrency, EMR, etc.

> Gotcha: "Instances fail the app health check but are not replaced" → enable **ELB health checks** on the ASG.
> Gotcha: "Load spikes every morning at 9:00 and instances take 10 minutes to boot" → **scheduled** or **predictive** scaling (plus warm pools), not target tracking alone.

---

## 2. Elastic Load Balancing (with Auto Scaling)

The ALB / NLB / GWLB comparison is in [VPC & Networking → Elastic Load Balancing](../01-vpc-networking/README.md#8-elastic-load-balancing). Facts specific to pairing ELB with ASGs:

- Attach the ASG to a **target group**; the ASG registers/deregisters instances automatically.
- **Deregistration delay** (connection draining) default **300 s** (0–3600 s) lets in-flight requests finish during scale-in.
- **Slow start mode** (ALB) ramps traffic to newly registered targets gradually.
- ALB **weighted target groups** → blue/green or canary between two ASGs.
- ELB scales automatically and is multi-AZ; enable the LB in every AZ where the ASG runs.
- Health check settings: protocol, path, port, interval, healthy/unhealthy thresholds, success codes.

---

## 3. API Gateway

Fully managed front door for APIs: auth, throttling, caching, monitoring, versioning.

| | REST API | HTTP API | WebSocket API |
|---|---|---|---|
| Use | Full-featured APIs | Low-cost, low-latency proxy to Lambda/HTTP | Two-way real-time (chat, dashboards) |
| Caching, usage plans, API keys | **yes** | no | no |
| WAF, request validation, transformations | **yes** | no | — |
| Auth | IAM, Cognito, Lambda authorizer, resource policy | IAM, JWT (Cognito/OIDC), Lambda authorizer | IAM, Lambda authorizer |
| Price | higher | **cheaper (up to ~70% less)** | per message + connection minutes |

**Endpoint types (REST)**:
- **Edge-optimized** (default) — via CloudFront edge locations, for global clients. The API itself lives in one region.
- **Regional** — clients in the same region, or put your own CloudFront in front.
- **Private** — reachable only from a VPC through an **interface VPC endpoint** (`execute-api`) + resource policy.

**Integrations**: Lambda (proxy or custom), HTTP backend, **AWS service** directly (e.g. send to SQS, start Step Functions — no Lambda needed), Mock, and **VPC Link** to private resources (REST → NLB; HTTP API → ALB/NLB/Cloud Map).

Exam facts:
- **Integration timeout 29 s** by default (can be raised via quota for Regional/Private REST APIs). Payload max **10 MB**.
- **Throttling**: account default **10,000 req/s** steady, **5,000 burst** per region. Per-stage/method limits, and **usage plans + API keys** per client. Over limit → **429 Too Many Requests**.
- **Caching** (REST): per stage, TTL default 300 s (max 3600 s). Reduces backend calls and latency.
- **Stages** (dev/test/prod), **stage variables**, **canary releases** on a stage.
- Errors: **502** bad response from the integration, **503** unavailable, **504** integration timeout.
- Enable **CORS** when a browser app on another domain calls the API.
- Logs/metrics in CloudWatch, tracing with X-Ray.

> Gotcha: "Serverless REST API, least ops" → **API Gateway + Lambda (+ DynamoDB)**.
> Gotcha: "Expose a private service in a VPC through API Gateway" → **VPC Link**.
> Gotcha: "Limit each partner to N requests per day" → **usage plans + API keys**.

---

## 4. AppFlow

- Fully managed, no-code **data flows between SaaS apps and AWS**: Salesforce, SAP, ServiceNow, Zendesk, Slack, Google Analytics, Marketo… ↔ **S3, Redshift**, Snowflake, other SaaS.
- Bidirectional. Triggers: **on demand, on schedule, or on event** (e.g. a Salesforce record change).
- Built-in transformations: mapping, filtering, masking, validation, merging fields.
- Encrypted in transit and at rest; can use **PrivateLink** for supported SaaS so traffic avoids the public internet.

> Exam trigger: "Regularly copy Salesforce data into S3/Redshift without writing code" → **AppFlow**.

---

## 5. SNS — Simple Notification Service

**Pub/sub, push-based.** Publishers send to a **topic**; SNS pushes a copy to every **subscriber**.

- Subscribers: **SQS, Lambda, HTTP/S, email, SMS, mobile push**, Data Firehose.
- **Fan-out**: SNS topic → many SQS queues, so each consumer gets its own durable copy (e.g. S3 event → SNS → a queue for thumbnails + a queue for indexing).
- **Message filtering** — subscription **filter policy** (on attributes or payload) so each subscriber gets only relevant messages.
- **Standard topics** — very high throughput, at-least-once, best-effort ordering.
- **FIFO topics** — strict ordering per message group + deduplication; deliver to **SQS** queues. Lower throughput.
- No storage: if delivery fails after retries, use a **DLQ (SQS)** on the subscription.
- Security: HTTPS in transit, **SSE-KMS** at rest, **access policy** (resource policy) for cross-account publishing or to let S3/CloudWatch publish.
- Max message size **256 KB** (larger payloads: store in S3, send a pointer — Extended Client Library).

> Gotcha: "Email/SMS alert when a CloudWatch alarm fires" → **SNS**.
> Gotcha: "One event must be processed independently by several services" → **SNS fan-out to SQS**.

---

## 6. SQS — Simple Queue Service

**Pull-based message queue.** Producers send, consumers **poll**, process, then **delete** the message. Decouples and buffers producers from consumers.

| | Standard | FIFO |
|---|---|---|
| Throughput | **Nearly unlimited** | **300 msg/s** (3,000 with batching); high-throughput mode for much more |
| Delivery | **At-least-once** (duplicates possible) | **Exactly-once processing** |
| Order | Best-effort | **Strict per message group ID** |
| Name | any | must end in **`.fifo`** |
| Dedup | — | 5-minute window: **deduplication ID** or content-based |

Key settings:
- **Retention**: default **4 days**, range **1 min – 14 days**.
- **Visibility timeout**: default **30 s**, max **12 h**. The message is hidden while processed; if not deleted in time, it reappears and another consumer may process it. Call `ChangeMessageVisibility` for long jobs.
- **Long polling** (`WaitTimeSeconds` 1–20 s) — fewer empty responses, lower cost and latency. Preferred over short polling.
- **Delay queue** — 0–15 min before messages become visible (per queue, or per-message timers on Standard).
- **Dead-letter queue (DLQ)** — after `maxReceiveCount` failed receives, move the message aside for debugging. DLQ type must match (FIFO → FIFO). **Redrive** messages back to the source queue after fixing.
- Message size: **256 KB** in most exam material (AWS raised the SQS limit to **1 MiB** in 2025). Bigger payloads via S3 + Extended Client Library.
- Batch up to **10 messages** per send/receive/delete call.
- Security: **SSE-SQS** or **SSE-KMS**, IAM + **queue access policy** (cross-account, allow SNS/S3 to send), **interface VPC endpoint**.
- **Lambda** event source mapping polls SQS for you (batch size, partial batch failure reporting).

> Gotcha: "Messages are processed twice" → visibility timeout shorter than processing time → increase it (and make consumers idempotent).
> Gotcha: "Orders must be processed in order and exactly once" → **FIFO**.
> Gotcha: "Scale workers with the queue" → ASG target tracking on **backlog per instance**.
> Gotcha: "Front end must not lose orders when the back end is overloaded" → put **SQS** between them.

---

## 7. Amazon MQ

- Managed **Apache ActiveMQ** and **RabbitMQ** brokers.
- Speaks standard protocols: **JMS, AMQP, MQTT, STOMP, OpenWire, WebSocket**.
- Choose when **migrating existing on-prem apps** that already use these protocols — no rewrite to SQS/SNS APIs.
- Runs on broker instances in your VPC (not serverless, doesn't scale like SQS).
- HA: ActiveMQ **active/standby across 2 AZs** (shared storage); RabbitMQ **3-node cluster** across AZs.

> Gotcha: "New cloud-native app" → SQS/SNS. "Lift an existing app using AMQP/MQTT/JMS" → **Amazon MQ**.

---

## 8. EventBridge

Serverless **event bus** (formerly CloudWatch Events). Routes events from sources to targets by **rules**.

- **Event buses**:
  - **Default** — events from AWS services (EC2 state change, CodePipeline, Config, GuardDuty…).
  - **Custom** — your application events.
  - **Partner** — SaaS events (Zendesk, Datadog, Auth0, Shopify…).
- **Rules**: an **event pattern** (match JSON fields) or a **schedule**. Up to **5 targets** per rule.
- **Targets**: Lambda, SQS, SNS, Step Functions, Kinesis, ECS tasks, CodePipeline, SSM Automation/Run Command, **API destinations** (any HTTP API), an event bus in another account/region.
- **Input transformer** reshapes the event before the target.
- **Archive and replay** events. **Schema registry** discovers event structure and generates code bindings.
- **Cross-account**: resource-based policy on the target bus.
- **EventBridge Scheduler** — dedicated scheduler (cron/rate/one-time, time zones, millions of schedules). Preferred over scheduled rules for new designs.
- **EventBridge Pipes** — point-to-point: source (SQS, Kinesis, DynamoDB Streams, MQ, MSK) → filter → enrich → target, no glue code.
- Retries for up to 24 h; attach a **DLQ** to a target for undelivered events.

### Responding to changes with AWS Config (demo pattern)

1. **AWS Config** evaluates resources against rules (e.g. "S3 bucket must not be public", "SG must not allow 0.0.0.0/0 on port 22").
2. A compliance change emits a `Config Rules Compliance Change` event to the **default bus**.
3. An **EventBridge rule** matches `NON_COMPLIANT` and triggers **Lambda / SSM Automation** to remediate, and/or **SNS** to notify.

AWS Config also has built-in **remediation actions** that run SSM Automation documents.

> Gotcha: "React automatically to an AWS API call or resource state change" → **EventBridge rule** (service events and CloudTrail management events land on the default bus).
> Gotcha: "Run a Lambda every night at 02:00" → **EventBridge Scheduler** (or a scheduled rule), not a cron on EC2.

---

## 9. SES — Simple Email Service

- Send **transactional and marketing email** at scale from your app (SMTP interface or API). Can also **receive** email (receipt rules → S3, SNS, Lambda).
- Deliverability: **DKIM, SPF, DMARC**, dedicated IPs, reputation dashboard.
- New accounts start in the **sandbox** (send only to verified addresses, low quota) — request production access.
- **Configuration sets** publish bounces, complaints, deliveries, opens, and clicks to CloudWatch, Data Firehose, or SNS.

> Gotcha: SNS email = simple notifications to confirmed subscribers. **SES** = application email with your own from-address, HTML templates, bulk sending.

---

## 10. Step Functions

Serverless **workflow orchestration** with visual **state machines** (Amazon States Language, JSON).

- State types: **Task, Choice, Parallel, Map, Wait, Pass, Succeed, Fail**.
- Built-in **Retry** (with backoff) and **Catch** per state — error handling without code.
- Integrations with 200+ AWS services (SDK integrations): Lambda, ECS/Fargate, Batch, Glue, SageMaker, DynamoDB, SNS, SQS, EventBridge, other state machines.
- Integration patterns:
  - **Request/Response** — call and move on.
  - **Run a Job (`.sync`)** — wait until the job (ECS task, Batch, Glue) finishes.
  - **Wait for callback (`.waitForTaskToken`)** — pause until something external returns the token, e.g. **human approval**.
- **Distributed Map** — massively parallel processing (up to 10,000 concurrent child executions) over items such as millions of S3 objects.

| | Standard | Express |
|---|---|---|
| Max duration | **1 year** | **5 minutes** |
| Execution semantics | **Exactly-once** | At-least-once (async) / at-most-once (sync) |
| Start rate | lower | **100,000+ per second** |
| Pricing | per **state transition** | per execution + duration/memory |
| History | 90 days, in the console | CloudWatch Logs |
| Use | Long-running, auditable, non-idempotent steps (payments, orders) | High-volume event processing, IoT ingestion, streaming transforms |

> Gotcha: "A Lambda chain needs more than 15 minutes, retries, branching, and human approval" → **Step Functions** (Standard).
> Gotcha: "Coordinate several Lambda functions with error handling and visual monitoring" → Step Functions, not Lambda calling Lambda.

---

## 11. SWF — Simple Workflow Service

- Older workflow service: **workers** do tasks, **deciders** (your code) choose the next step. Executions up to 1 year.
- AWS recommends **Step Functions for new applications**.
- Exam distinguishers for SWF: needs **external signals** to intervene in a running process, **child workflows that return results to the parent**, or explicit task routing with your own decider code.

---

## 12. Managed Workflows for Apache Airflow (MWAA)

- Managed **Apache Airflow**: workflows are **DAGs written in Python**, stored in **S3**.
- AWS runs the scheduler, workers (auto scaling), web server, and metadata DB in your VPC.
- Choose when the team already uses **Airflow** or wants open-source, portable orchestration of data/ETL pipelines with many operators.
- Step Functions vs MWAA: AWS-native, serverless, pay-per-use → Step Functions. Existing Airflow DAGs / Python-defined pipelines → MWAA.

---

## 13. Comparison: messaging and integration

| Service | Model | Ordering | Persistence | Choose when |
|---|---|---|---|---|
| **SQS** | Queue, consumers **pull** | FIFO option | up to 14 days | Decouple and buffer work; each message handled by one consumer |
| **SNS** | Pub/sub, **push** | FIFO topics | none (retries + DLQ) | Fan-out to many subscribers, notifications |
| **EventBridge** | Event bus with content-based rules | no | archive/replay | Route AWS/SaaS/app events to many targets, schedules |
| **Kinesis Data Streams** | Stream, ordered per shard | per shard | 24 h – 365 days, **replay** | Real-time analytics, several consumers reading the same stream (see [Data & ML](../06-data-ml/README.md)) |
| **Amazon MQ** | Broker (JMS/AMQP/MQTT) | yes | yes | Migrate apps that use standard broker protocols |
| **Step Functions** | Orchestration | — | execution history | Multi-step workflows with branching, retries, human steps |
| **MWAA** | Airflow DAGs | — | — | Existing Airflow / Python data pipelines |
| **AppFlow** | SaaS ↔ AWS data flows | — | — | No-code SaaS data integration |

## 14. Quick picker

| Need | Choose |
|---|---|
| Keep N healthy instances across AZs, scale on load | EC2 Auto Scaling group |
| Keep CPU around 50% | Target tracking policy |
| Known daily peak | Scheduled (or predictive) scaling |
| Replace instances that fail app health checks | ASG with ELB health checks |
| Run a script before an instance is terminated | Lifecycle hook (`Terminating:Wait`) |
| Serverless HTTP API in front of Lambda | API Gateway (HTTP API cheapest; REST for caching/usage plans/WAF) |
| API reachable only from inside a VPC | Private REST API + interface endpoint |
| Salesforce → S3 without code | AppFlow |
| Push notifications / email / SMS to subscribers | SNS |
| Same message to several independent consumers | SNS → multiple SQS (fan-out) |
| Buffer work between tiers | SQS Standard |
| Strict order + no duplicates | SQS FIFO |
| Migrate an app that uses ActiveMQ/RabbitMQ/JMS | Amazon MQ |
| React to AWS resource changes / SaaS events | EventBridge |
| Scheduled jobs | EventBridge Scheduler |
| Transactional/marketing email from an app | SES |
| Multi-step workflow, retries, human approval | Step Functions |
| Existing Airflow DAGs | MWAA |

## 15. Quick recap

- ASG: min/desired/max, launch template, multi-AZ, ELB health checks, target tracking first.
- Lifecycle hooks pause launch/terminate. Warm pools cut boot time. Instance refresh rolls out a new AMI.
- API Gateway: REST (cache, usage plans, WAF) vs HTTP (cheap). 29 s timeout, 10,000 rps default, 429 on throttle. VPC Link for private backends.
- SQS: retention 4 days default / 14 days max, visibility 30 s default / 12 h max, long polling up to 20 s, DLQ, FIFO 300 msg/s (3,000 batched).
- SNS = push fan-out with filter policies. SQS = pull buffer. EventBridge = rule-based event routing + schedules.
- Amazon MQ only for existing standard-protocol apps.
- Step Functions: Standard (1 year, exactly-once) vs Express (5 min, high volume). `.waitForTaskToken` for human approval.
- SWF is legacy (external signals, child workflows). MWAA = managed Airflow.

## 16. Questions

See [`questions.md`](questions.md)
