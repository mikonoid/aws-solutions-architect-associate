# 11 — Designing for Reliability

> Cross-cutting view of the **Design Resilient Architectures** domain (**26% of the exam**).
> The exam gives you an RTO/RPO, a budget, and a failure scenario (instance, AZ, region, dependency)
> and asks which features to "turn up": Multi-AZ, multi-region, backups, failover, retries, decoupling.
> Service details live in the service topics; this page lists the reliability knobs and patterns.

---

## 1. Design principles

### Well-Architected Reliability pillar — 5 design principles

| Principle | In practice |
|---|---|
| **Automatically recover from failure** | Health checks + alarms trigger automated replacement/failover (ASG, Multi-AZ, Route 53 failover) |
| **Test recovery procedures** | Game days, chaos experiments (**AWS Fault Injection Service**), restore tests |
| **Scale horizontally** | Many small resources instead of one big one; one failure affects a fraction of traffic |
| **Stop guessing capacity** | Auto Scaling, serverless, on-demand capacity modes |
| **Manage change through automation** | IaC (CloudFormation), CI/CD, blue/green and canary deployments |

### Resilience concepts

- **Fault isolation boundaries**: instance → **AZ** → **Region** → account. **Cells** (independent copies of a workload serving a subset of users) limit blast radius.
- **Static stability**: the system keeps working during a failure **without needing to make changes** (e.g., pre-provision enough capacity in each AZ so losing one AZ does not require launching instances).
- **Loose coupling**: queues/events between components so one slow or failed part does not cascade.
- **Idempotency**: repeating a request has the same effect (needed because retries and at-least-once delivery cause duplicates).
- **Retries with exponential backoff and jitter**: avoid synchronized retry storms; AWS SDKs retry with backoff by default.
- **Timeouts**: never wait forever on a dependency.
- **Circuit breaker**: stop calling a failing dependency for a while, fail fast.
- **Graceful degradation**: serve reduced functionality (cached/static content) instead of an error.
- **Health checks**: shallow (process up) vs deep (dependencies OK). A deep check can mark the whole fleet unhealthy when a shared dependency fails — use carefully.

### Availability math

- **Serial** (all must work): multiply. 99.9% × 99.9% = **~99.8%**.
- **Parallel / redundant** (any one is enough): 1 − (1 − A)ⁿ. Two independent 99.9% components = **99.9999%**.
- Every hard dependency lowers availability; redundancy raises it.

| Availability | Downtime per year |
|---|---|
| 99% | ~3.65 days |
| 99.9% | ~8.76 hours |
| 99.95% | ~4.38 hours |
| 99.99% | ~52.6 minutes |
| 99.999% | ~5.26 minutes |

---

## 2. Disaster recovery models

- **RPO** (Recovery Point Objective) — maximum acceptable **data loss**, measured as time ("lose at most 5 minutes of data"). Driven by backup/replication frequency.
- **RTO** (Recovery Time Objective) — maximum acceptable **downtime** until service is restored.
- Lower RPO/RTO = higher cost and complexity.

| Strategy | RPO / RTO | Cost | What runs in DR region | Typical AWS services |
|---|---|---|---|---|
| **Backup & Restore** | **Hours** | $ | Only backups (nothing running) | AWS Backup cross-region copy, EBS/RDS snapshot copy, S3 CRR, CloudFormation to rebuild |
| **Pilot Light** | **Tens of minutes** | $$ | **Data live** (replicated DB), app servers **off** or not deployed | RDS/Aurora cross-region replica, S3 CRR, AMIs, IaC to launch compute on failover |
| **Warm Standby** | **Minutes** | $$$ | **Scaled-down but fully functional** copy, always running | Same as pilot light + small ASG/ELB running, scale out on failover |
| **Multi-site Active/Active** | **Near zero** | $$$$ | **Full production**, serving traffic | Aurora Global Database, DynamoDB Global Tables, Route 53 latency/weighted, Global Accelerator |

- **Active/passive** (backup & restore, pilot light, warm standby): the DR region does not serve traffic until failover.
- **Active/active**: all regions serve traffic; must handle write conflicts (DynamoDB Global Tables: last writer wins).
- Pilot light vs warm standby: pilot light **cannot serve requests** until compute is started/deployed; warm standby can (at reduced capacity).

### Key DR building blocks

- **AWS Elastic Disaster Recovery (DRS)** — continuous block-level replication of servers (on-prem, other clouds, or EC2) into a low-cost staging area; launch recovery instances on demand. **RPO of seconds, RTO of minutes**. Supports failback. See [07](../07-migration-transfer/README.md).
- **AWS Backup** — central backup plans, **cross-region and cross-account copies**, **Vault Lock** (WORM), restore testing.
- **Route 53 failover routing** + health checks — switch DNS to the DR region.
- **Aurora Global Database** (RPO ~1 s, RTO ~1 min), **DynamoDB Global Tables** (multi-active), **S3 CRR** (with **Replication Time Control**: 99.99% of objects within 15 minutes).
- **Route 53 Application Recovery Controller (ARC)** — **routing controls** (highly available on/off switches for failover), **zonal shift** / zonal autoshift to move traffic away from an impaired AZ.
- **AWS Fault Injection Service (FIS)** — managed chaos experiments (stop instances, inject API errors, AZ power interruption scenarios) to **test recovery**.

> Gotcha: "Lowest cost, RTO/RPO of hours" → Backup & Restore. "DB must be current, servers can start on failover" → Pilot Light.
> "Must serve traffic immediately at reduced capacity" → Warm Standby. "Zero downtime, global users" → Active/Active.

---

## 3. Foundations of reliability

- **Service quotas** — hitting a limit is an outage. Monitor with **Service Quotas** (CloudWatch alarms on usage) and **Trusted Advisor** service limits checks. **Most quotas are per region** — raise them in the DR region too.
- **Network topology**:
  - **Non-overlapping CIDRs** across VPCs, regions, and on-prem (required for peering, TGW, VPN, DX routing). Plan IP space with **VPC IPAM**.
  - Leave room for growth (spare subnets per AZ, enough IPs for scaling and failover).
  - **Redundant hybrid connectivity**: Direct Connect + **Site-to-Site VPN as backup**, or two DX connections; **two DX locations** for maximum resiliency.
- **Change management** — IaC (CloudFormation), deployments via **blue/green**, **canary**, **linear** (CodeDeploy, Lambda aliases, API Gateway canary), automatic rollback on alarms.
- **Monitoring** — CloudWatch metrics, alarms, logs; AWS Health events; act automatically on alarms.
- **Backups** — automated, encrypted, copied out of region/account, and **regularly restored to prove they work**.
- **Testing** — load tests, game days, FIS experiments, DR drills against the stated RTO/RPO.

---

## 4. Network services

See [01 — VPC & networking](../01-vpc-networking/README.md).

- **Subnets in at least two AZs** for every tier (public, app, DB).
- **NAT Gateway is zonal** — one per AZ, with each private route table pointing to its own AZ's NAT GW. A single NAT GW is an AZ-level single point of failure.
- **ELB** — enable multiple AZs; **cross-zone load balancing** is on by default for ALB, off by default for NLB/GWLB. ELB health checks remove failed targets.
- **Route 53**:
  - Health checks: endpoint, **calculated** (combine checks), **CloudWatch alarm** based (for private resources — health checkers cannot reach private IPs).
  - Routing: **failover** (active/passive), **latency** (active/active, best region), **weighted** (gradual shifts, blue/green), **multivalue answer** (up to 8 healthy records), geolocation/geoproximity.
  - **Evaluate target health** on alias records pointing to an ELB.
- **Global Accelerator** — two static anycast IPs, health-based failover between regional endpoints **without DNS caching delays**; good for TCP/UDP and fast regional failover.
- **CloudFront origin groups** — primary + secondary origin; **origin failover** on chosen HTTP status codes or connection errors (for GET/HEAD/OPTIONS). Cached content keeps being served during origin issues.
- **Transit Gateway** — regional, highly available hub; attach a subnet in **each AZ**. Inter-region peering for multi-region networks.
- **Direct Connect resiliency** (DX Resiliency Toolkit):

| Model | Setup |
|---|---|
| Development & test | 2 connections on separate devices, **1 location** |
| High resiliency | 1 connection at each of **2 locations** |
| **Maximum resiliency** | 2 connections (separate devices) at each of **2 locations** |

- **Site-to-Site VPN** — every connection has **two tunnels** (to different AWS endpoints); configure both on the customer gateway. Use two customer gateway devices for device redundancy.

> Gotcha: "Private subnets in AZ-b lost internet when AZ-a failed" → NAT GW per AZ.

---

## 5. Storage

See [03 — Storage](../03-storage/README.md).

- **S3** — **11 nines durability**, data stored across **≥ 3 AZs** (except **One Zone-IA** and **Express One Zone**: single AZ).
  - **Versioning** protects against overwrite/delete; MFA Delete for extra safety.
  - **CRR / SRR** (require versioning on both buckets); CRR for regional DR, RTC for SLA-backed replication time.
  - **Object Lock** (governance/compliance) for WORM and ransomware protection.
- **EBS** — replicated **within one AZ only**. Protect with **snapshots** (stored regionally, copy cross-region).
  - **Data Lifecycle Manager** automates snapshot/AMI schedules and retention.
  - **Fast Snapshot Restore** removes first-read latency on restored volumes (faster recovery).
- **Instance store** — **ephemeral**: data lost on stop, termination, or host failure. Replicate at the application level or use EBS.
- **EFS** — **Regional** (multi-AZ) vs **One Zone** (cheaper, single AZ). **EFS replication** to another region or AZ for DR (failover = make the replica writable).
- **FSx** — **Multi-AZ** deployments for FSx for Windows File Server, NetApp ONTAP, and OpenZFS. FSx for Lustre is single-AZ (persistent vs scratch); back up or link to S3.
- **AWS Backup** — one policy across EBS, EC2, RDS/Aurora, DynamoDB, EFS, FSx, S3, and more; cross-region/account copies; Vault Lock.

> Gotcha: "Shared file storage must survive an AZ loss" → EFS Regional (not One Zone) or FSx Multi-AZ. "Survive a region loss" → replication/copies to another region.

---

## 6. Compute

See [02 — Compute](../02-compute/README.md) and [05 — Application integration](../05-application-integration/README.md) (ASG, ELB).

- **Auto Scaling group across ≥ 2 AZs** with **ELB health checks** (default is EC2 status checks only, which miss application failures). ASG rebalances across AZs.
- **Launch templates** (versioned) for repeatable instance configs.
- **Mixed instances policy**: multiple instance types + On-Demand base + Spot; **Capacity Rebalancing** replaces Spot instances proactively on rebalance recommendations.
- **Placement groups**: **spread** = each instance on distinct hardware (max **7 running instances per AZ** per group) for critical HA instances. Cluster = single AZ, low latency, **not** for HA.
- **EC2 auto-recovery** (simplified automatic recovery or a CloudWatch alarm `recover` action) — moves the instance to new hardware on a system status check failure; keeps instance ID, private/Elastic IPs, EBS volumes. Instance store data is lost.
- **Stateless design** — keep sessions in **ElastiCache** or **DynamoDB**, files in S3/EFS, so any instance can be replaced.
- **Lambda**:
  - Runs **across multiple AZs** by default (in a VPC, select subnets in multiple AZs).
  - Concurrency: regional account limit (default 1,000, soft); **reserved concurrency** guarantees capacity and caps a function; **provisioned concurrency** removes cold starts.
  - **Async invocations**: retried **2 more times** by default; then **DLQ** (SQS/SNS) or **on-failure destination**. Event source mappings (SQS, Kinesis, DynamoDB Streams) have their own retry/batch-split/failure-destination settings.
- **ECS / EKS** — services spread tasks across AZs; the EKS control plane runs across multiple AZs. **Fargate** removes node management.
- **Elastic Beanstalk deployment policies**: all at once (downtime), rolling, rolling with additional batch, **immutable** (new instances in a temporary ASG, safe rollback), traffic splitting (canary); blue/green via **swap environment URLs**.

> Lab: **Deploy a Lambda application and test scalability** — invoke it under load, watch concurrency and throttles in CloudWatch, set reserved/provisioned concurrency, and put an SQS queue in front to buffer bursts.

---

## 7. Databases

See [04 — Databases](../04-databases/README.md).

| Service | Reliability features to turn up |
|---|---|
| **RDS** | **Multi-AZ instance** (1 non-readable standby, sync, failover ~1–2 min) or **Multi-AZ DB cluster** (writer + **2 readable standbys** in 3 AZs, faster failover, MySQL/PostgreSQL); automated backups + **PITR** (up to 35 days); read replicas (promote for DR); **cross-region read replicas** and cross-region automated backups |
| **Aurora** | **6 copies across 3 AZs**; up to 15 replicas (automatic failover targets); **Global Database** (RPO ~1 s, RTO ~1 min); **Serverless v2** for elastic capacity; backtrack, cloning |
| **RDS Proxy** | Keeps client connections open during failover → faster, less disruptive failover |
| **DynamoDB** | Data in 3 AZs by default; **PITR** (up to 35 days), on-demand backups; **Global Tables** (multi-region, multi-active); **on-demand** mode for unpredictable traffic |
| **ElastiCache (Valkey / Redis OSS)** | **Multi-AZ with automatic failover** to a replica; **Global Datastore** for cross-region DR. Memcached has no replication |
| **Redshift** | **Multi-AZ** (RA3), automated **cross-region snapshot copy** |
| **DocumentDB / Neptune** | Cluster storage replicated across AZs, up to 15 replicas as failover targets; DocumentDB global clusters |

> Lab: **Set up a Multi-AZ DB cluster deployment** — create an RDS MySQL/PostgreSQL Multi-AZ DB cluster, send reads to the reader endpoint, trigger a failover, and watch the writer move.

> Gotcha: Read replica = read scaling (async, manual promotion). Multi-AZ = HA (automatic failover). Cross-region DR with RPO in seconds → Aurora Global Database / DynamoDB Global Tables.

---

## 8. Application integration

See [05 — Application integration](../05-application-integration/README.md).

- **SQS** — decouples producers/consumers and **buffers spikes**; messages stored redundantly across AZs; retention up to 14 days.
  - **Visibility timeout** must exceed processing time (else duplicate processing).
  - **DLQ** via redrive policy (`maxReceiveCount`) isolates poison messages; redrive back after fixing.
- **SNS** — fan-out to SQS/Lambda/HTTP; delivery retries; **DLQ per subscription** for undeliverable messages. SNS → multiple SQS queues = durable fan-out.
- **EventBridge** — target retries (default up to 24 h / 185 attempts) + **DLQ per target**; **archive and replay** events; **global endpoints** fail over custom event buses to a secondary region.
- **Step Functions** — `Retry` (interval, backoff rate, max attempts, jitter) and `Catch` per state; Standard workflows can run up to 1 year.
- **API Gateway** — **throttling** (account/stage/method, usage plans) protects back ends; **caching** reduces back-end load.
- **Amazon MQ** — **active/standby** broker pair across 2 AZs (ActiveMQ) or 3-node cluster across AZs (RabbitMQ).

> Gotcha: "Orders lost when the back end is overloaded" → put **SQS** between tiers and scale consumers on queue depth.

---

## 9. Data services

See [06 — Data & ML](../06-data-ml/README.md).

- **Kinesis Data Streams** — replicated across 3 AZs; retention 24 h default, up to **365 days**; consumers can **replay** from a position.
- **Amazon Data Firehose** — retries delivery; **backs up source or failed records to S3**.
- **MSK** — brokers spread across 2 or 3 AZs; use replication factor 3 and min in-sync replicas 2; **MSK Replicator** for cross-region.
- **Glue** — job **retries**, **job bookmarks** to resume incremental processing without reprocessing.
- **EMR** — **multiple primary nodes** (3) for HA; keep data in S3 (EMRFS) so clusters are disposable.
- **Athena / QuickSight** — serverless, managed availability; data durability comes from S3.

---

## 10. Migration and transfer

See [07 — Migration & transfer](../07-migration-transfer/README.md).

- **DMS** — **Multi-AZ replication instance** (standby in another AZ); full load + **CDC** keeps source and target in sync for minimal-downtime cutover.
- **DataSync** — verifies data integrity; incremental runs copy only changed data; scheduled tasks.
- **MGN** (migration) and **DRS** (DR) — continuous block-level replication; test launches before cutover/failover.
- **Snowball** — offline transfer when the network is too slow or unavailable.

---

## 11. Management services

See [08 — Management & governance](../08-management-governance/README.md).

- **CloudFormation** — rebuild identical stacks in a DR region from templates (key to backup & restore and pilot light).
  - **StackSets** — deploy across accounts and regions.
  - **Automatic rollback** on failed create/update; rollback triggers on CloudWatch alarms.
  - **Change sets** — preview changes before updating (spot replacements of stateful resources).
  - **DeletionPolicy** `Retain` / `Snapshot` (and `UpdateReplacePolicy`) protects data on delete/replacement; termination protection; drift detection.
- **CloudWatch** — alarms drive scaling, EC2 recover/reboot actions, SNS notifications; composite alarms reduce noise.
- **AWS Health Dashboard** — account-specific events; send them to **EventBridge** to automate responses.
- **Systems Manager Automation** — runbooks for remediation and DR steps; Patch Manager with maintenance windows.
- **AWS Resilience Hub** — define a **resiliency policy with RTO/RPO targets**, assess an application, get recommendations, run FIS tests.
- **Trusted Advisor** — **fault tolerance** checks (e.g., missing EBS snapshots, single-AZ RDS, unbalanced ASG AZs) and service limits.
- **Service Quotas** — view/request increases, alarm before you hit a limit.

> Lab: **Deploy and update the simplest architecture with CloudFormation** — create a stack, update it via a change set, and watch a failed update roll back automatically.

---

## 12. Security services

See [09 — Security](../09-security/README.md) and [10 — Designing for security](../10-design-security/README.md).

- **KMS multi-Region keys** — same key material and key ID in several regions, so data encrypted in the primary can be decrypted in the DR region. With single-region keys, re-encrypt with a DR-region key when copying.
- **Secrets Manager** — **replicate secrets** to the DR region; promote a replica to a standalone secret on failover.
- **ACM** — certificates are **regional**: request one in each region with ALB/API Gateway endpoints. **CloudFront requires the cert in us-east-1**.
- **IAM** — global; roles/policies work in every region (no replication needed). Avoid depending on control-plane changes during recovery (static stability).
- **Shield** — Standard is automatic and free; **Shield Advanced** adds the Shield Response Team, cost protection, and health-based detection (with Route 53 health checks).
- **WAF** — **rate-based rules** throttle floods from a single IP; managed rule groups.
- **Cognito** — user pools are **regional**; plan for region failure (no built-in cross-region user pool replication).

> Gotcha: "Encrypted snapshots/backups must be restorable in the DR region" → copy with a key in that region or use **KMS multi-Region keys**.

---

## Quick picker

| Requirement | Design |
|---|---|
| Survive an AZ failure (compute) | ASG across ≥ 2 AZs + ELB health checks |
| Survive an AZ failure (relational DB) | RDS Multi-AZ / Aurora replicas in other AZs |
| Readable standbys + faster failover, MySQL/PostgreSQL | RDS Multi-AZ DB cluster |
| Cheapest DR, RTO/RPO in hours | Backup & Restore (AWS Backup cross-region copy, IaC) |
| DB replicated, servers launched on disaster | Pilot Light |
| DR site must serve traffic immediately at low scale | Warm Standby |
| Near-zero RTO/RPO, global users | Multi-site active/active (Global Tables / Aurora Global DB + Route 53 latency) |
| Lift-and-shift servers with RPO seconds, RTO minutes | AWS Elastic Disaster Recovery |
| Cross-region relational DR, RPO ~1 s | Aurora Global Database |
| Multi-region writes, NoSQL | DynamoDB Global Tables |
| DNS failover to DR region | Route 53 failover routing + health checks |
| Fast regional failover without DNS caching | Global Accelerator |
| Content survives origin failure | CloudFront origin group (origin failover) |
| Private subnets keep internet if one AZ fails | NAT Gateway per AZ |
| Highest resiliency hybrid link | DX at 2 locations, 2 connections each (DX + VPN backup when cost matters) |
| Absorb traffic spikes, never lose requests | SQS between tiers + DLQ |
| Protect against accidental delete/ransomware | S3 Versioning + Object Lock, AWS Backup Vault Lock |
| Prove the system recovers | Fault Injection Service, Resilience Hub |
| Rebuild infra identically in another region | CloudFormation (StackSets) |
| Encrypted data usable in DR region | KMS multi-Region keys, Secrets Manager replication |

## Quick recap

- 5 principles: auto-recover, test recovery, scale horizontally, stop guessing capacity, automate change.
- Serial availability multiplies down; redundancy multiplies up. 99.99% ≈ 52.6 min/year.
- RPO = data loss, RTO = downtime. Backup & Restore → Pilot Light → Warm Standby → Active/Active (cost up, RTO/RPO down).
- AZ resilience: Multi-AZ everything (subnets, NAT GW per AZ, ASG, RDS Multi-AZ, EFS Regional).
- Region resilience: replication (S3 CRR, Aurora Global, DynamoDB Global Tables) + Route 53/Global Accelerator failover + IaC.
- EBS and instance store are AZ-bound; snapshots and AWS Backup copies give regional/cross-region protection.
- Decouple with SQS/SNS/EventBridge, add DLQs, retries with backoff + jitter, idempotent consumers.
- Quotas, KMS keys, secrets, and certificates are regional — prepare them in the DR region too.

## Questions

See [`questions.md`](questions.md)
