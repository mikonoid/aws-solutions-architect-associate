# 13 — Designing for Cost Optimization

> "Design Cost-Optimized Architectures" is **20% of the exam**. This cross-cutting topic does not
> re-teach each service — it lists the **cost levers** per category (pricing models, storage tiers,
> database modes, data transfer, managed services, governance) and the exam patterns that trigger them.
> Service details live in the linked topics.

---

## 1. Design principles (Well-Architected Cost Optimization pillar)

### 5 design principles

| Principle | What it means in practice |
|---|---|
| **Implement cloud financial management** | Build a FinOps capability: owners, processes, budgets, forecasts, cost-aware culture |
| **Adopt a consumption model** | Pay only for what you use; scale down or stop idle resources (dev running only business hours cuts ~70% of hours) |
| **Measure overall efficiency** | Track business output per dollar (cost per order/user), not just the total bill |
| **Stop spending money on undifferentiated heavy lifting** | Use managed/serverless services (RDS, Lambda, Fargate, S3) instead of running racks, OS, DB patching |
| **Analyze and attribute expenditure** | Tag and allocate costs to owners/workloads; showback/chargeback drives accountability |

### Focus areas (best-practice areas)

1. **Practice cloud financial management** — FinOps team, finance + tech partnership, cost-aware processes.
2. **Expenditure and usage awareness** — governance (Organizations, SCPs), tagging, monitoring (Budgets, Cost Explorer, CUR), decommissioning.
3. **Cost-effective resources** — right service, right size, right **pricing model** (RI/SP/Spot), right Region, data transfer design.
4. **Manage demand and supply resources** — throttling and **buffering (SQS)** for demand; **dynamic** (auto scaling) and **time-based** (schedules) supply.
5. **Optimize over time** — review new services/features (Graviton, gp3, new storage classes) and adopt them.

> Gotcha: "Pay only for what you use, turn off what you don't" = **adopt a consumption model**.
> "Use Lambda/RDS instead of managing servers" = **stop undifferentiated heavy lifting**.

---

## 2. Cost management tools

See [08 — Management & governance](../08-management-governance/README.md).

| Tool | What it does | Exam trigger |
|---|---|---|
| **Cost Explorer** | Visualize/filter costs (by service, account, tag), **forecasts**, **RI/SP purchase recommendations**, RI/SP utilization and coverage, **rightsizing recommendations** | "Analyze spend trends", "which Savings Plan to buy" |
| **AWS Budgets** | Cost, usage, **RI/SP utilization/coverage** budgets; alert on actual or **forecasted** spend (email/SNS); **budget actions** apply IAM policy/SCP or stop EC2/RDS | "Alert **before** we exceed", "automatically restrict" |
| **Cost and Usage Report (CUR) / Data Exports** | Most granular data (hourly, resource IDs, tags) delivered to **S3**; query with **Athena**, visualize with **QuickSight** | "Line-item detail", "SQL over billing data" |
| **Cost Anomaly Detection** | **ML-based** detection of unusual spend per service/account/tag/cost category; alerts via email/SNS | "Detect unexpected spikes without fixed thresholds" |
| **Cost allocation tags** | User-defined (`CostCenter`) and AWS-generated tags; **must be activated** in Billing (management account); not retroactive | "Tags don't show up in Cost Explorer" |
| **Cost Categories** | Rules that group costs (by account, tag, service) into business units | Map spend to teams |
| **Billing Conductor** | Custom **pro forma** rates/billing groups for **showback/chargeback** (resellers, internal teams) | "Bill BUs with custom rates" |
| **Pricing Calculator** | Estimate cost **before** building | "Estimate a new architecture" |
| **Organizations consolidated billing** | One bill; usage **aggregated for volume tiers**; **RI/SP discounts shared** across accounts (sharing can be turned off) | Multi-account discounts |
| **Trusted Advisor** (cost checks) | Idle/low-utilization EC2, idle load balancers, unassociated EIPs, underutilized EBS, idle RDS, RI optimization; full checks need Business+ support | "Find idle resources" |
| **Compute Optimizer** | **ML rightsizing** for EC2, ASG, EBS, Lambda, ECS on Fargate, RDS (opt-in) | "Right size based on utilization" |
| **Free Tier** | Always-free offers (e.g., Lambda 1M requests/month), trials; new accounts since mid-2025 get a credits-based free plan | Learning / PoC |

> Gotcha: **Budgets = alert/act on thresholds**; **Anomaly Detection = ML, no threshold needed**;
> **Cost Explorer = analyze and recommend**; **CUR = raw detail for your own analytics**.

---

## 3. Compute

See [02 — Compute](../02-compute/README.md).

### Pricing models

| Model | Discount vs On-Demand | Commitment / flexibility | Best for |
|---|---|---|---|
| **On-Demand** | none | none, per-second billing (Linux) | Short, spiky, unknown workloads |
| **Standard RI** | up to **72%** | 1/3 yr, fixed family; can modify AZ/size; **sell on RI Marketplace** | Steady, known instance type |
| **Convertible RI** | lower than Standard | 1/3 yr, **exchange** for other family/OS/tenancy | Steady, but may change type |
| **EC2 Instance Savings Plan** | up to **72%** | $/hour commitment; one **family in one Region**; any size/OS/tenancy/AZ | Steady, fixed family |
| **Compute Savings Plan** | up to **66%** | $/hour; **any family, Region, OS**; applies to **EC2, Fargate, Lambda** | Steady spend, changing tech |
| **SageMaker Savings Plan** | up to 64% | SageMaker usage | ML training/inference |
| **Spot** | up to **90%** | **2-minute interruption notice** | Fault-tolerant, stateless, flexible |
| **Dedicated Host** | On-Demand or reserved pricing | Physical server, socket/core visibility | **BYOL** per-socket/core licenses, compliance |
| **Dedicated Instance** | premium | Single-tenant hardware, no host control | Hardware isolation only |

- **Regional RI** — size flexibility (Linux, default tenancy), any AZ, **no capacity reservation**.
- **Zonal RI** — **reserves capacity** in one AZ. Alternative: **On-Demand Capacity Reservation** (no discount by itself) + Savings Plan.
- Payment options: All / Partial / No upfront (more upfront = bigger discount).
- **Spot Fleet / EC2 Fleet / ASG mixed instances** — On-Demand base + Spot percentage, many instance types.
  Allocation strategies: **price-capacity-optimized** (recommended), capacity-optimized, lowest-price, diversified.

> Gotcha: Savings Plans do **not** reserve capacity. "Guaranteed capacity in an AZ" → zonal RI or Capacity Reservation.

### Other compute levers

- **Rightsizing** — Compute Optimizer / Cost Explorer; downsize **before** buying commitments.
- **Graviton (Arm)** — better price-performance (AWS cites up to ~40%) for EC2, Lambda, Fargate, RDS, ElastiCache.
- **Auto Scaling** — scale in aggressively; **scheduled scaling** for known patterns; target tracking.
- **Stop dev/test off-hours** — **Instance Scheduler on AWS** or EventBridge + Lambda (EC2 and RDS).
- **Lambda vs containers vs EC2** — Lambda wins for low/spiky traffic (no idle cost); at **sustained high utilization**, containers/EC2 with Savings Plans become cheaper.
- **Fargate Spot** — up to 70% off for interruptible ECS tasks. **AWS Batch** with Spot compute environments.

---

## 4. Storage

See [03 — Storage](../03-storage/README.md).

### S3 storage classes

| Class | Min duration | Retrieval | Use |
|---|---|---|---|
| Standard | — | free | Hot data |
| **Intelligent-Tiering** | — | **no retrieval fees**; small per-object monitoring fee | **Unknown/changing access** |
| Standard-IA | **30 days**, 128 KB min billable | per-GB fee | Infrequent, ms access |
| One Zone-IA | 30 days | per-GB fee | Re-creatable infrequent data (one AZ) |
| Glacier Instant Retrieval | **90 days** | per-GB fee, ms | Quarterly access, instant |
| Glacier Flexible Retrieval | **90 days** | minutes to hours (bulk free) | Archives |
| Glacier Deep Archive | **180 days** | 12–48 hours | Cheapest; 7–10 yr compliance |

- **Lifecycle rules** — transition by age (objects must stay **30 days in Standard** before moving to IA classes), **expire** objects and **noncurrent versions**, **abort incomplete multipart uploads**. Objects < 128 KB are not transitioned by default.
- **S3 Storage Lens** (org-wide usage/cost insights) and **Storage Class Analysis** (when to move to IA).
- **Requester Pays** — the requester pays request and transfer costs for shared datasets.

> Gotcha: deleting/transitioning before the minimum duration still bills the full minimum. Tiny or short-lived objects → keep in Standard.

### Block, file, backup

- **EBS gp2 → gp3** — up to **20% cheaper per GB**, 3,000 IOPS / 125 MB/s baseline independent of size; modify in place (Elastic Volumes).
- Delete **unattached volumes** and old snapshots; **Data Lifecycle Manager** automates snapshot creation/retention.
- **EBS Snapshots Archive** — up to 75% cheaper, **90-day minimum**, restore takes 24–72 h.
- **st1/sc1 HDD** for throughput/cold sequential data.
- **EFS** lifecycle → **Infrequent Access** and **Archive** classes; **One Zone** classes for non-critical data.
- **FSx** — data **deduplication** (Windows, ONTAP), compression, ONTAP capacity-pool tiering, HDD storage options.
- **AWS Backup** — lifecycle to **cold storage** (90-day minimum) for supported resources (e.g., EFS, DynamoDB).

---

## 5. Databases

See [04 — Databases](../04-databases/README.md).

- **Right engine** — purpose-built is often cheaper (DynamoDB for key-value, Redshift for analytics) than an oversized RDS.
- **Aurora Serverless v2** — scales in fine ACU increments, can **pause to 0 ACUs**; for variable/intermittent load.
- **Aurora I/O-Optimized** — when I/O exceeds ~25% of Aurora spend; otherwise Aurora Standard.
- **Reserved instances / nodes** for steady 24/7 RDS, Aurora, ElastiCache, Redshift, OpenSearch.
- **Stop RDS/Aurora dev** — up to **7 days**, then AWS **auto-starts** it (schedule stop again, or snapshot + delete).
- **DynamoDB capacity**:
  - **On-demand** — unpredictable/spiky/new tables, pay per request.
  - **Provisioned + auto scaling** — steady/predictable traffic; cheaper. **Reserved capacity** for the provisioned baseline.
  - **Standard-IA table class** — lower storage price, higher request price; for storage-dominated, rarely read tables.
  - **TTL** deletes expired items for free.
- **Redshift** — **pause/resume** provisioned clusters, **Redshift Serverless** for intermittent use, Spectrum to keep cold data in S3.
- **ElastiCache / DAX** to offload reads — often cheaper than scaling up the DB. **Read replicas** for read scaling vs a bigger instance.

> Gotcha: Multi-AZ roughly doubles instance cost and is for HA, not performance — skip it on dev unless required.

---

## 6. Networking and data transfer

See [01 — VPC & networking](../01-vpc-networking/README.md).

| Traffic | Cost |
|---|---|
| Inbound from internet | **Free** |
| Outbound to internet | **Charged** (tiered) |
| Same AZ over **private IP** | **Free** |
| Between AZs (same Region) | **Charged** (each direction) |
| Between Regions | Charged |
| S3/EC2/ELB origin → **CloudFront** | **Free** |

- **NAT Gateway** — **per hour + per GB processed**. Heavy S3/DynamoDB traffic through NAT is a classic trap.
- **Gateway VPC endpoints (S3, DynamoDB)** — **free**; add a route table entry. **Interface endpoints** — per hour per AZ + per GB (still often cheaper than NAT).
- **CloudFront** — caches content, reduces origin load and egress; **price classes** limit edge locations to cut cost.
- **Direct Connect** — lower data transfer out rate than internet for large steady volumes; **VPN** cheaper for small volumes.
- **Public IPv4** — **every** public IPv4 address (in use or idle EIP) is billed hourly; release unused EIPs, consider IPv6.
- **Global Accelerator** — fixed fee + data transfer premium; it's for performance/static IPs/non-HTTP, **not a cost saver**. CloudFront for cacheable HTTP.
- Keep chatty tiers in the same AZ where HA allows; replicate cross-Region only when required.

---

## 7. Serverless, integration, and analytics levers

See [05 — Application integration](../05-application-integration/README.md) and [06 — Data & ML](../06-data-ml/README.md).

- **Serverless = pay per use, no idle** — Lambda, Fargate, DynamoDB on-demand, S3, Athena, Aurora Serverless.
- **SQS buffering** — absorb peaks so a **smaller worker fleet** sized for average load; scale workers on **backlog per instance**.
- **Kinesis Data Streams** — **on-demand** for unknown throughput; **provisioned** shards cheaper when predictable.
- **Athena** — billed **per TB scanned** → use **Parquet/ORC**, compression, **partitioning**; workgroups limit data scanned per query.
- **Glue** — serverless ETL per DPU-hour; **Flex** execution for non-urgent jobs.
- **EMR** — **task nodes on Spot** (no HDFS data), primary/core on On-Demand/RI; EMR Serverless for intermittent jobs; transient clusters.

See also [07 — Migration & transfer](../07-migration-transfer/README.md) for moving data cheaply (Snow Family vs network).

---

## 8. Cost governance

See [08 — Management & governance](../08-management-governance/README.md) and [10 — Designing for security](../10-design-security/README.md).

- **Tagging strategy** — mandatory `CostCenter`, `Owner`, `Environment`; **tag policies** (Organizations) standardize keys/values; activate as cost allocation tags.
- **SCPs** — deny `ec2:RunInstances` for expensive types (`ec2:InstanceType` condition) or unused Regions (`aws:RequestedRegion`).
- **Service Catalog** — users launch only **approved, pre-sized products**.
- **Budgets with actions** — auto-apply a restrictive IAM policy/SCP or stop instances at a threshold.
- **Showback** (report costs to teams) vs **chargeback** (actually bill teams) — Cost Categories, CUR, Billing Conductor.
- **Control Tower / account vending** with guardrails and budgets per account.

---

## 9. Cost trap → fix

| Cost trap | Fix |
|---|---|
| S3/DynamoDB traffic through NAT Gateway | **Gateway VPC endpoint** (free) |
| gp2 volumes everywhere | Migrate to **gp3** |
| Unattached EBS volumes, piles of snapshots | Delete; **DLM** retention; **Snapshots Archive** |
| Idle Elastic IPs / many public IPv4s | Release; use private subnets, ALB, IPv6 |
| Dev EC2/RDS running 24/7 | **Instance Scheduler**; stop nights/weekends |
| Steady 24/7 On-Demand fleet | **Savings Plans / RIs** after rightsizing |
| Oversized instances (CPU < 10%) | **Compute Optimizer** rightsizing, Graviton |
| Old logs in S3 Standard forever | **Lifecycle** to IA/Glacier, then **expire** |
| Incomplete multipart uploads, old versions | Lifecycle: **abort MPU**, expire noncurrent versions |
| Small objects lifecycled to IA/Glacier | Keep in Standard (128 KB min, per-object overhead) |
| Athena scanning full CSV datasets | **Parquet + partitions** |
| Global users downloading directly from S3/EC2 | **CloudFront** |
| Chatty cross-AZ microservices | Co-locate where possible; cache |
| Fleet sized for peak | **SQS** buffer + auto scaling |
| Low-traffic API on always-on EC2 | **Lambda + API Gateway** |
| Tags not visible in billing | **Activate** cost allocation tags |

---

## 10. Quick picker

| Requirement | Cheapest correct design |
|---|---|
| Steady 24/7 EC2, may change family/Region or move to Fargate/Lambda | **Compute Savings Plan** |
| Steady 24/7 EC2, fixed family and Region, max discount | **EC2 Instance Savings Plan** or **Standard RI** |
| Discount + capacity guaranteed in one AZ | **Zonal RI** (or Capacity Reservation + SP) |
| Fault-tolerant batch / CI / big data workers | **Spot** (Spot Fleet, Batch, EMR task nodes, Fargate Spot) |
| BYOL per-socket/core licenses | **Dedicated Hosts** |
| Unknown or changing S3 access pattern | **S3 Intelligent-Tiering** |
| Known aging pattern, long retention | **Lifecycle** → IA → Glacier/Deep Archive → expire |
| Archive rarely accessed, hours to restore OK | **Glacier Deep Archive** |
| Private subnet to S3/DynamoDB | **Gateway endpoint** |
| Reduce internet egress for static/global content | **CloudFront** |
| Spiky or unknown DynamoDB traffic | **On-demand** |
| Predictable DynamoDB traffic | **Provisioned + auto scaling** (+ reserved capacity) |
| Intermittent relational DB | **Aurora Serverless v2** |
| Warehouse used only in business hours | **Redshift pause/resume** or **Redshift Serverless** |
| Ad-hoc SQL on S3 | **Athena** + Parquet + partitions |
| Alert before forecasted overspend, auto-restrict | **AWS Budgets** + budget actions |
| Detect unusual spend automatically | **Cost Anomaly Detection** |
| Granular billing data queried with SQL | **CUR / Data Exports** → S3 → Athena |
| Block expensive instance types org-wide | **SCP** |
| Partners download your large dataset | **S3 Requester Pays** |

---

## 11. Quick recap

- 5 principles: cloud financial management, consumption model, measure efficiency, stop heavy lifting, attribute expenditure.
- Budgets = thresholds + actions; Anomaly Detection = ML; Cost Explorer = analyze + recommend; CUR = raw data in S3.
- User-defined cost allocation tags **must be activated**. Consolidated billing shares RI/SP and volume tiers.
- Compute SP = most flexible (EC2, Fargate, Lambda). EC2 Instance SP / Standard RI = biggest discount, least flexible.
- Spot up to 90%, 2-min notice; price-capacity-optimized. Dedicated Hosts for BYOL.
- S3 minimums: IA 30 days, Glacier IR/Flexible 90, Deep Archive 180. Intelligent-Tiering: no retrieval fees.
- gp3 ~20% cheaper than gp2. Snapshots Archive up to 75% cheaper, 90-day min.
- DynamoDB on-demand for spiky, provisioned + auto scaling for steady; Standard-IA table class for storage-heavy.
- RDS stop max 7 days. Redshift pause/resume or Serverless.
- Inbound free, cross-AZ charged, NAT per GB; gateway endpoints free; S3 → CloudFront free.
- SCPs + tag policies + Service Catalog + Budgets actions = cost governance.

## 12. Questions

See [`questions.md`](questions.md)
