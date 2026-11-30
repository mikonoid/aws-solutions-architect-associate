# 12 — Designing for Performance: practice questions

> Format: question → options → correct answer with why the others are wrong.
> Try to answer first, then expand the answer.

---

### Q1. A research team runs a tightly coupled MPI simulation on 32 EC2 instances. Inter-node latency is the bottleneck. What should the solutions architect do?

- A. Use a spread placement group across three AZs
- B. Use T3 instances with unlimited mode
- C. Launch the instances in a cluster placement group with Elastic Fabric Adapter (EFA)
- D. Put the instances behind an Application Load Balancer

<details><summary>Answer</summary>

**C.** A **cluster placement group** packs instances close together in one AZ, and **EFA** adds OS-bypass networking for MPI — lowest latency, highest throughput.

- A — spread maximizes hardware separation (resilience), increasing latency.
- B — burstable instances are not for sustained HPC CPU and do not improve networking.
- D — a load balancer does not help node-to-node communication.
</details>

---

### Q2. An application runs on a 500 GiB gp2 volume and needs a steady 10,000 IOPS. The data will not grow. What is the MOST cost-effective change?

- A. Modify the volume to gp3 and provision 10,000 IOPS
- B. Increase the gp2 volume size to get more baseline IOPS
- C. Change the volume to io2 Block Express
- D. Change the volume to st1

<details><summary>Answer</summary>

**A.** **gp3** lets you provision IOPS and throughput **independently of size** (baseline 3,000 IOPS / 125 MB/s) and is cheaper per GiB than gp2.

- B — gp2 IOPS scale with size (3 IOPS/GiB), so you pay for storage you do not need.
- C — works but costs more; io2 Block Express is for the highest IOPS/latency needs.
- D — st1 is HDD for sequential throughput, not random IOPS.
</details>

---

### Q3. A mission-critical OLTP database on EC2 needs more than 200,000 IOPS with sub-millisecond latency on a single persistent volume. Which storage meets this?

- A. gp3
- B. EFS with Max I/O performance mode
- C. Instance store
- D. EBS io2 Block Express

<details><summary>Answer</summary>

**D.** **io2 Block Express** supports up to **256,000 IOPS** with sub-ms latency and high durability.

- A — gp3 cannot reach that IOPS level on a single volume.
- B — a network file system with higher latency; not a block volume for OLTP.
- C — very fast but **ephemeral**; data is lost on stop/termination.
</details>

---

### Q4. An application writes millions of small log objects per hour to one S3 bucket using a single key prefix and receives HTTP 503 Slow Down errors. What is the BEST fix?

- A. Enable S3 Transfer Acceleration
- B. Distribute the objects across multiple key prefixes
- C. Enable S3 Versioning
- D. Switch to S3 Standard-IA

<details><summary>Answer</summary>

**B.** S3 supports **3,500 PUT/COPY/POST/DELETE** requests per second **per prefix**. Spreading keys across more prefixes scales request throughput linearly.

- A — speeds up long-distance transfers, not per-prefix request limits.
- C — adds versions, does not increase request rate.
- D — storage class does not change request rate limits and adds retrieval fees.
</details>

---

### Q5. Users on several continents upload 2 GB video files to a single S3 bucket in us-east-1. Uploads are slow and sometimes fail and restart from the beginning. Which approach improves upload speed and reliability?

- A. Use S3 Select
- B. Enable S3 Cross-Region Replication
- C. Enable S3 Transfer Acceleration and use multipart upload
- D. Put an Application Load Balancer in front of the bucket

<details><summary>Answer</summary>

**C.** **Transfer Acceleration** routes uploads through the nearest edge location and the AWS backbone. **Multipart upload** sends parts in parallel and retries only failed parts.

- A — S3 Select filters object contents on read (and is legacy); not for uploads.
- B — replicates after upload; does not speed up the upload itself.
- D — an ALB cannot front S3 for uploads like this.
</details>

---

### Q6. A Java Lambda function behind API Gateway has long cold starts during occasional traffic spikes. The team wants to reduce startup latency with minimal cost and no code changes. What should they use?

- A. Increase the function timeout
- B. Move the function into a VPC
- C. Reserved concurrency
- D. Lambda SnapStart

<details><summary>Answer</summary>

**D.** **SnapStart** snapshots the initialized execution environment (Java, Python, .NET) and resumes from it, cutting cold-start time without paying for always-on environments.

- A — timeout does not affect initialization latency.
- B — VPC attachment does not reduce cold starts.
- C — reserved concurrency caps/guarantees concurrency; it does not pre-initialize environments (that is provisioned concurrency, which costs more).
</details>

---

### Q7. A Lambda function that resizes images is CPU-bound and takes too long. It is configured with 256 MB of memory and uses little of it. What is the simplest way to make it faster?

- A. Increase the memory setting
- B. Increase the function timeout
- C. Add a Lambda layer with the image library
- D. Configure reserved concurrency

<details><summary>Answer</summary>

**A.** Lambda allocates **CPU proportionally to memory**. Raising memory gives more CPU and often lowers total cost because the function runs shorter.

- B — lets it run longer, does not make it faster.
- C — packaging change, no performance gain.
- D — controls concurrency, not per-invocation speed.
</details>

---

### Q8. An e-commerce site on RDS MySQL serves the same product catalog queries thousands of times per minute. Catalog data changes a few times a day. The DB is overloaded. What reduces load and latency the MOST?

- A. Enable Multi-AZ
- B. Add Amazon ElastiCache with lazy loading and a TTL
- C. Increase backup retention
- D. Switch storage to st1

<details><summary>Answer</summary>

**B.** **ElastiCache** with **lazy loading** caches only requested items; a **TTL** bounds staleness for rarely changing data.

- A — HA only; the standby does not serve reads.
- C — unrelated to performance.
- D — HDD is worse for database random I/O.
</details>

---

### Q9. A gaming leaderboard on DynamoDB needs read latency in microseconds. The team does not want to change application logic beyond swapping the SDK client. What should they use?

- A. DynamoDB Global Tables
- B. A Global Secondary Index
- C. DynamoDB Accelerator (DAX)
- D. DynamoDB Streams

<details><summary>Answer</summary>

**C.** **DAX** is an in-memory cache compatible with the DynamoDB API, delivering **microsecond** reads.

- A — multi-Region replication, still millisecond reads.
- B — new query pattern, not a cache.
- D — change data capture, not read acceleration.
</details>

---

### Q10. A DynamoDB table uses `event_date` as the partition key. Writes are throttled every day even though consumed capacity is well below the table's provisioned capacity. What is the cause and fix?

- A. The table needs a Local Secondary Index
- B. Switch to strongly consistent reads
- C. Enable DynamoDB Streams
- D. A hot partition — use a high-cardinality partition key or add a random suffix (write sharding)

<details><summary>Answer</summary>

**D.** All writes for the day go to one key → **one partition** (each partition is limited to 1,000 WCU). A high-cardinality key or **write sharding** spreads the load.

- A — LSIs do not change partition distribution of writes (and must be created at table creation).
- B — affects reads, not write throttling.
- C — streams do not change write throughput.
</details>

---

### Q11. A media company serves static images and dynamic personalized pages from an ALB in eu-west-1 to users worldwide. Users far from Europe report slow page loads. What is the BEST solution?

- A. Put Amazon CloudFront in front of the ALB with appropriate cache policies
- B. Increase the ALB idle timeout
- C. Use larger EC2 instances
- D. Add a NAT gateway

<details><summary>Answer</summary>

**A.** **CloudFront** caches static content at edge locations and accelerates dynamic content over the AWS backbone with persistent connections to the origin.

- B — does not reduce latency.
- C — does not fix network distance.
- D — for outbound traffic from private subnets, unrelated.
</details>

---

### Q12. A multiplayer game uses UDP and runs in two Regions. Players need low latency, clients must connect to fixed IP addresses, and failover between Regions must take seconds. What should be used?

- A. CloudFront with two origins
- B. AWS Global Accelerator
- C. Route 53 simple routing
- D. S3 Transfer Acceleration

<details><summary>Answer</summary>

**B.** **Global Accelerator** provides **two static anycast IPs**, supports **TCP and UDP**, routes over the AWS backbone, and fails over quickly based on health checks.

- A — CloudFront is for HTTP(S), not UDP gaming traffic.
- C — no latency awareness; DNS caching slows failover.
- D — S3-only upload acceleration.
</details>

---

### Q13. A company runs identical stacks in us-east-1, eu-central-1, and ap-southeast-1. Each user should be sent to the Region that gives them the lowest network latency. Which DNS feature should be used?

- A. Route 53 geolocation routing
- B. Route 53 weighted routing
- C. Route 53 latency-based routing
- D. Route 53 simple routing with multiple values

<details><summary>Answer</summary>

**C.** **Latency-based routing** returns the Region with the lowest measured latency for the user.

- A — routes by user location (compliance/localization), which is not always the lowest latency.
- B — splits traffic by percentage.
- D — random choice, no latency awareness.
</details>

---

### Q14. Analysts run Amazon Athena queries over several TB of CSV logs in S3. Queries are slow and expensive, and most filter by date. Which TWO actions improve performance and reduce cost? (Choose two.)

- A. Move the data to S3 Glacier Flexible Retrieval
- B. Convert the data to a compressed columnar format such as Apache Parquet
- C. Enable S3 Versioning
- D. Split the data into millions of very small files
- E. Partition the data by date in S3 and in the table definition

<details><summary>Answer</summary>

**B and E.** **Parquet** (columnar, compressed) lets Athena read only needed columns; **date partitioning** lets it skip irrelevant data. Both reduce data scanned, which drives both speed and cost.

- A — Athena cannot query archived Glacier Flexible Retrieval objects directly.
- C — versioning adds storage, no query benefit.
- D — many tiny files increase overhead; fewer larger files are better.
</details>

---

### Q15. A Kinesis Data Streams stream has five consumer applications reading the same shards. Consumers fall behind because they share each shard's read throughput. What should be done?

- A. Enable enhanced fan-out for the consumers
- B. Increase the data retention period
- C. Replace Kinesis with SNS
- D. Reduce the number of shards

<details><summary>Answer</summary>

**A.** **Enhanced fan-out** gives each registered consumer its own **2 MB/s per shard** with push delivery, instead of sharing 2 MB/s per shard.

- B — keeps data longer but does not add read throughput.
- C — loses ordering and replay; redesign without need.
- D — reduces total throughput.
</details>

---

### Q16. During flash sales, an order API receives traffic bursts ten times normal load, and the database behind it becomes overloaded. Orders can be processed within a few minutes. What is the MOST effective design change?

- A. Add a larger RDS instance class only for the sale
- B. Enable API Gateway caching for POST requests
- C. Use Route 53 weighted routing
- D. Put an Amazon SQS queue between the API and the order workers

<details><summary>Answer</summary>

**D.** **SQS** absorbs bursts and lets workers process at a sustainable rate (scale workers on queue depth), protecting the database.

- A — reactive and may still be overwhelmed by sudden bursts.
- B — writes are not cacheable; caching is for repeated reads.
- C — distributes traffic between endpoints, does not smooth spikes.
</details>

---

### Q17. A web application on an Auto Scaling group has a predictable traffic peak every weekday morning. New instances take about 10 minutes to initialize, so users see slow responses at the start of the peak. Which TWO actions solve this? (Choose two.)

- A. Enable predictive scaling for the Auto Scaling group
- B. Use a spread placement group
- C. Configure a warm pool of pre-initialized instances
- D. Reduce the health check grace period to zero
- E. Switch to simple scaling with a long cooldown

<details><summary>Answer</summary>

**A and C.** **Predictive scaling** forecasts the recurring pattern and launches capacity **ahead** of demand; a **warm pool** keeps pre-initialized instances ready, cutting the 10-minute initialization delay.

- B — placement for resilience, not scaling speed.
- D — instances could be marked unhealthy before they finish initializing.
- E — slower and less responsive than target tracking/predictive.
</details>

---

### Q18. A microservices application shows high end-to-end latency, but each team says its service is fast. How can the architect find which downstream call adds the latency?

- A. Enable VPC Flow Logs
- B. Instrument the services with AWS X-Ray and review the service map and traces
- C. Enable AWS CloudTrail data events
- D. Run AWS Trusted Advisor security checks

<details><summary>Answer</summary>

**B.** **X-Ray** traces requests across services and shows per-segment latency and the **service map**.

- A — network metadata, no application latency breakdown.
- C — API auditing, not performance tracing.
- D — security checks do not trace requests.
</details>

---

### Q19. A company has hundreds of EC2 instances and suspects many are over- or under-provisioned. It wants data-driven instance type recommendations based on historical utilization. Which service should it use?

- A. AWS Config
- B. Amazon Inspector
- C. AWS Compute Optimizer
- D. AWS Systems Manager Patch Manager

<details><summary>Answer</summary>

**C.** **Compute Optimizer** analyzes CloudWatch utilization history and recommends right-sized instance types (also for ASGs, EBS, Lambda, ECS on Fargate).

- A — configuration compliance, not sizing.
- B — vulnerability scanning.
- D — OS patching.
</details>

---

### Q20. A t3.medium instance runs a batch job with constantly high CPU. Performance is throttled in standard mode, and in unlimited mode the surplus credit charges are high. What should the architect recommend?

- A. Switch to a t2.medium
- B. Add a second EBS volume
- C. Enable detailed monitoring
- D. Move to a compute-optimized (C family) or general-purpose (M family) instance

<details><summary>Answer</summary>

**D.** Burstable T instances suit low average CPU. **Sustained** high CPU belongs on a fixed-performance family such as **C** or **M** (consider Graviton for price-performance).

- A — still burstable, older generation.
- B — storage does not fix CPU.
- C — better visibility, same throttling.
</details>

---

### Q21. Hundreds of Linux instances share a file system whose throughput needs are spiky and unpredictable. The team does not want to provision or manage throughput. Which configuration fits best?

- A. Amazon EFS with General Purpose performance mode and Elastic throughput
- B. Amazon EFS with Provisioned throughput set to the peak value
- C. A single EBS gp3 volume with Multi-Attach
- D. Amazon S3 mounted with an NFS client

<details><summary>Answer</summary>

**A.** **Elastic throughput** scales automatically with demand and bills for usage; **General Purpose** gives the lowest latency.

- B — you pay for peak throughput all the time and must manage it.
- C — Multi-Attach is io1/io2 only and needs a cluster-aware file system; not for hundreds of instances.
- D — S3 is object storage, not a native NFS file system.
</details>

---

### Q22. A genomics pipeline processes datasets stored in S3 on a fleet of EC2 instances. It needs a shared POSIX file system with sub-millisecond latency and hundreds of GB/s of throughput, and results must be written back to S3. What should be used?

- A. Amazon EFS with Bursting throughput
- B. Amazon FSx for Lustre linked to the S3 bucket
- C. Amazon FSx for Windows File Server
- D. S3 Glacier Instant Retrieval

<details><summary>Answer</summary>

**B.** **FSx for Lustre** is built for HPC, delivers massive parallel throughput and low latency, and integrates with S3 (lazy-load input, export results).

- A — general-purpose NFS, not tuned for this HPC scale.
- C — SMB for Windows workloads.
- D — archive storage class, not a file system.
</details>

---

### Q23. A Redshift cluster performs well most of the day, but query queues build up when hundreds of analysts open dashboards at 9 a.m. What is the MOST efficient way to handle the burst?

- A. Resize the cluster to double the nodes permanently
- B. Move the data to RDS PostgreSQL
- C. Enable Redshift concurrency scaling
- D. Enable Multi-AZ on RDS

<details><summary>Answer</summary>

**C.** **Concurrency scaling** adds transient capacity automatically for bursts of concurrent queries and removes it afterward.

- A — pays for peak capacity all day.
- B — an OLTP engine is slower for analytics at this scale.
- D — wrong service; HA, not query concurrency.
</details>

---

### Q24. A REST API on API Gateway returns exchange rates that change once per minute. Thousands of clients request the same data every second, driving up Lambda invocations and latency. What is the simplest fix?

- A. Increase Lambda memory
- B. Switch the API to a private endpoint
- C. Add an SQS queue in front of Lambda
- D. Enable API Gateway stage caching with a TTL of about 60 seconds

<details><summary>Answer</summary>

**D.** **API Gateway caching** returns cached responses for the TTL, cutting backend invocations and latency.

- A — faster per call but the same number of calls.
- B — changes accessibility, not performance.
- C — synchronous GET responses cannot be served from a queue.
</details>

---

### Q25. An Aurora MySQL cluster has three Aurora Replicas. The application sends all reads to one replica's instance endpoint, which is overloaded while the others are idle. Read traffic also grows during the day. What should the architect do?

- A. Point reads to the reader endpoint and configure Aurora Auto Scaling for replicas
- B. Point reads to the cluster (writer) endpoint
- C. Convert the cluster to Aurora Global Database
- D. Enable Backtrack

<details><summary>Answer</summary>

**A.** The **reader endpoint** load-balances connections across replicas, and **Aurora Auto Scaling** adds/removes replicas based on load.

- B — sends reads to the writer, increasing its load.
- C — for cross-Region DR and local reads, not in-Region balancing.
- D — point-in-time rewind, unrelated to performance.
</details>

---

### Q26. An ML training job in one AZ repeatedly reads millions of small objects and needs consistent single-digit-millisecond access latency from object storage. Which option fits best?

- A. S3 Standard with Transfer Acceleration
- B. S3 Express One Zone directory bucket in the same AZ as the compute
- C. S3 Glacier Instant Retrieval
- D. S3 Intelligent-Tiering

<details><summary>Answer</summary>

**B.** **S3 Express One Zone** offers **single-digit-millisecond** latency and very high request rates, co-located with compute in one AZ.

- A — acceleration is for long-distance transfers, not low-latency in-Region access.
- C — millisecond retrieval but optimized for rarely accessed data with retrieval fees.
- D — cost optimization by access tiers, not lower latency.
</details>

---

### Q27. A backup tool uploads 50 GB files to S3 over a fast network, but each upload uses a single stream and takes hours. Downloads of the same files for restores are also slow. What should the team do?

- A. Store the files in S3 One Zone-IA
- B. Use multipart upload with parallel parts, and parallel byte-range GETs for downloads
- C. Enable S3 Object Lock on the bucket
- D. Compress the files with a higher compression level on a single thread

<details><summary>Answer</summary>

**B.** **Multipart upload** sends parts in parallel, and failed parts can be retried individually. **Byte-range fetches** download parts of an object in parallel. Together they use the available bandwidth.

- A — a storage class does not change transfer speed.
- C — retention control, not performance.
- D — single-threaded work stays the bottleneck.
</details>

---

### Q28. An application caches product data in ElastiCache using lazy loading. After a price changes in the database, users sometimes see the old price until the cache entry expires. Reads must always show current data, and writes are relatively rare. What should be changed?

- A. Increase the TTL of cache entries
- B. Add more read replicas to the cache cluster
- C. Use a write-through strategy that updates the cache whenever the database is written
- D. Remove the cache and read directly from the database

<details><summary>Answer</summary>

**C.** **Write-through** updates the cache at the same time as the database, so cached data is never stale. Because writes are rare, the extra write cost is small. A TTL is still useful to expire unused keys.

- A — makes staleness worse.
- B — adds read capacity; replicas serve the same stale data.
- D — loses the performance benefit.
</details>

---

### Q29. A DynamoDB table uses `orderId` as its partition key. A new feature must list all orders for a given `customerId` sorted by date. The current implementation uses a Scan with a filter and is slow and expensive. What should be done?

- A. Increase the table's read capacity units
- B. Enable DynamoDB Streams
- C. Add DAX in front of the table
- D. Create a global secondary index with `customerId` as the partition key and `orderDate` as the sort key

<details><summary>Answer</summary>

**D.** A **GSI** on `customerId` + `orderDate` lets the application use an efficient **Query** that returns only the relevant items in sorted order, instead of scanning the whole table.

- A — a Scan still reads every item.
- B — change capture, not query access.
- C — caches results but does not fix the access pattern.
</details>

---

### Q30. A network appliance running on EC2 needs higher packets per second and lower latency between instances. The instance type supports it, but the feature is not enabled on the AMI. What should be enabled?

- A. Enhanced networking with the Elastic Network Adapter (ENA)
- B. A second elastic network interface
- C. Detailed CloudWatch monitoring
- D. An Elastic IP address

<details><summary>Answer</summary>

**A.** **Enhanced networking (ENA)** uses SR-IOV to deliver higher bandwidth, higher PPS, and lower, more consistent latency on supported instance types.

- B — more interfaces do not raise per-instance network performance.
- C — monitoring only.
- D — addressing, not performance.
</details>

---

### Q31. A SaaS application's relational database sits nearly idle most of the day but receives sudden, unpredictable spikes that need up to 10 times the capacity within seconds. The team wants Aurora PostgreSQL compatibility with no manual resizing. What should they use?

- A. A provisioned Aurora cluster sized for the peak
- B. RDS for PostgreSQL with storage autoscaling
- C. Aurora Serverless v2
- D. Amazon DynamoDB on-demand

<details><summary>Answer</summary>

**C.** **Aurora Serverless v2** scales capacity in fine-grained increments within seconds based on load, between minimum and maximum ACUs you set.

- A — wastes capacity most of the day.
- B — storage autoscaling does not add compute.
- D — not relational or PostgreSQL compatible.
</details>

---

### Q32. A CloudFront distribution has a low cache hit ratio. Analysis shows that the cache key includes all headers, cookies, and query strings, although the origin only varies responses by the `lang` query string. The origin is also overloaded by requests from many edge locations. Which **two** actions improve performance? (Choose two.)

- A. Use a cache policy that includes only the `lang` query string in the cache key
- B. Lower the default TTL to 0 seconds
- C. Add more origins with a weighted origin group
- D. Enable Origin Shield in the Region closest to the origin
- E. Forward all viewer headers to the origin

<details><summary>Answer</summary>

**A and D.** A narrower **cache key** means more requests share the same cached object, which raises the hit ratio. **Origin Shield** adds a central caching layer, so fewer requests reach the origin.

- B — disables caching.
- C — origin groups are for failover, not weighted distribution.
- E — fragments the cache even more.
</details>

---

### Q33. A website on CloudFront needs to add security headers and rewrite URLs on every request at very high volume, with sub-millisecond execution and the lowest cost. The logic needs no network calls. What should be used?

- A. Lambda@Edge on origin request
- B. CloudFront Functions
- C. An ALB with listener rules
- D. API Gateway request mapping templates

<details><summary>Answer</summary>

**B.** **CloudFront Functions** run lightweight JavaScript at edge locations on viewer requests and responses, with sub-millisecond start-up and lower cost than Lambda@Edge. They suit header manipulation and URL rewrites.

- A — suitable for heavier logic with network access, but slower and more expensive.
- C — runs in one Region, after the request leaves the edge.
- D — not in front of a CloudFront website.
</details>

---

### Q34. A company runs a large fleet of x86 EC2 instances for a Java web application and wants better price-performance without rewriting the application. What should it evaluate first?

- A. Moving to the largest x86 instance size
- B. Dedicated Hosts
- C. Burstable T instances in unlimited mode
- D. AWS Graviton-based instance types (for example M7g or C7g)

<details><summary>Answer</summary>

**D.** **Graviton** (Arm) instances generally offer better price-performance than comparable x86 instances, and JVM-based applications usually run on them without code changes.

- A — more capacity, not better price-performance.
- B — for licensing and compliance needs.
- C — unsuitable for sustained high CPU.
</details>

---

### Q35. A batch job on EC2 needs very high random I/O on temporary scratch files that can be regenerated if lost. The lowest latency possible is required, and the files do not need to persist. Which storage should be used?

- A. NVMe instance store volumes
- B. An EBS sc1 volume
- C. Amazon EFS in Max I/O mode
- D. Amazon S3 Standard

<details><summary>Answer</summary>

**A.** **Instance store** is physically attached NVMe storage with extremely high IOPS and low latency. Its data is temporary, which is acceptable for regenerable scratch data.

- B — cold HDD, low performance.
- C — network file system with higher latency.
- D — object storage, not a low-latency block device.
</details>

---

### Q36. An internal API on API Gateway is called only by services running on EC2 in the same Region. It currently uses an edge-optimized endpoint, and latency is higher than expected. What change best reduces latency?

- A. Enable API caching with the largest cache size
- B. Add a CloudFront distribution in front of the API
- C. Switch to a Regional API endpoint (or a private endpoint if access is only from VPCs)
- D. Increase the Lambda function memory

<details><summary>Answer</summary>

**C.** **Edge-optimized** endpoints route requests through CloudFront, which helps geographically distributed clients but adds a hop for clients in the same Region. A **Regional** or **private** endpoint is more direct.

- A — helps only for repeated identical requests.
- B — adds the same extra hop.
- D — the extra latency comes from routing, not from compute.
</details>
