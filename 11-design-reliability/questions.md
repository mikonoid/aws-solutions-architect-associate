# 11 — Designing for Reliability: practice questions

> Format: question → options → correct answer with why the others are wrong.
> Try to answer first, then expand the answer.

---

### Q1. A company runs a non-critical internal application. It accepts an RPO of 24 hours and an RTO of 12 hours if the primary region fails, and wants the lowest possible DR cost. Which strategy fits?

- A. Warm standby in a second region
- B. Pilot light with an Aurora cross-region replica
- C. Backup and restore: AWS Backup copies to the second region and CloudFormation templates to rebuild
- D. Multi-site active/active with Route 53 latency routing

<details><summary>Answer</summary>

**C.** RPO/RTO in hours with lowest cost → **Backup & Restore**. Nothing runs in the DR region; infra is rebuilt from IaC and data restored from copied backups.

- A — always-running scaled-down stack; more expensive than needed.
- B — keeps a live replica running; more cost than required.
- D — most expensive option, built for near-zero RTO/RPO.
</details>

---

### Q2. An e-commerce site needs an RTO of about 20 minutes and an RPO of a few minutes for regional failure. The database must stay current in the DR region, but the company does not want to pay for running application servers there. Which strategy fits?

- A. Pilot light: cross-region database replica, AMIs and CloudFormation ready to launch the app tier on failover
- B. Backup and restore with daily snapshots copied to the DR region
- C. Warm standby with a scaled-down ASG always running in the DR region
- D. Active/active with DynamoDB Global Tables

<details><summary>Answer</summary>

**A.** **Pilot light** keeps the data layer live (low RPO) while compute is launched only during failover (tens of minutes RTO).

- B — daily snapshots give an RPO of up to 24 hours.
- C — meets the goals but pays for running app servers, which the company wants to avoid.
- D — highest cost, and requires a data model change.
</details>

---

### Q3. A trading platform must keep serving users with near-zero downtime and near-zero data loss even if an entire AWS Region fails. Users are spread across North America and Europe. Which design is best?

- A. Single region with RDS Multi-AZ and an ASG across three AZs
- B. Warm standby in Europe with Route 53 failover routing
- C. Pilot light in Europe with S3 CRR
- D. Active/active in two regions with DynamoDB Global Tables and Route 53 latency-based routing

<details><summary>Answer</summary>

**D.** **Multi-site active/active**: both regions serve traffic, Global Tables replicate writes between regions, and latency routing sends users to the closest healthy region.

- A — protects only against AZ failure, not region failure.
- B — RTO of minutes (scale-out and failover), not near zero.
- C — RTO of tens of minutes.
</details>

---

### Q4. A company runs 200 on-premises VMware servers and wants DR on AWS with an RPO of seconds and an RTO of minutes, without paying for full-size servers on AWS until a disaster. What should it use?

- A. AWS Backup with daily backups copied to S3
- B. AWS Elastic Disaster Recovery
- C. AWS Application Migration Service with a one-time cutover
- D. AWS DataSync to copy the VM disks every hour

<details><summary>Answer</summary>

**B.** **AWS Elastic Disaster Recovery (DRS)** continuously replicates block-level data to a low-cost staging area and launches recovery instances on demand: RPO of seconds, RTO of minutes.

- A — daily backups mean an RPO of up to 24 hours.
- C — MGN is for migration (one-time cutover), not ongoing DR.
- D — file copy tool; hourly copies cannot achieve RPO of seconds or bootable recovery.
</details>

---

### Q5. A global MySQL-compatible application needs cross-region DR with an RPO of about 1 second and an RTO of about 1 minute. Which solution meets this with the least operational effort?

- A. RDS MySQL with a cross-region read replica promoted manually
- B. Aurora MySQL Global Database with a secondary region
- C. RDS MySQL Multi-AZ DB cluster
- D. Hourly RDS snapshots copied to the second region

<details><summary>Answer</summary>

**B.** **Aurora Global Database** replicates storage to secondary regions with typically sub-second lag; promoting a secondary takes about a minute.

- A — async replica can work but lag and manual promotion make RPO/RTO less predictable and more effort.
- C — protects across AZs in one region only.
- D — RPO up to an hour, RTO much longer (restore).
</details>

---

### Q6. A web tier runs in an Auto Scaling group across two AZs behind an ALB. Instances sometimes return HTTP 500 errors because the application hangs, but the ASG never replaces them. What should be changed?

- A. Enable cross-zone load balancing on the ALB
- B. Add a CloudWatch alarm with the EC2 recover action
- C. Configure the ASG to use ELB health checks
- D. Move the instances into a cluster placement group

<details><summary>Answer</summary>

**C.** By default the ASG uses **EC2 status checks**, which only detect instance/hardware issues. **ELB health checks** let the ASG replace instances that fail application-level checks.

- A — balances traffic; does not replace unhealthy instances.
- B — recovers from underlying hardware failures, not application hangs.
- D — cluster placement groups reduce availability (single AZ, same rack proximity).
</details>

---

### Q7. Private subnets in two AZs share a single NAT gateway in AZ-a. During an AZ-a outage, instances in AZ-b lost outbound internet access. How do you fix this?

- A. Create a NAT gateway in each AZ and point each private route table to the NAT gateway in the same AZ
- B. Add a second internet gateway to the VPC
- C. Replace the NAT gateway with a larger instance type
- D. Enable cross-zone load balancing

<details><summary>Answer</summary>

**A.** A NAT gateway is **zonal**. For AZ independence, deploy **one per AZ** with AZ-specific route tables.

- B — a VPC can have only one internet gateway, and private subnets do not route to it directly.
- C — NAT gateways are managed and have no instance types; size is not the problem.
- D — an ELB setting, unrelated to NAT.
</details>

---

### Q8. A company's only connection between its data center and AWS is a single 10 Gbps Direct Connect link. Management wants a backup path at the lowest cost and accepts lower bandwidth during a DX failure. What should be added?

- A. A second Direct Connect connection at a different location
- B. A VPC peering connection
- C. A second virtual private gateway
- D. An AWS Site-to-Site VPN connection over the internet as backup

<details><summary>Answer</summary>

**D.** **Site-to-Site VPN as a backup** to DX is the low-cost resilient option; BGP prefers DX and fails over to the VPN.

- A — highest resiliency, but much more expensive.
- B — connects VPCs, not on-premises networks.
- C — a VPC supports only one attached VGW, and it adds no independent link; the single DX connection remains a single point of failure.
</details>

---

### Q9. A critical workload uses Direct Connect. The network team needs **maximum resiliency** that survives both a device failure and a complete DX location failure. Which design does AWS recommend?

- A. Two connections on separate devices at one DX location
- B. One connection at each of two DX locations
- C. One connection with a link aggregation group (LAG) of four ports
- D. Two connections on separate devices at each of two DX locations

<details><summary>Answer</summary>

**D.** **Maximum resiliency** model: separate connections terminating on separate devices in **more than one location**.

- A — "development and test" model; a location failure takes everything down.
- B — "high resiliency"; after losing one location, only a single connection remains.
- C — a LAG in one location is still a single location.
</details>

---

### Q10. An order-processing API writes directly to a back-end service that sometimes becomes overloaded during flash sales, causing lost orders. The company wants to stop losing orders with minimal code changes. Which TWO actions help? (Choose two.)

- A. Put an SQS queue between the API and the back end and have workers consume from it
- B. Increase the API Gateway timeout to the maximum
- C. Configure a dead-letter queue for messages that repeatedly fail processing
- D. Replace the back end with a larger single EC2 instance
- E. Disable retries in the client SDK

<details><summary>Answer</summary>

**A, C.** **SQS** buffers spikes and decouples the tiers, so orders wait instead of failing. A **DLQ** isolates poison messages so they are not lost or retried forever.

- B — longer waits do not add capacity; requests still fail under overload.
- D — vertical scaling is a single point of failure and still has a ceiling.
- E — removes resilience to transient errors.
</details>

---

### Q11. Workers process SQS messages and the same order is sometimes charged twice. Processing takes up to 2 minutes; the queue visibility timeout is 30 seconds. What is the BEST fix?

- A. Switch to SNS
- B. Increase the visibility timeout above the maximum processing time and make the consumer idempotent
- C. Decrease the message retention period
- D. Enable long polling

<details><summary>Answer</summary>

**B.** If processing exceeds the **visibility timeout**, the message becomes visible again and another worker processes it. Raise the timeout and make processing **idempotent** (at-least-once delivery).

- A — SNS is push fan-out, not a work queue.
- C — retention controls how long unprocessed messages are kept, not duplicates.
- D — reduces empty receives and cost, not duplicates.
</details>

---

### Q12. A Lambda function is invoked asynchronously by S3 events. Some events fail even after Lambda's automatic retries, and the team must keep the failed events for later analysis. What should they configure?

- A. Provisioned concurrency
- B. Reserved concurrency of 1
- C. An on-failure destination (or dead-letter queue) for the function
- D. A longer function timeout

<details><summary>Answer</summary>

**C.** For **asynchronous invocations**, Lambda retries twice by default; then it can send the event to an **on-failure destination** or a **DLQ** (SQS/SNS).

- A — removes cold starts; does not capture failures.
- B — limits concurrency; failed events would still be discarded.
- D — helps only if failures were timeouts, and still does not store failures.
</details>

---

### Q13. A team wants to prove that its application recovers automatically when an AZ becomes unavailable and when API calls to a dependency return errors. Which AWS service should they use?

- A. AWS Fault Injection Service
- B. AWS Trusted Advisor
- C. Amazon Inspector
- D. AWS Config

<details><summary>Answer</summary>

**A.** **AWS Fault Injection Service (FIS)** runs controlled chaos experiments (stop instances, inject API errors, AZ power interruption scenarios) to **test recovery procedures**.

- B — reports best-practice checks; it does not inject failures.
- C — vulnerability scanning.
- D — configuration compliance and history.
</details>

---

### Q14. A company wants to define RTO and RPO targets for each application, automatically assess whether the current architecture can meet them, and get improvement recommendations. Which service fits?

- A. AWS Health Dashboard
- B. AWS Resilience Hub
- C. Amazon CloudWatch Synthetics
- D. AWS Elastic Disaster Recovery

<details><summary>Answer</summary>

**B.** **AWS Resilience Hub** lets you set a **resiliency policy (RTO/RPO)**, assesses the application against it, and recommends improvements and tests.

- A — shows AWS service events affecting your account.
- C — canaries for endpoint monitoring.
- D — performs DR replication/recovery; it does not assess architectures against policies.
</details>

---

### Q15. A stateful web app stores user sessions in instance memory. When the ASG scales in or replaces an instance, users are logged out. How do you make the tier resilient?

- A. Enable sticky sessions on the ALB
- B. Use a spread placement group
- C. Store sessions in ElastiCache or DynamoDB so instances become stateless
- D. Increase the ASG minimum size

<details><summary>Answer</summary>

**C.** Externalize session state to a shared store (**ElastiCache** or **DynamoDB**); any instance can then serve any user and be replaced safely.

- A — sticky sessions still lose the session when that instance dies.
- B — reduces correlated hardware failure, but sessions are still lost.
- D — scale-in and replacements still terminate instances.
</details>

---

### Q16. An RDS PostgreSQL database must survive an AZ failure with failover typically under a minute and also provide readable standbys for read traffic. Which deployment fits?

- A. RDS Multi-AZ DB cluster deployment
- B. Single-AZ instance with three read replicas
- C. RDS Multi-AZ DB instance deployment
- D. Single-AZ instance with automated backups and PITR

<details><summary>Answer</summary>

**A.** A **Multi-AZ DB cluster** has one writer and **two readable standbys** in three AZs, with faster failover than a Multi-AZ instance.

- C — the standby is not readable and failover takes longer (typically 1–2 minutes).
- B — read replicas are async and need manual promotion.
- D — restore creates a new instance; RTO is much longer.
</details>

---

### Q17. A Lambda-based API connects to an Aurora cluster. During Aurora failovers, the application sees many connection errors and the database is overwhelmed by new connections. What should be added?

- A. Amazon RDS Proxy
- B. An Aurora custom endpoint
- C. A DynamoDB Accelerator (DAX) cluster
- D. Provisioned concurrency for the function

<details><summary>Answer</summary>

**A.** **RDS Proxy** pools connections and keeps client connections open during failover, routing them to the new writer — faster and smoother failovers.

- B — selects a subset of instances; no pooling or failover help.
- C — cache for DynamoDB only.
- D — removes cold starts; does not reduce DB connections or help failover.
</details>

---

### Q18. A company stores critical documents in S3 in us-east-1. Compliance requires a copy in another region with a predictable replication time and protection from accidental deletion. Which TWO actions meet the requirements? (Choose two.)

- A. Enable versioning on both buckets and configure Cross-Region Replication with S3 Replication Time Control
- B. Move objects to S3 One Zone-IA
- C. Enable S3 Transfer Acceleration
- D. Enable S3 Object Lock or MFA Delete to protect object versions from deletion
- E. Take EBS snapshots of the bucket

<details><summary>Answer</summary>

**A, D.** **CRR** (versioning required) with **RTC** gives an SLA-backed replication time. **Versioning + Object Lock / MFA Delete** protects against deletes.

- B — single AZ, lowers resilience.
- C — speeds uploads; it does not replicate.
- E — EBS snapshots apply to EBS volumes, not S3 buckets.
</details>

---

### Q19. An EC2 instance stores application data on its instance store volume. The data must survive instance stop and hardware failure. What should the architect recommend?

- A. Enable EC2 auto-recovery
- B. Store the data on an EBS volume with scheduled snapshots via Data Lifecycle Manager
- C. Use a cluster placement group
- D. Hibernate the instance instead of stopping it

<details><summary>Answer</summary>

**B.** Instance store is **ephemeral**. Use **EBS** (persistent) and automate backups with **DLM snapshots**.

- A — the recovered instance loses instance store data.
- C — placement does not make storage persistent.
- D — hibernation saves RAM to the EBS root volume; it does not preserve instance store data or help with hardware failure.
</details>

---

### Q20. A shared Linux file system must remain available if an AZ fails and must also be recoverable in another region with low RPO. Which solution fits?

- A. EFS One Zone with AWS Backup
- B. EBS Multi-Attach volume
- C. Instance store on each instance with rsync
- D. EFS Regional file system with EFS replication to another region

<details><summary>Answer</summary>

**D.** **EFS Regional** stores data across multiple AZs; **EFS replication** keeps a copy in another region for DR.

- A — One Zone is lost with its AZ; backups give a higher RPO.
- B — EBS Multi-Attach is single-AZ.
- C — ephemeral storage, fragile custom replication.
</details>

---

### Q21. A static website is served through CloudFront from an S3 bucket in us-east-1. The company wants the site to keep working if that bucket's region has problems. What should they do?

- A. Enable S3 Transfer Acceleration
- B. Increase the CloudFront cache TTL to one year
- C. Add a second CloudFront distribution in another region
- D. Replicate the bucket to another region with CRR and configure a CloudFront origin group with origin failover

<details><summary>Answer</summary>

**D.** A **CloudFront origin group** fails over to the secondary origin on configured error codes or connection failures; **CRR** keeps the secondary bucket in sync.

- A — speeds uploads only.
- B — helps only for cached objects; uncached requests still fail.
- C — CloudFront is a global service; a second distribution does not add origin redundancy.
</details>

---

### Q22. A multiplayer game uses UDP and runs in two regions. Players must be moved to the healthy region within seconds of a regional failure, and clients cache DNS results for a long time. What should the architect use?

- A. AWS Global Accelerator with endpoint groups in both regions
- B. Route 53 failover routing with a 60-second TTL
- C. CloudFront with origin failover
- D. An NLB with cross-zone load balancing enabled

<details><summary>Answer</summary>

**A.** **Global Accelerator** gives static anycast IPs and fails over between regions based on health checks, **without depending on DNS caching**; it supports UDP.

- B — clients that cache DNS beyond the TTL would keep hitting the failed region.
- C — CloudFront is for HTTP(S), not UDP game traffic.
- D — an NLB is regional; it cannot fail over between regions.
</details>

---

### Q23. A company copies encrypted EBS snapshots and RDS snapshots to a DR region with AWS Backup. During a DR test, the restored resources must be decryptable in the DR region with minimal key management effort. What should they use?

- A. The AWS managed key `aws/ebs` from the primary region
- B. AWS KMS multi-Region keys with a replica key in the DR region
- C. Client-side encryption with keys stored in Secrets Manager in the primary region
- D. Disable encryption on the snapshots before copying

<details><summary>Answer</summary>

**B.** **KMS multi-Region keys** share key material and key ID across regions, so data encrypted in the primary region can be decrypted in the DR region.

- A — KMS keys are regional; the primary region's AWS managed key cannot be used in another region.
- C — depends on the failed primary region and adds complexity.
- D — violates security requirements.
</details>

---

### Q24. A company keeps its infrastructure definitions in CloudFormation and needs to deploy an identical stack to the DR region in three accounts, and keep them updated from one place. Which feature should they use?

- A. CloudFormation change sets
- B. CloudFormation drift detection
- C. CloudFormation StackSets
- D. CloudFormation DeletionPolicy

<details><summary>Answer</summary>

**C.** **StackSets** deploy and update stacks across **multiple accounts and regions** from a single template.

- A — preview changes for one stack.
- B — detects manual changes; does not deploy.
- D — protects resources on stack deletion.
</details>

---

### Q25. A CloudFormation stack contains a production RDS database. The team is afraid that a future template change or stack deletion could destroy the data. Which TWO measures reduce this risk? (Choose two.)

- A. Disable automatic rollback
- B. Set `DeletionPolicy: Snapshot` (and `UpdateReplacePolicy`) on the DB resource
- C. Use larger instance classes
- D. Remove the database from the template and create it manually
- E. Review a change set before every update to detect resource replacements

<details><summary>Answer</summary>

**B, E.** **DeletionPolicy/UpdateReplacePolicy** keep a final snapshot (or retain the resource); **change sets** show whether an update will replace the DB before it happens.

- A — rollback is a safety net; disabling it leaves broken stacks.
- C — unrelated to data protection.
- D — loses IaC benefits (repeatability, DR rebuild).
</details>

---

### Q26. A company's ElastiCache for Redis OSS cluster holds user sessions. When the primary node failed, the cache was unavailable until an engineer intervened. What should be enabled?

- A. A Memcached cluster with more nodes
- B. A larger node type
- C. Daily backups to S3
- D. Multi-AZ with automatic failover and a replica in another AZ

<details><summary>Answer</summary>

**D.** **Multi-AZ with automatic failover** promotes a replica in another AZ when the primary fails.

- A — Memcached has no replication or failover.
- B — size does not add redundancy.
- C — backups help restore data, not keep the cache available.
</details>

---

### Q27. Two components in series each have 99.9% availability. What is the approximate availability of the combined system, and what is the best way to raise it?

- A. 99.9%; add more monitoring
- B. 99.99%; nothing needs to change
- C. 99.8%; add redundant (parallel) instances of each component across AZs
- D. 99.0%; use larger instance types

<details><summary>Answer</summary>

**C.** Serial availability multiplies: 0.999 × 0.999 ≈ **99.8%**. **Redundancy** (parallel components in different AZs) increases availability.

- A — the math is wrong; monitoring alone does not add availability.
- B — serial dependencies lower availability, not raise it.
- D — the math is wrong; vertical scaling does not remove single points of failure.
</details>

---

### Q28. An application depends on the regional quota for running On-Demand instances. A DR runbook launches the full fleet in the DR region, but during a test the launches failed with limit errors. What should have been done in advance?

- A. Enable cross-zone load balancing in the DR region
- B. Use a cluster placement group
- C. Use larger instance types to reduce instance count
- D. Request the required quota increases in the DR region with Service Quotas and monitor usage with CloudWatch alarms

<details><summary>Answer</summary>

**D.** Quotas are **per region**. Raise them in the **DR region** ahead of time and alarm on usage (**Service Quotas** / **Trusted Advisor**).

- A — unrelated to launch limits.
- B — can make capacity errors more likely, and does not raise quotas.
- C — vCPU-based quotas still apply; larger instances do not avoid the limit.
</details>

---

### Q29. A web application runs in us-east-1 with a warm standby copy in us-west-2. DNS must send all users to us-east-1 while it is healthy and switch to us-west-2 automatically when it is not. Which Route 53 configuration should be used?

- A. Weighted routing with 50/50 weights
- B. Failover routing with a health check on the primary record
- C. Latency-based routing without health checks
- D. Simple routing with both IP addresses in one record

<details><summary>Answer</summary>

**B.** **Failover routing** returns the primary record while its **health check** passes and the secondary record when it fails, which is the active-passive pattern.

- A — sends half the traffic to the standby.
- C — routes by latency and, without health checks, does not fail over.
- D — clients pick randomly and get no health-based failover.
</details>

---

### Q30. A global mobile game stores player profiles in DynamoDB. Players in Europe and North America must be able to read and write with low latency, and the data must stay available if an entire region fails. What should the architect use?

- A. DynamoDB on-demand capacity in one region
- B. DynamoDB Accelerator (DAX) clusters in both regions
- C. DynamoDB global tables with replicas in both regions
- D. Daily DynamoDB exports to S3 with Cross-Region Replication

<details><summary>Answer</summary>

**C.** **Global tables** provide multi-region, multi-active replication: each region accepts reads and writes locally, and other regions keep serving if one fails.

- A — a single region.
- B — DAX is a cache in front of one table, not a replica.
- D — a backup with a 24-hour RPO, not active-active.
</details>

---

### Q31. A microservice calls a third-party API that returns HTTP 429 (throttled) during traffic spikes. Immediate retries from all instances make the throttling worse. What should the developers implement?

- A. Retries with no delay and a larger thread pool
- B. A larger instance type for the microservice
- C. A longer DNS TTL for the API endpoint
- D. Retries with exponential backoff and jitter, with a maximum retry limit

<details><summary>Answer</summary>

**D.** **Exponential backoff with jitter** spreads retries out over time so clients do not retry in sync, and a **retry limit** prevents endless retry storms.

- A — increases the load on the throttled API.
- B — the limit is on the API side.
- C — unrelated to throttling.
</details>

---

### Q32. After a ransomware incident at another company, a security team requires that backups of RDS and EBS cannot be deleted or have their retention shortened by anyone, including administrators, for 35 days. What should they use?

- A. AWS Backup Vault Lock in compliance mode
- B. IAM policies that deny `backup:DeleteRecoveryPoint` for developers
- C. Manual snapshots tagged `DoNotDelete`
- D. S3 Lifecycle rules on the backup bucket

<details><summary>Answer</summary>

**A.** **Vault Lock in compliance mode** makes the vault WORM: once the grace period ends, nobody, including the root user, can delete recovery points early or change the retention settings.

- B — administrators can still change IAM.
- C — tags do not prevent deletion.
- D — AWS Backup vaults are not managed with S3 Lifecycle.
</details>

---

### Q33. A web tier must keep serving peak traffic with no scaling delay if one Availability Zone fails. Which **two** design choices achieve this static stability? (Choose two.)

- A. Run all instances in one AZ and rely on Auto Scaling to launch them elsewhere after a failure
- B. Spread the Auto Scaling group across three AZs behind a load balancer
- C. Use a single large instance with detailed monitoring
- D. Provision enough capacity that the remaining AZs can handle peak load without launching new instances
- E. Use scheduled scaling to add capacity only at night

<details><summary>Answer</summary>

**B and D.** Spreading across **multiple AZs** and **pre-provisioning** capacity (for example, 150% of peak across 3 AZs) means losing an AZ requires no new launches, which are exactly what may be slow or constrained during an AZ event.

- A — depends on scaling during the incident, and there is downtime until then.
- C — a single point of failure.
- E — unrelated to AZ failure.
</details>

---

### Q34. A payments system processes account transactions from a queue. Transactions for the same account must be processed in the order they were sent, and duplicates sent within a few minutes must be ignored. What should be used?

- A. An SQS standard queue with a long visibility timeout
- B. An SNS standard topic with an SQS subscription
- C. An SQS FIFO queue with the account ID as the message group ID and deduplication enabled
- D. A Kinesis data stream with one shard per transaction

<details><summary>Answer</summary>

**C.** **FIFO queues** preserve order within a **message group** (here, per account, while still processing different accounts in parallel), and **deduplication** drops duplicates within the 5-minute window.

- A — standard queues do not guarantee order and may deliver duplicates.
- B — standard SNS does not guarantee order.
- D — shards are not created per record, and Kinesis does not deduplicate.
</details>

---

### Q35. A Route 53 failover record points to an application running in private subnets that Route 53 health checkers cannot reach from the internet. How can the team still use a health check for failover?

- A. Create a health check based on a CloudWatch alarm that monitors the application
- B. Make the private subnets public
- C. Use a TCP health check on the private IP address
- D. Use simple routing instead of failover routing

<details><summary>Answer</summary>

**A.** Route 53 health checks can be **based on CloudWatch alarm state**, so a metric from inside the VPC (for example, ALB healthy host count) can drive failover without public access.

- B — exposes the application unnecessarily.
- C — Route 53 checkers cannot reach private IPs.
- D — removes failover entirely.
</details>

---

### Q36. A public REST API on API Gateway is backed by Lambda functions and an RDS database. A single partner sometimes sends bursts that overload the database and affect all other clients. What should the architect configure FIRST?

- A. A larger RDS instance class
- B. Lambda provisioned concurrency
- C. CloudFront caching for POST requests
- D. API Gateway usage plans with API keys and per-client throttling limits

<details><summary>Answer</summary>

**D.** **Usage plans** set per-client rate and burst limits (and quotas), so one partner's bursts are throttled at the edge of the system instead of overloading shared back-end resources.

- A — only raises the ceiling; bursts can still exceed it.
- B — removes cold starts but increases concurrent load on the database.
- C — POST requests are not cached.
</details>

---

### Q37. Users occasionally overwrite or delete important objects in an S3 bucket by mistake. The company must be able to restore earlier versions of any object. What should be enabled?

- A. S3 Transfer Acceleration
- B. S3 Versioning, with lifecycle rules to expire old noncurrent versions
- C. S3 Intelligent-Tiering
- D. Server-side encryption with KMS

<details><summary>Answer</summary>

**B.** **Versioning** keeps every version of an object, and a delete only adds a delete marker, so earlier versions can be restored. **Noncurrent version expiration** keeps storage costs under control.

- A — faster uploads only.
- C — a storage class for cost, not protection.
- D — encryption does not protect against overwrites.
</details>

---

### Q38. During rolling deployments behind an Application Load Balancer, users see errors because instances are terminated while still processing requests. What should be configured?

- A. Sticky sessions on the target group
- B. A shorter health check interval
- C. A deregistration delay (connection draining) long enough for in-flight requests to complete
- D. Cross-zone load balancing turned off

<details><summary>Answer</summary>

**C.** With a **deregistration delay**, the ALB stops sending new requests to a deregistering target but lets in-flight requests finish before the target is removed.

- A — pins users to the instance that is being removed.
- B — does not protect in-flight requests.
- D — affects distribution across AZs, not deployments.
</details>
