# 12 — Designing for Performance

> "Design High-Performing Architectures" is **24%** of the exam. This cross-cutting topic does not
> re-teach services — it covers **choosing the right resource type and size**, **caching**, **scaling**,
> and **latency patterns**, plus how to find and fix bottlenecks. Service details live in the linked topics.

---

## 1. Design principles (Well-Architected Performance Efficiency pillar)

### 5 design principles

| Principle | What it means in practice |
|---|---|
| **Democratize advanced technologies** | Consume complex tech as a managed service (ML, NoSQL, media transcoding) instead of building expertise in-house |
| **Go global in minutes** | Deploy in multiple Regions / use edge (CloudFront, Global Accelerator) for lower latency at low effort |
| **Use serverless architectures** | Lambda, Fargate, DynamoDB, S3 — no servers to manage, scaling handled by AWS |
| **Experiment more often** | Virtual, automatable resources make it cheap to A/B test instance types, storage, configs |
| **Consider mechanical sympathy** | Use the technology that best fits the access pattern (e.g., key-value vs relational, columnar for analytics) |

### Focus areas (best-practice areas)

| Area | Key questions |
|---|---|
| **Architecture selection** | Which services/patterns fit the workload? Managed vs self-managed? |
| **Compute and hardware** | Instance family/size, Graviton, accelerators, containers vs functions, scaling |
| **Data management** | Purpose-built database, storage type, caching, data access patterns |
| **Networking and content delivery** | Edge, placement, enhanced networking, hybrid connectivity, routing |
| **Process and culture** | KPIs, load testing, monitoring, reviewing new services/instance types |

---

## 2. Foundational areas of performance optimization

| Area | What to do | Tools / examples |
|---|---|---|
| **Selection** | Pick the right compute, storage, database, network for the access pattern | Instance families, EBS types, purpose-built DBs, CloudFront |
| **Review** | Re-evaluate as AWS releases new options | New instance generations, **Graviton**, gp2 → **gp3**, new DB engines |
| **Monitoring** | Measure and alarm on performance KPIs | **CloudWatch**, **X-Ray**, RDS **Performance Insights**, **Compute Optimizer** |
| **Trade-offs** | Trade consistency, durability, or space for speed | Caching, replication, compression, batching |

**Typical trade-offs:**

- **Caching** — lower latency and DB load **vs** possibly **stale data** (consistency). Tune with TTL.
- **Replication** (read replicas, Global Tables) — read scaling and locality **vs** replication lag.
- **Compression** — less network/storage I/O **vs** extra CPU.
- **Batching** — higher throughput and fewer API calls **vs** added latency per item.

---

## 3. Compute performance

See [`../02-compute`](../02-compute) for service depth.

### Instance selection

| Family | Optimized for | Example use |
|---|---|---|
| **M** (general purpose) | Balanced CPU/memory | Web/app servers |
| **C** (compute) | High CPU | Batch, encoding, HPC, gaming servers |
| **R / X** (memory) | Large RAM | In-memory DBs, caches, big data |
| **I / D** (storage) | High local disk IOPS / throughput | NoSQL, data warehousing on instance store |
| **P / G** (GPU) | Accelerated compute | ML training (P), graphics/inference (G) |
| **Inf / Trn** | AWS chips | **Inferentia** = inference, **Trainium** = training |
| **T** (burstable) | Low baseline + **CPU credits** | Dev/test, small, spiky workloads |

- **Graviton** (Arm, `g` suffix like `m7g`, `c7g`) — **best price-performance** for many Linux workloads; also for RDS, ElastiCache, Lambda, Fargate.
- **T instances**: earn credits below baseline, spend above. **Unlimited mode** (default for T3/T4g) bursts beyond credits for an extra charge.
  > Gotcha: T instance with **sustained high CPU** → move to **M/C**, not "add more credits".
- **Enhanced networking (ENA)** — higher bandwidth, higher PPS, lower latency; supported on current-generation instances.
- **EFA (Elastic Fabric Adapter)** — ENA + **OS-bypass** for tightly coupled **HPC / distributed ML** (MPI, NCCL).
- **Placement groups**:
  - **Cluster** — same AZ, close together → **lowest latency, highest throughput** between instances (HPC).
  - **Spread** — distinct hardware (max **7 running instances per AZ** per group) → resilience, not speed.
  - **Partition** — groups of racks for HDFS/Cassandra/Kafka.

### Scaling

| Policy | Use when |
|---|---|
| **Target tracking** | Keep a metric at a target (e.g., CPU 50%, ALB requests per target) — default choice |
| **Step / simple** | Different actions at different alarm thresholds |
| **Scheduled** | Known times (business hours, sale start) |
| **Predictive** | **Recurring daily/weekly patterns** — scales out **ahead** of forecasted load |

- **Warm pools** — keep pre-initialized instances (stopped, hibernated, or running) to cut **long boot/initialization** time.
- Scale on the right metric: SQS backlog per instance for workers, request count per target for web tiers.

### Serverless and containers

- **Lambda memory = CPU**: memory 128 MB–10,240 MB; CPU and network scale **proportionally**. CPU-bound function is slow → **raise memory**.
- **Cold starts**:
  - **Provisioned concurrency** — pre-initialized environments, consistent low latency (paid while configured).
  - **SnapStart** — snapshot of initialized environment for **Java, Python, .NET** runtimes; low/no extra effort.
- **Fargate** — serverless containers, no instance management. **EC2 launch type** — GPUs, specific instance types, steady high utilization (cheaper with RIs/Savings Plans).

---

## 4. Storage performance

See [`../03-storage`](../03-storage) for service depth.

### EBS

| Type | Performance profile | Pick for |
|---|---|---|
| **gp3** | Baseline **3,000 IOPS / 125 MB/s** at any size; IOPS and throughput **provisioned independently** of size | Default for most workloads; cheaper than gp2 |
| gp2 | IOPS tied to size (3 IOPS/GiB, burst) | Legacy — migrate to gp3 |
| **io2 Block Express** | Up to **256,000 IOPS**, 4,000 MB/s, sub-ms latency | Mission-critical, highest-IOPS databases |
| **st1** | Throughput-optimized HDD | Big data, logs, streaming sequential reads (not boot) |
| sc1 | Cold HDD, lowest cost | Infrequently accessed sequential data |
| **Instance store** | Physically attached NVMe, **lowest latency**, very high IOPS | Temp/scratch, caches, replicated data — **ephemeral** |

- **EBS-optimized instances** give dedicated EBS bandwidth (default on current generation); **instance** EBS bandwidth caps what volumes can reach.
- **RAID 0** across EBS volumes → aggregate IOPS/throughput (no redundancy). RAID 1 = mirroring.
> Gotcha: "Need more IOPS on gp2 without buying more storage" → **change to gp3** and provision IOPS.

### EFS

| Setting | Options |
|---|---|
| **Performance mode** | **General Purpose** (default, lowest latency — recommended) vs **Max I/O** (higher aggregate throughput, higher latency; legacy, not for Elastic throughput) |
| **Throughput mode** | **Elastic** (auto-scales, spiky/unpredictable — recommended), **Provisioned** (fixed, independent of size), **Bursting** (scales with stored size) |

### FSx

- **FSx for Lustre** — **HPC / ML / media**, sub-ms latency, massive parallel throughput, **links to S3** (lazy-load and export).
- FSx for Windows (SMB), NetApp ONTAP (multi-protocol), OpenZFS (NFS, low latency) — choose by protocol.

### S3

- **3,500 PUT/COPY/POST/DELETE** and **5,500 GET/HEAD** requests **per second per prefix**; no limit on prefixes → **spread keys across prefixes** to scale.
- **Multipart upload** — recommended > 100 MB, **required > 5 GB**; parallel parts, retry only failed parts.
- **Byte-range fetches** — parallel GETs of parts of an object; also fetch just a header.
- **Transfer Acceleration** — uploads/downloads over CloudFront edge + AWS backbone for **distant clients**.
- **S3 Express One Zone** — **directory buckets**, single AZ, **single-digit ms** latency, very high request rates (ML training, analytics scratch).
- **SSE-KMS** at very high request rates can hit **KMS quotas** → enable **S3 Bucket Keys**.
- **S3 Select** — legacy (not available to new customers); use Athena or client-side filtering instead.

---

## 5. Database performance

See [`../04-databases`](../04-databases) for service depth.

| Problem | Fix |
|---|---|
| Read-heavy relational load | **Read replicas** (RDS) / **Aurora Replicas** + **reader endpoint** (+ Aurora Auto Scaling of replicas) |
| Too many connections (Lambda, bursts) | **RDS Proxy** (connection pooling) |
| Repeated identical queries | **ElastiCache** (Redis OSS / Valkey / Memcached) |
| DynamoDB reads need **microseconds** | **DAX** (no app rewrite, DynamoDB API compatible) |
| Unpredictable DynamoDB traffic | **On-demand** mode; predictable → **provisioned + auto scaling** |
| Query DynamoDB by non-key attribute | **GSI** (add any time) |
| Slow analytics on OLTP DB | Move to **Redshift** (columnar, MPP) |

### Caching strategies

| Strategy | How | Pros | Cons |
|---|---|---|---|
| **Lazy loading (cache-aside)** | Read cache → on miss read DB and populate | Only requested data cached; node failure not fatal | **Miss penalty** (3 trips), **stale data** |
| **Write-through** | Write to DB **and** cache on every write | Cache always fresh | Write penalty, caches unread data (churn) |
| **TTL** | Expire keys after N seconds | Bounds staleness; combine with both above | Too short = more misses |

### DynamoDB key design

- Throughput is spread across partitions (each partition: **3,000 RCU / 1,000 WCU**).
- **Hot partition** = one key gets most traffic → throttling even if table capacity is unused.
- Fix: **high-cardinality partition key**, **write sharding** (random/calculated suffix), cache hot reads with DAX.
- **Adaptive capacity** helps uneven access but does not fix a bad key.

### Redshift

- **Columnar** storage + compression + **MPP** → fast aggregation over large data.
- **Distribution style** (AUTO, EVEN, KEY, ALL) minimizes data shuffling on joins; **sort keys** enable block skipping.
- **Concurrency scaling** — adds transient capacity for **bursts of concurrent queries**.
- **Materialized views** — precompute expensive joins/aggregations for dashboards. **Result caching** for repeated queries.

> Gotcha: "Purpose-built" is a performance answer: key-value at scale → DynamoDB; graph → Neptune;
> search → OpenSearch; time series → Timestream; OLAP → Redshift.

---

## 6. Networking and content delivery

See [`../01-vpc-networking`](../01-vpc-networking) for service depth.

| Service | Performance benefit | Pick when |
|---|---|---|
| **CloudFront** | Caches at **edge locations**; TLS termination near users; HTTP | Static **and dynamic** web content, APIs, video to global users |
| **Global Accelerator** | **2 static anycast IPs**, traffic enters AWS backbone at nearest edge; **TCP/UDP**; fast failover | Non-HTTP (gaming, VoIP, IoT), static IPs, fast regional failover |
| **Route 53 latency-based routing** | Answers DNS with the Region of lowest latency for the user | Multi-Region active-active apps |
| **API Gateway edge-optimized** | Requests routed through CloudFront POPs | Geographically distributed API clients |
| **S3 Transfer Acceleration** | Edge ingest + backbone to bucket | Long-distance uploads to S3 |
| **Direct Connect** | Private dedicated link → **consistent** bandwidth and latency | Hybrid with steady large transfers (VPN = internet, variable) |
| **VPC endpoints** | Private path to S3/DynamoDB/services, no NAT hop | Reduce NAT bottleneck/cost, keep traffic private |
| **Local Zones** | Compute close to large metro areas, **single-digit ms** | Media rendering, real-time gaming near users |
| **Wavelength** | Compute inside **5G carrier** networks | Ultra-low latency to mobile devices |

- **CloudFront tuning**: longer **TTL**, **cache policies** with a minimal cache key (fewer headers/cookies/query strings) → higher **cache hit ratio**; **Origin Shield** adds a central caching layer to reduce origin load.
- **Jumbo frames (9001 MTU)** supported inside a VPC; traffic through an IGW or across inter-Region peering uses **1500 MTU**.

> Gotcha: CloudFront = HTTP(S) caching. Global Accelerator = **no caching**, any TCP/UDP, static IPs.

---

## 7. Application integration and data

See [`../05-application-integration`](../05-application-integration) and [`../06-data-ml`](../06-data-ml).

- **API Gateway caching** — cache endpoint responses (TTL default **300 s**, max **3,600 s**) to cut backend calls and latency.
- **SQS** — buffer between tiers to **smooth spikes** and protect the DB; scale consumers on queue depth.
  Standard = nearly unlimited throughput; FIFO = lower throughput (higher with batching / high-throughput mode).
- **Kinesis Data Streams**: per shard **1 MB/s or 1,000 records/s in**, **2 MB/s out** (shared by consumers).
  - Need more throughput → **add shards** (or **on-demand** mode).
  - Many consumers each need full throughput → **enhanced fan-out** (2 MB/s **per consumer per shard**, push).
- **Batching** — SQS/SNS/Kinesis batch APIs, Lambda event source batch size → fewer calls, higher throughput.
- **Athena** — pay per data scanned; speed up and cut cost with **columnar formats (Parquet/ORC)**, **compression**, **partitioning** (e.g., by date), and fewer larger files.
- **EMR** — managed Spark/Hadoop; scale task nodes (Spot) for throughput.
- **OpenSearch** — fast full-text search and log analytics; offload search queries from the primary DB.

---

## 8. Performance testing and monitoring

See [`../08-management-governance`](../08-management-governance).

| Tool | Use for |
|---|---|
| **Load testing** (e.g., Distributed Load Testing on AWS solution, JMeter/Locust) | Find breaking points before production; validate scaling policies |
| **CloudWatch metrics / alarms** | CPU, latency, queue depth; trigger scaling. EC2 **detailed monitoring = 1-minute**; **memory/disk need the CloudWatch agent** |
| **X-Ray** | Distributed tracing, **service map**, find which downstream call adds latency |
| **Performance Insights** | DB load by wait event / SQL — find the slow query |
| **Compute Optimizer** | ML-based **right-sizing** for EC2, Auto Scaling groups, EBS, Lambda, ECS on Fargate, and more |
| **Trusted Advisor** | Performance checks (e.g., high-utilization instances, service limits, CloudFront config) |

---

## 9. Bottleneck → fix

| Symptom / bottleneck | Fix |
|---|---|
| EC2 CPU pegged on steady load | Larger/compute-optimized (C) instance, or scale out with ASG target tracking |
| T instance slows after a while | CPU credits exhausted → M/C family (or unlimited mode for occasional bursts) |
| Instances take minutes to boot during scale-out | **Warm pools**, golden AMI, **predictive scaling** |
| HPC nodes need low inter-node latency | **Cluster placement group** + **EFA** |
| Lambda CPU-bound / slow | **Increase memory** |
| Lambda cold-start latency | **Provisioned concurrency** or **SnapStart** |
| EBS IOPS too low on gp2 | **gp3** with provisioned IOPS; extreme → **io2 Block Express** |
| EFS slow with spiky load | **Elastic throughput** |
| HPC on S3 data | **FSx for Lustre** linked to S3 |
| S3 503 Slow Down on one prefix | **More prefixes**, randomize/spread keys |
| Large S3 uploads slow/failing | **Multipart upload**; distant users → **Transfer Acceleration** |
| Need single-digit ms object access | **S3 Express One Zone** |
| RDS overloaded by reads | **Read replicas** / Aurora reader endpoint, **ElastiCache** |
| DB connection exhaustion from Lambda | **RDS Proxy** |
| DynamoDB throttling on one key | Better partition key / **write sharding**; DAX for hot reads |
| Redshift slow under concurrent dashboards | **Concurrency scaling**, materialized views |
| Global users see high latency for web content | **CloudFront** (tune TTL/cache key, Origin Shield) |
| Global TCP/UDP app, static IPs | **Global Accelerator** |
| Hybrid link throughput inconsistent | **Direct Connect** |
| Repeated identical API calls | **API Gateway caching** / CloudFront |
| Traffic spikes overwhelm backend | **SQS** buffer + scale consumers |
| Kinesis write throttling | **More shards** / on-demand mode |
| Multiple Kinesis consumers starved | **Enhanced fan-out** |
| Athena queries slow and expensive | **Parquet/ORC + partitioning + compression** |

---

## 10. Quick picker

| Requirement | Design |
|---|---|
| Best price-performance for Linux compute | **Graviton** instances |
| Recurring traffic pattern | Predictive scaling (+ target tracking) |
| Consistent low-latency Lambda | Provisioned concurrency |
| Java/Python/.NET Lambda cold starts, low cost | SnapStart |
| General-purpose block storage | gp3 |
| Highest IOPS block storage | io2 Block Express |
| Shared Linux file system, spiky throughput | EFS (General Purpose + Elastic) |
| HPC parallel file system | FSx for Lustre |
| Cache: DynamoDB (microseconds) / RDS and sessions | DAX / ElastiCache |
| Global static + dynamic content | CloudFront |
| Global non-HTTP, static IPs | Global Accelerator |
| Users to the lowest-latency Region | Route 53 latency-based routing |
| Ultra-low latency to 5G devices / a metro area | Wavelength / Local Zones |

## 11. Quick recap

- Pillar principles: democratize, go global, serverless, experiment, mechanical sympathy.
- Foundational areas: **selection, review, monitoring, trade-offs** (cache = latency vs consistency).
- Compute: right family, Graviton, cluster PG + EFA, target tracking/predictive + warm pools; Lambda memory = CPU.
- Storage: gp3 3,000 IOPS / 125 MB/s independent of size; io2 BE for top IOPS; S3 3,500/5,500 per prefix.
- DB: replicas + reader endpoint, RDS Proxy, ElastiCache (lazy vs write-through + TTL), DAX, good partition keys.
- Network: CloudFront (cache), Global Accelerator (anycast TCP/UDP), Route 53 latency routing, Direct Connect.
- Integration/data: SQS buffer, Kinesis shards + enhanced fan-out, Athena Parquet + partitions.
- Measure: CloudWatch, X-Ray, Performance Insights, Compute Optimizer, load tests.

## 12. Questions

See [`questions.md`](questions.md)
