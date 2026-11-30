# Mock Exam 5 — SAA-C03 (original practice questions)

> 65 questions · 130 minutes · passing score 720/1000 (~72%).
> Domain mix: Secure 20 · Resilient 17 · High-Performing 16 · Cost-Optimized 12.
> Try it in the [exam simulator](../simulator/) or answer here and expand each answer.

---

### Q1. A company uses AWS Organizations. The member account's OU has the default `FullAWSAccess` SCP plus a second SCP that explicitly denies `s3:DeleteBucket`. A developer in that account has the `AdministratorAccess` managed policy attached and a permissions boundary that allows only `s3:*` and `dynamodb:*`. Which statement describes the developer's **effective** permissions?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. The developer can perform any action in the account, because `AdministratorAccess` grants `*` on `*` and overrides the permissions boundary.
- B. The developer can delete S3 buckets, because the permissions boundary explicitly allows `s3:*` and explicit allows in a boundary take precedence over SCPs.
- C. The developer can create DynamoDB tables and upload S3 objects, but cannot delete S3 buckets or launch EC2 instances.
- D. The developer can launch EC2 instances but cannot use DynamoDB, because the SCPs do not explicitly list any DynamoDB actions.

<details><summary>Answer</summary>

**C.** Effective permissions are the intersection of the identity policy, the permissions boundary and the SCPs, and any explicit deny wins. That leaves S3 (minus `DeleteBucket`) and DynamoDB only.

- A — A permissions boundary caps the maximum permissions; an identity policy cannot exceed it.
- B — The explicit deny in the SCP overrides any allow, wherever the allow comes from.
- D — `FullAWSAccess` allows DynamoDB; EC2 is blocked by the boundary, not allowed.
</details>

---

### Q2. A company serves a static website through Amazon CloudFront with an S3 bucket in us-east-1 as the origin. S3 Cross-Region Replication already copies every object to a bucket in us-west-2. The company wants viewers to keep receiving content if the us-east-1 bucket becomes unavailable, with minimal changes and no DNS changes. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 01-vpc-networking -->

- A. Create a CloudFront origin group with the us-east-1 bucket as primary and the us-west-2 bucket as secondary, and fail over on selected 5xx status codes.
- B. Create a second CloudFront distribution for the us-west-2 bucket and use Route 53 failover records with health checks for both distributions.
- C. Increase the default TTL of the cache behavior to one year so that CloudFront edge locations keep serving cached objects during an outage.
- D. Enable CloudFront Origin Shield in us-west-2 so that requests are served from the regional shield cache when the primary origin fails.

<details><summary>Answer</summary>

**A.** Origin groups give CloudFront automatic origin failover for GET/HEAD/OPTIONS requests when the primary returns configured error codes or times out. Only the existing distribution changes.

- B — Needs a second distribution and DNS changes, which the requirement rules out.
- C — Objects that are not cached, or have been evicted, would still fail.
- D — Origin Shield is an extra caching layer. It does not provide failover to another origin.
</details>

---

### Q3. A company runs a self-managed database on Amazon EC2. The database needs a **single** block volume of 4 TiB that sustains 120,000 IOPS with sub-millisecond latency and 99.999% durability. Which storage option meets these requirements?
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. One General Purpose SSD (gp3) volume with IOPS and throughput provisioned to the maximum
- B. Several gp2 volumes combined in a RAID 0 array presented to the database as one device
- C. One Throughput Optimized HDD (st1) volume sized at 4 TiB
- D. One Provisioned IOPS SSD io2 Block Express volume attached to a supported Nitro-based instance

<details><summary>Answer</summary>

**D.** io2 Block Express supports up to 256,000 IOPS per volume, sub-millisecond latency and 99.999% durability.

- A — gp3 cannot reach 120,000 IOPS on one volume and is designed for 99.8–99.9% durability.
- B — This is not a single volume, and RAID 0 lowers durability because losing any one volume loses the array.
- C — st1 is HDD storage for sequential throughput, not high random IOPS.
</details>

---

### Q4. A company spends a steady $40 per hour on compute across several EC2 instance families in three Regions. Over the next year it plans to move part of this workload to AWS Fargate and AWS Lambda. The company wants the largest discount for a 3-year commitment while keeping this flexibility. What should it purchase?
<!-- domain: cost -->
<!-- topic: 02-compute -->

- A. EC2 Instance Savings Plans for the most-used instance family in each Region
- B. Compute Savings Plans with a commitment based on the steady hourly spend
- C. Standard Reserved Instances for each current instance type and Region
- D. Convertible Reserved Instances that can be exchanged as instance families change

<details><summary>Answer</summary>

**B.** Compute Savings Plans apply automatically to EC2 in any family, size or Region, and also to Fargate and Lambda.

- A — EC2 Instance Savings Plans are locked to one family in one Region and do not cover Fargate or Lambda.
- C — Standard RIs are tied to instance attributes and do not apply to Fargate or Lambda.
- D — Convertible RIs cover EC2 only and require manual exchanges.
</details>

---

### Q5. A company stores web assets in an S3 bucket encrypted with SSE-KMS using a customer managed key. S3 Block Public Access is enabled at the account level, and the security team will not allow it to be disabled. The assets must be served only through an Amazon CloudFront distribution. Which solution meets these requirements?
<!-- domain: secure -->
<!-- topic: 03-storage -->

- A. Create an origin access identity (OAI), grant it `s3:GetObject` in the bucket policy, and attach it to the S3 origin.
- B. Configure origin access control (OAC) on the S3 origin. Allow the `cloudfront.amazonaws.com` service principal in the bucket policy and the KMS key policy, with an `AWS:SourceArn` condition set to the distribution ARN.
- C. Disable Block Public Access on the bucket only, and add a bucket policy that allows public reads when the `aws:Referer` header matches the distribution domain.
- D. Use the S3 static website endpoint as a custom origin and send a secret custom header that the bucket policy checks.

<details><summary>Answer</summary>

**B.** OAC signs requests with SigV4 and supports SSE-KMS when the key policy allows the CloudFront service principal. Because access is granted to a service principal scoped to the distribution, the bucket stays private and Block Public Access can remain on.

- A — OAI is legacy and does not support objects encrypted with SSE-KMS.
- C — This breaks the security team's rule, and the `Referer` header is easy to spoof.
- D — Website endpoints need public access and cannot serve SSE-KMS objects.
</details>

---

### Q6. Worker instances consume messages from an Amazon SQS standard queue. Processing a message can take up to 2 minutes, and the queue's visibility timeout is 30 seconds. The team sees many duplicate processing runs. A few malformed messages also fail on every attempt and are retried indefinitely. Which two actions should a solutions architect take? (Choose two.)
<!-- domain: resilient -->
<!-- topic: 05-application-integration -->

- A. Convert the queue to an SQS FIFO queue to remove duplicate deliveries.
- B. Set the visibility timeout to more than the maximum processing time, for example 3 minutes.
- C. Enable long polling by setting `ReceiveMessageWaitTimeSeconds` to 20 seconds.
- D. Reduce the message retention period to 60 seconds so failed messages expire quickly.
- E. Configure a dead-letter queue with a redrive policy and a `maxReceiveCount` of 5.

<details><summary>Answer</summary>

**B and E.** Messages become visible again while they are still being processed, which causes the duplicates, so the visibility timeout must exceed the processing time. A DLQ removes poison messages after a set number of receives.

- A — FIFO deduplication only applies to sends within 5 minutes. A message whose visibility timeout expires is still redelivered.
- C — Long polling reduces empty receives but does nothing about redelivery.
- D — Valid messages would be lost, and retention is not the right tool for handling failures.
</details>

---

### Q7. A media site serves millions of requests per second through Amazon CloudFront. For every request, it must rewrite friendly URLs to versioned object paths and normalize the `Accept-Language` header before the cache lookup. The logic is simple, needs no network calls, and must add as little latency and cost as possible. Which solution should be used?
<!-- domain: performance -->
<!-- topic: 01-vpc-networking -->

- A. Lambda@Edge functions on the origin request event
- B. Lambda@Edge functions on the viewer request event
- C. CloudFront Functions on the viewer request event
- D. Listener rules on an Application Load Balancer that acts as the origin

<details><summary>Answer</summary>

**C.** CloudFront Functions run at edge locations with sub-millisecond start-up, scale to millions of requests per second, and cost less than Lambda@Edge. They are built for lightweight header and URL changes on viewer events.

- A — Origin request runs only on cache misses, which is after the cache key has already been evaluated.
- B — This would work, but it costs more and adds more latency than CloudFront Functions.
- D — Rewriting at the origin happens after the cache lookup and does not normalize the cache key.
</details>

---

### Q8. An application in us-east-1 and eu-west-1 uses AWS KMS envelope encryption on the client side and replicates the ciphertext to the other Region. If either Region becomes unavailable, the application must be able to decrypt the data in the surviving Region without re-encrypting it. Which approach requires the LEAST effort?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Create a multi-Region primary key in us-east-1, replicate it to eu-west-1, and have each Region decrypt with its local related key.
- B. Create a single-Region customer managed key in each Region and give both keys the same alias name.
- C. Use the AWS managed key for the service in each Region, because AWS managed keys are shared across Regions.
- D. Keep one single-Region key in us-east-1 and call the us-east-1 KMS endpoint from eu-west-1 when decryption is needed.

<details><summary>Answer</summary>

**A.** Multi-Region keys share key material and key ID, so ciphertext produced in one Region can be decrypted by the related key in another Region without any cross-Region call.

- B — Aliases are only names. The two keys have different key material, so neither can decrypt the other's ciphertext.
- C — AWS managed keys are Regional and do not share key material.
- D — Decryption fails when us-east-1 is unavailable, which is the exact scenario to protect against.
</details>

---

### Q9. EC2 instances in private subnets read about 50 TB per month from Amazon S3 and write to Amazon DynamoDB in the same Region. All of this traffic goes through a NAT gateway, and NAT data processing charges are high. The instances must stay in private subnets. Which two actions are the MOST cost-effective? (Choose two.)
<!-- domain: cost -->
<!-- topic: 01-vpc-networking -->

- A. Create a gateway VPC endpoint for Amazon S3 and associate it with the private subnets' route tables.
- B. Create interface VPC endpoints for Amazon S3 and Amazon DynamoDB in every Availability Zone.
- C. Replace the NAT gateway with self-managed NAT instances on large instance types.
- D. Create a gateway VPC endpoint for Amazon DynamoDB and associate it with the private subnets' route tables.
- E. Move the instances to public subnets and assign public IP addresses to them.

<details><summary>Answer</summary>

**A and D.** Gateway endpoints for S3 and DynamoDB carry no hourly or per-GB charge, and traffic sent through them no longer uses the NAT gateway.

- B — Interface endpoints charge per hour and per GB. Gateway endpoints are free.
- C — This adds operational overhead and a single point of failure, and still costs money.
- E — This breaks the requirement that the instances stay private.
</details>

---

### Q10. A company runs an Aurora MySQL cluster in us-east-1. It needs disaster recovery in a second Region with an RPO of about 1 second and an RTO of about 1 minute. The company also wants to serve low-latency reads in the second Region. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Migrate to Amazon RDS for MySQL and create a cross-Region read replica that is promoted manually during a disaster.
- B. Copy automated snapshots to the second Region every hour and restore them during a disaster.
- C. Add Aurora Replicas in three Availability Zones in us-east-1 and enable automatic failover.
- D. Convert the cluster to an Aurora Global Database with a secondary cluster in the second Region, and use managed cross-Region failover.

<details><summary>Answer</summary>

**D.** Aurora Global Database uses storage-based replication with typical lag under 1 second, can promote the secondary in about a minute, and lets the secondary Region serve reads.

- A — Binlog replication lag and manual promotion make it hard to meet these numbers reliably.
- B — Hourly snapshots give an RPO of hours.
- C — All replicas stay in one Region, so this gives no Regional DR.
</details>

---

### Q11. An IoT ingestion service writes about 15,000 new objects per second to one S3 bucket. All keys share the prefix `ingest/2026-11-30/`, and the service is getting HTTP 503 `SlowDown` errors. What should a solutions architect do to scale writes with the LEAST effort?
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. Enable S3 Transfer Acceleration on the bucket.
- B. Ask AWS Support to raise the request-rate quota for the bucket.
- C. Add a high-cardinality element, such as a hash of the device ID, to the key prefix so writes spread across many prefixes.
- D. Enable S3 Versioning so concurrent writes go to separate object versions.

<details><summary>Answer</summary>

**C.** S3 supports at least 3,500 PUT requests per second **per prefix** and scales with the number of prefixes. Spreading keys across prefixes removes the hot spot.

- A — Transfer Acceleration speeds up long-distance transfers. It does not raise request rates.
- B — Per-prefix request rates are not raised through Support. You scale by using more prefixes.
- D — Versioning does not increase request throughput and adds storage cost.
</details>

---

### Q12. An application uses Amazon RDS for PostgreSQL. The database credentials must rotate automatically every 30 days without application downtime, and the credentials must also be available in a disaster recovery Region. Which solution has the LEAST operational overhead?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Store the credentials as an advanced SecureString parameter in Parameter Store with an expiration notification policy, and use EventBridge with a custom Lambda function to rotate them.
- B. Store the credentials in AWS Secrets Manager, enable automatic rotation every 30 days with the AWS-provided alternating-users rotation function, and replicate the secret to the DR Region.
- C. Store the credentials in an S3 object encrypted with SSE-KMS, and rotate them with a cron job on an EC2 instance.
- D. Store the credentials in KMS-encrypted Lambda environment variables, and redeploy the function every 30 days with new values.

<details><summary>Answer</summary>

**B.** Secrets Manager provides built-in rotation for RDS, including an alternating-users strategy that avoids downtime, and native replica secrets in other Regions.

- A — Parameter Store has no built-in rotation, so you would have to build and maintain it.
- C — This is custom tooling with high overhead and no Regional replication.
- D — This needs manual redeployments and does not support cross-Region use.
</details>

---

### Q13. An internal application sits behind an internal Application Load Balancer in private subnets. Records in a Route 53 private hosted zone use failover routing to send traffic to a standby stack in another Region. The team created a Route 53 health check against the ALB's private IP address, but the check always fails. How should the health check be configured?
<!-- domain: resilient -->
<!-- topic: 01-vpc-networking -->

- A. Point the health check at the private IP address of each ALB node and turn on string matching.
- B. Allow the published Route 53 health checker IP ranges in the ALB security group.
- C. Create a calculated health check whose child health checks target the private IP addresses of the targets.
- D. Create a CloudWatch alarm on the ALB's `HealthyHostCount` metric and a Route 53 health check that monitors the alarm state.

<details><summary>Answer</summary>

**D.** Route 53 health checkers run on the internet and cannot reach private endpoints. For private resources, use health checks based on CloudWatch alarms.

- A — Health checkers still cannot reach private IP addresses.
- B — Security group rules do not help when there is no network path from the internet.
- C — The child checks have the same reachability problem.
</details>

---

### Q14. A research team runs a tightly coupled computational fluid dynamics workload that uses MPI across 64 Linux instances. Inter-node communication needs the lowest possible latency and the highest possible throughput. Which two actions should a solutions architect take? (Choose two.)
<!-- domain: performance -->
<!-- topic: 02-compute -->

- A. Launch the instances into a cluster placement group in one Availability Zone.
- B. Launch the instances into a spread placement group across three Availability Zones.
- C. Attach an Elastic Fabric Adapter (EFA) to each instance and use a libfabric-enabled MPI library.
- D. Assign an Elastic IP address to each instance so that nodes communicate over public IP addresses.
- E. Launch the instances into a partition placement group with one partition per rack.

<details><summary>Answer</summary>

**A and C.** A cluster placement group packs instances close together on the network, and EFA provides OS-bypass, low-latency networking for MPI.

- B — Spreading across AZs increases latency. Spread groups are for isolating failures.
- D — Public IP paths add latency and data transfer cost.
- E — Partition groups isolate failures for systems such as HDFS or Cassandra. They do not minimize latency.
</details>

---

### Q15. A video platform streams HLS content through Amazon CloudFront from a private S3 origin that uses OAC. Each title has a playlist that references hundreds of segment files. Only logged-in subscribers may watch, and the segment URLs inside the playlists cannot be changed. How should access be restricted?
<!-- domain: secure -->
<!-- topic: 01-vpc-networking -->

- A. After login, issue CloudFront signed cookies signed with a key in a trusted key group, and require signed requests on the cache behavior.
- B. Generate a CloudFront signed URL for every segment and rewrite each playlist to use the signed URLs.
- C. Generate S3 presigned URLs for each segment and return them to the player.
- D. Configure CloudFront geographic restrictions to allow only the countries where subscribers live.

<details><summary>Answer</summary>

**A.** Signed cookies grant access to many files without changing their URLs, which makes them the best fit for HLS and DASH.

- B — Signed URLs require every URL to change, which is not allowed.
- C — Presigned URLs go directly to S3, bypassing CloudFront and the OAC-only bucket policy.
- D — Geo restriction filters by location and does not authenticate subscribers.
</details>

---

### Q16. A hospital must keep medical images for 2 years. Each image is accessed about once per quarter, and when a clinician requests an image it must be returned within milliseconds. Which S3 storage class is the MOST cost-effective?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. S3 Standard-Infrequent Access
- B. S3 Glacier Flexible Retrieval
- C. S3 Glacier Instant Retrieval
- D. S3 Glacier Deep Archive

<details><summary>Answer</summary>

**C.** Glacier Instant Retrieval returns data in milliseconds and costs less to store than Standard-IA. It is designed for data that is accessed about once a quarter.

- A — This meets the latency requirement but costs more to store at this access frequency.
- B — Retrieval takes minutes to hours.
- D — Standard retrieval takes up to 12 hours.
</details>

---

### Q17. As protection against ransomware, a company requires that backups of its EBS volumes, RDS databases and DynamoDB tables cannot be deleted by anyone, including the root user, for 35 days. Copies must also be kept in a separate account and in a separate Region. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. Export all snapshots to an S3 bucket with Object Lock in governance mode, and replicate the bucket to another Region.
- B. Attach an SCP to the workload accounts that denies `backup:DeleteRecoveryPoint` and `ec2:DeleteSnapshot`.
- C. Use AWS Backup with a backup vault that has AWS Backup Vault Lock in governance mode in the workload account.
- D. Use an AWS Backup plan that copies recovery points to a vault in a central backup account in another Region, and lock that vault with Vault Lock in compliance mode with a 35-day minimum retention.

<details><summary>Answer</summary>

**D.** After the grace period ends, a Vault Lock in compliance mode cannot be removed or bypassed by anyone, including the root user. Cross-account, cross-Region copies satisfy the isolation requirement.

- A — These snapshots cannot be exported to S3 this way, and governance mode can be bypassed by users with the right permissions.
- B — This only restricts deletion. It provides no copies in another account or Region, and the SCP itself can be changed.
- C — Governance mode can be removed by privileged users, and the backups stay in the same account.
</details>

---

### Q18. Java 21 Lambda functions behind Amazon API Gateway take 6–8 seconds to cold start because of framework initialization. Traffic is spiky and unpredictable. The company wants to greatly reduce cold-start latency without paying for idle pre-initialized environments and with minimal code changes. What should a solutions architect recommend?
<!-- domain: performance -->
<!-- topic: 02-compute -->

- A. Configure provisioned concurrency on the function alias equal to the peak concurrency.
- B. Enable Lambda SnapStart on the function and invoke it through a published version or alias.
- C. Increase the function memory to 10,240 MB to get more CPU during initialization.
- D. Create an EventBridge scheduled rule that invokes the function every 5 minutes to keep it warm.

<details><summary>Answer</summary>

**B.** SnapStart takes a snapshot of the initialized execution environment and resumes from it. This removes most initialization time at no charge for idle capacity, and it requires few code changes.

- A — Provisioned concurrency is billed even when it is idle.
- C — More memory shortens initialization somewhat but does not remove it, and it costs more per invocation.
- D — This keeps only a few environments warm and does not help during spikes.
</details>

---

### Q19. An IAM role in Account A must read objects from an S3 bucket in Account B. The objects are encrypted with SSE-KMS using a customer managed key in Account B. Which three configurations are required? (Choose three.)
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. A KMS grant on the AWS managed key `aws/s3` in Account B for the role in Account A.
- B. A bucket policy in Account B that allows `s3:GetObject` for the role ARN from Account A.
- C. A KMS alias in Account A that points to the key ARN in Account B.
- D. A statement in the key policy of the customer managed key in Account B that allows `kms:Decrypt` for the role from Account A.
- E. S3 Bucket Keys disabled on the bucket so that each object can be decrypted independently.
- F. An identity policy on the role in Account A that allows `s3:GetObject` on the bucket and `kms:Decrypt` on the key ARN.

<details><summary>Answer</summary>

**B, D and F.** Cross-account access requires both sides to allow it. The resource policies in Account B (the bucket policy and the key policy) must trust the principal, and the role's identity policy in Account A must allow the S3 and KMS actions.

- A — AWS managed keys cannot be used across accounts, and their policies cannot be changed.
- C — An alias can only refer to a key in the same account and Region.
- E — Bucket Keys do not affect cross-account permissions.
</details>

---

### Q20. A company is designing a new Amazon RDS for PostgreSQL deployment. It needs automatic failover that typically completes in under 35 seconds, and it wants standby instances that can serve read-only queries. It wants to stay on RDS for PostgreSQL. Which deployment option meets these requirements?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. A Multi-AZ DB cluster deployment with one writer and two readable standby instances in three Availability Zones
- B. A Multi-AZ DB instance deployment with one synchronous standby in a second Availability Zone
- C. A Single-AZ DB instance with two read replicas that are promoted manually after a failure
- D. A Single-AZ DB instance behind Amazon RDS Proxy to absorb connection failures

<details><summary>Answer</summary>

**A.** Multi-AZ DB clusters have two readable standbys and fail over typically in under 35 seconds.

- B — The standby cannot serve reads, and failover usually takes 60–120 seconds.
- C — Manual promotion is not automatic failover.
- D — RDS Proxy does not add a standby database.
</details>

---

### Q21. Thousands of concurrent AWS Lambda invocations connect to an Amazon RDS for MySQL database. During peaks the database returns "too many connections" errors, and its CPU spikes from connection churn. What should a solutions architect do with minimal code changes?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Increase `max_connections` in the DB parameter group and move to a larger instance class.
- B. Rewrite the data layer to use Amazon DynamoDB instead of MySQL.
- C. Create an Amazon RDS Proxy for the database and point the functions to the proxy endpoint.
- D. Set the functions' reserved concurrency to 1 to serialize database access.

<details><summary>Answer</summary>

**C.** RDS Proxy pools and reuses database connections, which absorbs Lambda connection storms. Only the connection endpoint changes.

- A — This raises the ceiling but does not address connection churn, and it costs more.
- B — Moving to DynamoDB is a major rewrite.
- D — Serializing access throttles the application badly.
</details>

---

### Q22. A company has 30 development Aurora MySQL clusters that are idle about 70% of the time, mostly nights and weekends. When a developer connects at any time, the database must become available on its own within about 15–30 seconds, with no manual start or stop. What is the MOST cost-effective solution?
<!-- domain: cost -->
<!-- topic: 04-databases -->

- A. Use an EventBridge schedule with Lambda to stop the clusters at night and start them in the morning.
- B. Purchase Aurora Reserved Instances for all 30 clusters.
- C. Change every cluster to the smallest burstable provisioned instance class.
- D. Migrate the clusters to Aurora Serverless v2 with a minimum capacity of 0 ACUs so that they pause automatically when idle.

<details><summary>Answer</summary>

**D.** Aurora Serverless v2 can scale to 0 ACUs and pause automatically when there are no connections. It resumes on its own when a connection arrives, so you pay almost nothing for compute while idle.

- A — Stopped clusters do not start when a developer connects, and they restart automatically after 7 days.
- B — Reserved capacity is still paid for while idle.
- C — Provisioned instances are still billed around the clock.
</details>

---

### Q23. A public Application Load Balancer is hit by credential stuffing on `/login` from thousands of rotating IP addresses. Each address sends about 300 requests in 5 minutes, while real users send fewer than 20. The company wants to block any IP address that sends more than 100 requests to `/login` in 5 minutes, with the LEAST operational overhead. What should it do?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Add deny rules for the offending IP addresses to the network ACLs of the ALB subnets.
- B. Associate an AWS WAF web ACL with the ALB that contains a rate-based rule with a limit of 100, a 5-minute evaluation window and a scope-down statement for the `/login` URI path.
- C. Subscribe to AWS Shield Advanced and rely on its automatic layer 3 and layer 4 mitigations.
- D. Add deny rules for the offending IP addresses to the ALB security group.

<details><summary>Answer</summary>

**B.** WAF rate-based rules track and block each source IP automatically, and a scope-down statement limits the rule to a specific path.

- A — NACLs have small rule limits and cannot keep up with rotating IP addresses.
- C — L3/L4 protection does not stop low-volume layer 7 abuse such as credential stuffing.
- D — Security groups have no deny rules.
</details>

---

### Q24. A multiplayer game uses UDP and runs on EC2 instances behind Network Load Balancers in two Regions. Game clients cache server IP addresses and cannot depend on DNS. The company needs traffic to move to the healthy Region within about a minute if one Region fails, without updating clients. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 01-vpc-networking -->

- A. Create an AWS Global Accelerator standard accelerator with a UDP listener and one endpoint group per Region that contains that Region's NLB.
- B. Create Route 53 failover records with health checks that point to the two NLBs.
- C. Put an Amazon CloudFront distribution in front of both NLBs with an origin group for failover.
- D. Assign Elastic IP addresses to the NLBs and move them to the other Region's NLB during a failure.

<details><summary>Answer</summary>

**A.** Global Accelerator provides static anycast IP addresses, supports UDP, and shifts traffic between endpoint groups based on health checks without any DNS change.

- B — The clients cannot depend on DNS, and DNS caching slows failover.
- C — CloudFront does not proxy UDP game traffic.
- D — Elastic IP addresses are Regional and cannot move to another Region.
</details>

---

### Q25. An Amazon Kinesis Data Streams stream in provisioned mode has 40 shards. Total ingestion is far below the stream's combined capacity, but producers get `ProvisionedThroughputExceededException` on a few shards. The partition key is `deviceType`, which has five possible values. What should a solutions architect do?
<!-- domain: performance -->
<!-- topic: 06-data-ml -->

- A. Change the partition key to a high-cardinality value such as the device ID.
- B. Double the number of shards to 80.
- C. Switch the stream to on-demand capacity mode.
- D. Enable enhanced fan-out for the consumers.

<details><summary>Answer</summary>

**A.** With only five key values, writes land on at most five shards, creating hot shards. A high-cardinality key spreads writes across all shards.

- B — More shards do not help because the five keys still map to five shards.
- C — On-demand mode still limits writes per shard, so a few hot keys stay throttled.
- D — Enhanced fan-out improves read throughput for consumers, not writes.
</details>

---

### Q26. A security engineer created a customer managed KMS key through the API with a custom key policy. The policy grants full permissions only to a key-administrator role. Later, an application role whose IAM policy allows `kms:Encrypt` and `kms:Decrypt` on the key ARN gets `AccessDenied`. What is the cause, and how should it be fixed?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. An SCP must explicitly allow KMS actions. Attach an SCP that allows `kms:*` to the account.
- B. IAM policies can never grant access to KMS keys. Create a grant for the application role instead.
- C. The key has automatic rotation disabled. Enable rotation so that IAM policies are evaluated.
- D. The key policy has no statement that allows the account principal (`arn:aws:iam::<account-id>:root`), which is what lets IAM policies grant access to the key. Add that statement or name the application role in the key policy.

<details><summary>Answer</summary>

**D.** For KMS, the key policy is the primary access control. IAM policies take effect only if the key policy allows the account through the account principal statement.

- A — The default `FullAWSAccess` SCP already allows KMS. SCPs never grant permissions.
- B — IAM policies do work once the key policy allows the account. Grants are optional.
- C — Key rotation has no effect on authorization.
</details>

---

### Q27. A data lake stores 800 TB in Amazon S3, and most objects are larger than 1 MB. Access patterns are unpredictable: some datasets are hot for weeks and then idle for months, and others are never read. The team does not want to analyze access patterns or pay retrieval fees when data becomes hot again. Which solution is the MOST cost-effective?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. Add a lifecycle rule that transitions objects to S3 Standard-IA 30 days after creation.
- B. Add a lifecycle rule that transitions objects to S3 Glacier Flexible Retrieval after 90 days.
- C. Store the objects in S3 Intelligent-Tiering.
- D. Add a lifecycle rule that transitions objects to S3 One Zone-IA after 30 days.

<details><summary>Answer</summary>

**C.** Intelligent-Tiering moves each object between access tiers automatically based on its own access history. It has no retrieval fees, only a small monitoring fee per object.

- A — Retrieval fees apply when data becomes hot again, and the rule is based on age rather than actual access.
- B — Retrieval takes minutes to hours and incurs fees.
- D — Data is stored in one AZ, so durability is lower, and retrieval fees still apply.
</details>

---

### Q28. A bucket in eu-west-1 already holds 2 PB of objects. Compliance requires that all objects, existing and new, be replicated to eu-central-1, that 99.99% of new objects replicate within 15 minutes, and that the team be alerted when replication is late. Which two actions meet these requirements? (Choose two.)
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. Enable S3 Transfer Acceleration on the destination bucket.
- B. Create a lifecycle rule on the source bucket that copies objects to the destination bucket.
- C. Configure S3 Cross-Region Replication with S3 Replication Time Control (S3 RTC) enabled.
- D. Configure S3 Same-Region Replication to a second bucket in eu-west-1.
- E. Run an S3 Batch Replication job to replicate the existing objects.

<details><summary>Answer</summary>

**C and E.** S3 RTC comes with a 15-minute SLA for 99.99% of objects, along with replication metrics and events. Live replication covers only new objects, so Batch Replication is needed for the existing ones.

- A — Transfer Acceleration has nothing to do with replication.
- B — Lifecycle rules transition or expire objects. They do not copy them.
- D — The destination must be in eu-central-1.
</details>

---

### Q29. A product catalog runs on Amazon DynamoDB. During flash sales, a small set of hot items receives millions of reads per second. The company needs microsecond read latency, can accept eventually consistent reads, and wants minimal changes to code that already uses the DynamoDB SDK. What should a solutions architect recommend?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Add an Amazon ElastiCache cluster and implement a lazy-loading cache in the application.
- B. Deploy a DynamoDB Accelerator (DAX) cluster and switch the application to the DAX client.
- C. Switch the table to on-demand capacity mode.
- D. Create a global secondary index that projects the hot attributes.

<details><summary>Answer</summary>

**B.** DAX is an in-memory, API-compatible cache for DynamoDB that delivers microsecond reads with only a client change.

- A — This works, but it requires writing and maintaining caching logic in the application.
- C — Capacity mode affects scaling, not latency. Reads stay in the millisecond range.
- D — A GSI does not reduce read latency.
</details>

---

### Q30. A shared analytics bucket is used by 300 teams and applications, and its bucket policy is close to the 20 KB size limit. Each team needs different permissions on its own prefixes, and some applications must be able to reach the bucket only from specific VPCs. Which solution has the LEAST operational overhead?
<!-- domain: secure -->
<!-- topic: 03-storage -->

- A. Split the data into 300 separate buckets with one bucket policy each.
- B. Manage access with per-object ACLs and disable S3 Object Ownership enforcement.
- C. Create an S3 Access Point for each team or application with its own policy scoped to its prefixes. Use VPC-restricted access points for the VPC-only applications, and delegate access control from the bucket policy to the access points.
- D. Move the per-team statements from the bucket policy into SCPs attached to each team's account.

<details><summary>Answer</summary>

**C.** Access points give every consumer its own policy and network origin, and that removes the size limit of a single bucket policy.

- A — This means heavy restructuring and duplicated data.
- B — ACLs are legacy, hard to manage at scale, and disabled by AWS best practice.
- D — SCPs only restrict permissions and cannot grant access to a bucket.
</details>

---

### Q31. A faulty deployment corrupted thousands of items in an Amazon DynamoDB table over 20 minutes, and the problem was found 3 hours later. In the future, the company wants to be able to restore the table to any second within the past 35 days, with the LEAST operational overhead. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Enable point-in-time recovery (PITR) on the table, and restore to a new table at the required timestamp when needed.
- B. Convert the table to a global table with a replica in a second Region.
- C. Create hourly on-demand backups with AWS Backup.
- D. Stream changes with DynamoDB Streams and AWS Lambda into Amazon S3, and build replay tooling.

<details><summary>Answer</summary>

**A.** PITR provides continuous backups that can be restored to any second within the configured period of up to 35 days.

- B — Global tables replicate the corruption to every replica.
- C — An hourly schedule gives an RPO of up to one hour, not one second.
- D — This requires building and maintaining a custom pipeline.
</details>

---

### Q32. Users of a mobile app sign in with an email and password or with their Google account. After signing in, they upload photos directly to Amazon S3, and each user may write only to their own prefix. The app must not contain long-term AWS credentials. Which two components should be used? (Choose two.)
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. An Amazon Cognito user pool that holds native users and has Google configured as a federated identity provider
- B. One IAM user per app user, with access keys delivered to the device at sign-up
- C. The user pool access token used directly as the signature for S3 `PutObject` requests
- D. An Amazon Cognito identity pool that trusts the user pool and has an authenticated role whose policy uses `${cognito-identity.amazonaws.com:sub}` in the S3 resource ARN
- E. A shared IAM user's access key stored, encrypted, in the app configuration file

<details><summary>Answer</summary>

**A and D.** The user pool authenticates users, both native and Google. The identity pool exchanges the user pool tokens for temporary AWS credentials, and the policy variable limits each user to their own prefix.

- B — This means long-term credentials and does not scale.
- C — S3 does not accept Cognito user pool tokens to authorize requests.
- E — These are long-term shared credentials, which the requirements forbid.
</details>

---

### Q33. A database runs on an m5.large instance with a gp3 volume provisioned for 16,000 IOPS and 1,000 MiB/s. Benchmarks never exceed about 590 MB/s, the volume shows no throttling, and the instance type's documented maximum EBS bandwidth is 4,750 Mbps. What should a solutions architect do to get more throughput?
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. Change the volume to io2 Block Express with 64,000 IOPS.
- B. Stripe two gp3 volumes together with RAID 0 on the same instance.
- C. Enable EBS optimization on the instance.
- D. Move to a larger instance type that has higher dedicated EBS bandwidth.

<details><summary>Answer</summary>

**D.** 4,750 Mbps is about 594 MB/s. The bottleneck is the instance's EBS bandwidth, not the volume.

- A — The instance cap still applies to any volume.
- B — Every attached volume shares the same instance bandwidth limit.
- C — m5 instances are EBS-optimized by default, and that does not raise the cap.
</details>

---

### Q34. A company runs 400 x86-based m5 instances for Java services. Each instance has a 200 GiB gp2 root volume. The application runs on the JVM and has been confirmed to work on arm64. Which two actions will reduce cost with little or no performance impact? (Choose two.)
<!-- domain: cost -->
<!-- topic: 02-compute -->

- A. Move the instances to Dedicated Hosts.
- B. Change the gp2 volumes to gp3 with Elastic Volumes, keeping 3,000 baseline IOPS.
- C. Change the gp2 volumes to io2 to get predictable performance.
- D. Move to previous-generation m4 instances, which have a lower hourly price.
- E. Move the services to Graviton-based instances such as the m7g or m8g families.

<details><summary>Answer</summary>

**B and E.** gp3 costs about 20% less per GB than gp2 and includes 3,000 IOPS regardless of size, and Elastic Volumes changes the type without downtime. Graviton instances give better price performance for arm64-compatible workloads.

- A — Dedicated Hosts cost more and are meant for licensing or compliance needs.
- C — io2 costs significantly more.
- D — Older generations usually offer worse price performance, and m4 is not cheaper per unit of work.
</details>

---

### Q35. A company has 150 on-premises VMware servers running a mix of operating systems and databases. It needs disaster recovery on AWS with an RPO of seconds and an RTO of minutes, and it does not want to pay for full-size replica servers running all the time. Which service should it use?
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. AWS Backup for VMware with daily backups copied to AWS
- B. AWS Elastic Disaster Recovery with continuous block-level replication to a low-cost staging area
- C. AWS Application Migration Service with a one-time cutover to AWS
- D. Warm standby EC2 instances of the same size that are kept synchronized by custom scripts

<details><summary>Answer</summary>

**B.** AWS DRS replicates continuously, giving an RPO of seconds, to lightweight staging resources and launches full recovery instances only when needed, giving an RTO of minutes.

- A — Daily backups give an RPO of up to 24 hours.
- C — MGN is for migration, not ongoing DR.
- D — This is expensive and operationally heavy.
</details>

---

### Q36. An S3 bucket must allow reads from every account in the company's AWS Organization, which has 500 accounts and keeps growing, and must deny access to everyone else. Which approach has the LEAST operational overhead?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Add a bucket policy statement that allows reads when the `aws:PrincipalOrgID` condition key equals the organization ID.
- B. List all 500 account IDs as principals in the bucket policy and update the list whenever accounts change.
- C. Add a bucket policy statement that allows reads when `aws:SourceAccount` equals any account in the organization.
- D. Share the bucket with the organization through AWS Resource Access Manager.

<details><summary>Answer</summary>

**A.** `aws:PrincipalOrgID` matches any principal from the organization's accounts, including accounts added in the future, with no maintenance.

- B — This needs constant updates and may run into the policy size limit.
- C — `aws:SourceAccount` applies to requests made by AWS services on your behalf and still requires listing accounts.
- D — S3 buckets cannot be shared through AWS RAM.
</details>

---

### Q37. An account has a Regional Lambda concurrency limit of 1,000. A batch-import function sometimes scales to 950 concurrent executions and throttles a latency-critical payment function. The payment function must always be able to scale to 200 concurrent executions, without paying for idle environments. What should a solutions architect do?
<!-- domain: performance -->
<!-- topic: 02-compute -->

- A. Configure 200 units of provisioned concurrency on the payment function.
- B. Increase the timeout of the payment function so that throttled requests can wait.
- C. Set the reserved concurrency of the payment function to 200.
- D. Put an Amazon SQS queue in front of the payment function so that requests are buffered.

<details><summary>Answer</summary>

**C.** Reserved concurrency sets aside 200 concurrent executions that only this function can use, and it costs nothing extra.

- A — Provisioned concurrency is billed even when idle.
- B — The timeout has no effect on throttling.
- D — Buffering adds latency and changes the synchronous payment flow.
</details>

---

### Q38. An Auto Scaling group runs behind an Application Load Balancer. Sometimes the application process hangs and the ALB marks the target unhealthy, but the Auto Scaling group never replaces the instance because the EC2 status checks still pass. What is the simplest fix?
<!-- domain: resilient -->
<!-- topic: 05-application-integration -->

- A. Create a CloudWatch alarm on `StatusCheckFailed` that reboots the instance.
- B. Increase the ALB health check interval and the unhealthy threshold.
- C. Write a Lambda function that terminates instances the ALB reports as unhealthy.
- D. Turn on Elastic Load Balancing health checks for the Auto Scaling group, with a suitable health check grace period.

<details><summary>Answer</summary>

**D.** When ELB health checks are enabled, the Auto Scaling group replaces instances that the load balancer reports as unhealthy.

- A — The status checks pass, so the alarm never fires.
- B — This only delays detection.
- C — This is custom code to maintain for something that is built in.
</details>

---

### Q39. Every night a genomics pipeline runs thousands of independent containerized jobs that checkpoint their progress. All jobs must finish within 8 hours, and they currently run on On-Demand Instances. Which option is the MOST cost-effective?
<!-- domain: cost -->
<!-- topic: 02-compute -->

- A. Buy 1-year Reserved Instances that match the nightly peak capacity.
- B. Use AWS Batch with a managed compute environment on Spot Instances, with the price-capacity-optimized allocation strategy and several instance types.
- C. Run the jobs on Dedicated Instances to avoid noisy neighbors.
- D. Use Spot Instances of a single instance type with the lowest-price allocation strategy.

<details><summary>Answer</summary>

**B.** The jobs are interruption-tolerant and checkpointed, which suits Spot. Price-capacity-optimized allocation across many instance types lowers both price and the risk of interruption.

- A — Reserved Instances bill for 24 hours a day although the workload runs only at night.
- C — Dedicated Instances cost more.
- D — A single instance type with lowest-price allocation increases interruptions and the risk of capacity shortages.
</details>

---

### Q40. A company wants AWS WAF web ACLs applied automatically to every Application Load Balancer and CloudFront distribution in all of its accounts, including accounts created later, through AWS Firewall Manager. Which two prerequisites must be in place? (Choose two.)
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. AWS Organizations with all features enabled, and a Firewall Manager administrator account designated.
- B. An AWS Shield Advanced subscription in every member account.
- C. AWS Config enabled in every account and Region that the policies cover.
- D. A web ACL created manually in each account before the policy is applied.
- E. Amazon GuardDuty enabled in every account.

<details><summary>Answer</summary>

**A and C.** Firewall Manager requires Organizations with all features, a designated administrator account, and AWS Config to detect resources that are in scope.

- B — Shield Advanced is needed only for Shield Advanced policies, not for WAF policies.
- D — Firewall Manager creates and associates the web ACLs itself.
- E — GuardDuty is not a prerequisite for Firewall Manager.
</details>

---

### Q41. An Aurora PostgreSQL cluster has five replicas. Heavy reporting queries sent to the reader endpoint slow down customer-facing reads that also use the reader endpoint. The company wants reporting to run only on two larger replicas and application reads to use the other replicas, with minimal changes. What should a solutions architect do?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Create an Aurora custom endpoint for reporting that contains the two large replicas, and a second custom endpoint for the application that contains the remaining replicas.
- B. Give the two large replicas a lower failover priority tier so that the reader endpoint routes reporting traffic to them.
- C. Restore a separate Aurora cluster from a snapshot every night and point reporting at it.
- D. Enable Aurora Auto Scaling on the cluster so that the reader endpoint adds replicas under load.

<details><summary>Answer</summary>

**A.** Custom endpoints balance connections across a chosen set of instances, which isolates the two workloads.

- B — Priority tiers affect only which replica is promoted during failover, not how reads are routed.
- C — Reports would run on data up to a day old, and there is an extra cluster to manage.
- D — The reader endpoint still mixes both workloads on every replica.
</details>

---

### Q42. A fleet of Linux web servers spans three Availability Zones. The servers need a shared POSIX file system for user uploads that keeps working if an AZ fails, scales automatically and needs no capacity planning. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. An io2 EBS volume with Multi-Attach enabled and attached to all instances
- B. Instance store volumes kept synchronized between instances with rsync
- C. An Amazon EFS file system with the Regional (Standard) storage class and a mount target in each AZ
- D. A Single-AZ Amazon FSx for Windows File Server file system

<details><summary>Answer</summary>

**C.** EFS with Regional storage stores data redundantly across multiple AZs, grows elastically and supports concurrent NFS access.

- A — Multi-Attach works only within one AZ and needs a cluster-aware file system.
- B — Instance store data is lost when an instance stops, and rsync is fragile.
- D — FSx for Windows is SMB-based and the Single-AZ deployment does not survive an AZ failure.
</details>

---

### Q43. A Lambda function generates S3 presigned URLs with a 5-day expiration for business partners. Partners report that the links stop working after a few hours with an `ExpiredToken` error. Which solution provides 5-day links and follows security best practices?
<!-- domain: secure -->
<!-- topic: 03-storage -->

- A. Set the presigned URL expiration to the maximum of 604,800 seconds.
- B. Increase the maximum session duration of the Lambda execution role to 12 hours.
- C. Make the objects public and use random, hard-to-guess object keys.
- D. Serve the objects through CloudFront with OAC, and generate CloudFront signed URLs with a 5-day expiration using a trusted key group.

<details><summary>Answer</summary>

**D.** A presigned URL is valid only as long as the credentials that signed it, and the Lambda role's temporary credentials expire within hours. CloudFront signed URLs use a key pair and can carry any expiration you set.

- A — The URL still stops working when the temporary credentials expire.
- B — Lambda execution-role sessions do not follow this setting, and 12 hours is still shorter than 5 days.
- C — Public objects break least-privilege and confidentiality.
</details>

---

### Q44. A software vendor serves 2 GB installers to users worldwide directly from an S3 bucket and sends about 300 TB per month to the internet. Data transfer charges are high, and users far from the Region complain about slow downloads. What should the vendor do?
<!-- domain: cost -->
<!-- topic: 01-vpc-networking -->

- A. Enable S3 Transfer Acceleration and give users the accelerate endpoint.
- B. Put an Amazon CloudFront distribution with OAC in front of the bucket and serve downloads through it.
- C. Enable Requester Pays on the bucket.
- D. Move the installers to S3 One Zone-IA.

<details><summary>Answer</summary>

**B.** Data transferred from S3 to CloudFront is free, CloudFront's internet transfer pricing is lower at volume, and caching at the edge makes downloads faster.

- A — Transfer Acceleration adds charges on top of data transfer and is aimed at long-distance transfers into and out of the bucket, not cached distribution.
- C — Requester Pays requires authenticated AWS requesters, so anonymous users could not download.
- D — Data transfer cost does not change, and retrieval fees are added.
</details>

---

### Q45. Users around the world upload 5–20 GB video files to one S3 bucket in us-east-1. Uploads from Asia and Australia are slow and often fail partway through. Which two actions will improve upload performance and reliability? (Choose two.)
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. Configure Cross-Region Replication from the bucket to buckets in Asia and Australia.
- B. Store the uploads in S3 Glacier Flexible Retrieval.
- C. Ask AWS to raise the bucket's request-rate quota.
- D. Enable S3 Transfer Acceleration and upload through the accelerate endpoint.
- E. Use multipart upload with parallel parts, and retry only the parts that fail.

<details><summary>Answer</summary>

**D and E.** Transfer Acceleration sends uploads over the AWS edge network. Multipart upload transfers parts in parallel and recovers from failures by retrying individual parts.

- A — Replication starts only after the slow upload to us-east-1 has finished.
- B — A storage class does not affect upload speed.
- C — The request rate is not the bottleneck.
</details>

---

### Q46. A company has 2,000 S3 buckets in 60 accounts. It must continuously find and classify personal data, such as passport and credit card numbers, and see the findings centrally in AWS Security Hub. Which solution has the LEAST operational overhead?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Enable Amazon GuardDuty S3 Protection in all accounts.
- B. Enable Amazon Inspector in all accounts with a delegated administrator.
- C. Enable Amazon Macie with a delegated administrator account in AWS Organizations, turn on automated sensitive data discovery, and publish findings to Security Hub.
- D. Run scheduled Amazon Athena queries with regular expressions over every bucket.

<details><summary>Answer</summary>

**C.** Macie discovers and classifies sensitive data in S3 across the organization and integrates with Security Hub.

- A — GuardDuty detects threats from API activity. It does not scan object contents.
- B — Inspector scans EC2, ECR and Lambda for vulnerabilities.
- D — This is custom, expensive to run and incomplete.
</details>

---

### Q47. An order service publishes events that three downstream services (billing, shipping and analytics) must each receive. Each service must process events at its own pace and must not lose events if it is down for several hours. The design must keep the services loosely coupled. Which design meets these requirements?
<!-- domain: resilient -->
<!-- topic: 05-application-integration -->

- A. Publish to an Amazon SNS topic that has one Amazon SQS queue subscribed for each service, and give each queue a dead-letter queue.
- B. Send events to a single Amazon SQS standard queue that all three services poll.
- C. Have the order service call each downstream service's REST API synchronously, with retries.
- D. Send events to a single Amazon SQS FIFO queue and use a different message group ID for each service.

<details><summary>Answer</summary>

**A.** SNS-to-SQS fan-out sends a copy of every event to each service's queue, which keeps it until the service is ready to process it.

- B — Each message is consumed by only one of the services.
- C — This couples the services tightly and loses events when a service is down for a long time.
- D — Message groups control ordering. They do not copy a message to several consumers.
</details>

---

### Q48. A distributed processing engine writes several TB of temporary shuffle data per node. It needs millions of random IOPS at the lowest possible latency. The data can be regenerated if a node is lost. Which storage option is the MOST suitable?
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. io2 Block Express EBS volumes at maximum provisioned IOPS
- B. Storage optimized instances with local NVMe instance store volumes, such as the I4i family
- C. Amazon EFS in Max I/O performance mode
- D. Amazon S3 Express One Zone directory buckets

<details><summary>Answer</summary>

**B.** Local NVMe instance store gives millions of random IOPS at very low latency at no extra cost, and it is a good fit for temporary data that can be regenerated.

- A — Network-attached EBS costs more and has higher latency, and each volume tops out far below millions of IOPS.
- C — EFS is a network file system with higher latency.
- D — S3 Express offers single-digit-millisecond object access, not local block IOPS.
</details>

---

### Q49. A SaaS monitoring vendor needs read-only access to a customer's AWS account. The customer wants to prevent the confused deputy problem, in which another customer of the vendor could trick the vendor into accessing this customer's account. How should access be granted?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Create an IAM user with read-only permissions and send its access keys to the vendor.
- B. Create an IAM role that trusts the vendor's AWS account, with no conditions.
- C. Create an IAM role that trusts all principals (`*`), with an `aws:SourceIp` condition for the vendor's IP ranges.
- D. Create an IAM role that trusts the vendor's AWS account and requires the `sts:ExternalId` condition to equal the unique ID the vendor assigned to this customer.

<details><summary>Answer</summary>

**D.** A unique external ID ensures that the vendor can assume the role only when acting on behalf of this specific customer, which prevents the confused deputy problem.

- A — Long-term keys shared with a third party are poor practice.
- B — Without an external ID, the role is exposed to the confused deputy problem.
- C — Trusting `*` is dangerous, and IP conditions are a weak control.
</details>

---

### Q50. A DynamoDB table holds 40 TB of order history. Items older than 90 days are rarely read but must remain queryable through the same DynamoDB API at low latency. Storage accounts for 80% of the table's cost. What is the MOST cost-effective change?
<!-- domain: cost -->
<!-- topic: 04-databases -->

- A. Change the table class to DynamoDB Standard-Infrequent Access.
- B. Export the old items to Amazon S3 and query them with Amazon Athena.
- C. Switch the table to provisioned capacity with auto scaling.
- D. Enable TTL to delete items older than 90 days.

<details><summary>Answer</summary>

**A.** Standard-IA lowers storage cost substantially in exchange for higher request prices, which suits tables where storage dominates the cost. The API and latency stay the same.

- B — Athena is a different API with different latency.
- C — Capacity mode affects throughput cost, not storage cost.
- D — The data must remain queryable, so it cannot be deleted.
</details>

---

### Q51. A web application runs on EC2 instances in an Auto Scaling group behind an ALB with sticky sessions. Session data is kept in each instance's memory, so users are logged out when instances are terminated during scale-in or fail. The company wants to stop these logouts while keeping latency low. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Increase the ALB sticky session cookie duration to 24 hours.
- B. Enable scale-in protection on every instance in the Auto Scaling group.
- C. Store session data in Amazon ElastiCache (Valkey or Redis OSS) with Multi-AZ and automatic failover, and stop relying on sticky sessions.
- D. Write session data to an EBS volume attached to each instance.

<details><summary>Answer</summary>

**C.** An external, highly available in-memory store makes the web tier stateless, so any instance can serve any user at sub-millisecond latency.

- A — Sessions are still lost when the instance holding them is terminated.
- B — The group can no longer scale in, and instances that fail still lose their sessions.
- D — The data is still tied to one instance and its lifecycle.
</details>

---

### Q52. Workloads in 40 VPCs connect through AWS Transit Gateway to a central egress VPC. Security requires that outbound HTTPS be allowed only to approved domain names, checked against the TLS SNI, and that all other egress be dropped, including connections made directly to IP addresses. Which solution meets these requirements?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Add security group outbound rules that reference the approved domain names.
- B. Configure Route 53 Resolver DNS Firewall to block DNS queries for unapproved domains.
- C. Associate an AWS WAF web ACL with the NAT gateway in the egress VPC.
- D. Deploy AWS Network Firewall in the central VPC with a stateful domain-list allowlist rule group and a default drop action, and route Transit Gateway traffic through the firewall endpoints.

<details><summary>Answer</summary>

**D.** Network Firewall inspects SNI and Host headers with stateful domain lists, and a default drop blocks everything else, including connections made directly to IP addresses.

- A — Security groups cannot use domain names.
- B — DNS filtering is bypassed by connecting directly to an IP address.
- C — WAF cannot be associated with NAT gateways.
</details>

---

### Q53. Machine learning training runs on 200 GPU instances that repeatedly read a 500 TB dataset stored in Amazon S3. The job needs a file system with full POSIX semantics, sub-millisecond latency and hundreds of GB/s of aggregate throughput, and results must be written back to S3. Which solution meets these requirements?
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. Amazon EFS with Elastic throughput mounted on every instance
- B. Amazon FSx for Lustre linked to the S3 bucket through a data repository association
- C. Mountpoint for Amazon S3 on each instance
- D. Amazon FSx for Windows File Server with SSD storage

<details><summary>Answer</summary>

**B.** FSx for Lustre provides sub-millisecond latency and scales to hundreds of GB/s, and it imports from and exports to S3 automatically.

- A — EFS cannot reach this throughput or latency at this scale.
- C — Mountpoint lacks full POSIX semantics and does not deliver sub-millisecond latency.
- D — It is an SMB, Windows-oriented file system that is not designed for HPC throughput.
</details>

---

### Q54. An organization with 120 accounts wants rightsizing recommendations for over-provisioned EC2 instances, EBS volumes, Lambda memory settings and ECS tasks on Fargate across all accounts, with the LEAST effort. What should it do?
<!-- domain: cost -->
<!-- topic: 08-management-governance -->

- A. Opt in to AWS Compute Optimizer for the whole organization from the management account or a delegated administrator account.
- B. Review AWS Trusted Advisor checks in each account separately.
- C. Build CloudWatch dashboards and scripts that compare resource usage with instance sizes.
- D. Create AWS Budgets alerts for every account.

<details><summary>Answer</summary>

**A.** Compute Optimizer analyzes usage metrics and gives organization-wide rightsizing recommendations for EC2, Auto Scaling groups, EBS, Lambda, ECS on Fargate and more.

- B — Checking accounts one by one takes a lot of effort, and these checks give less detailed rightsizing advice.
- C — This is custom work to build and maintain.
- D — Budgets alert on spend. They do not recommend sizes.
</details>

---

### Q55. Amazon GuardDuty reports an EC2 instance communicating with a known command-and-control IP address. Analysts need to see quickly which IAM roles, IP addresses and other resources interacted with this instance over the past weeks, using graph visualizations, without building any data pipelines. Which service should they use?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Amazon Athena queries over CloudTrail logs and VPC Flow Logs
- B. AWS Security Hub
- C. Amazon Detective
- D. Amazon Inspector

<details><summary>Answer</summary>

**C.** Detective automatically builds a behavior graph from CloudTrail, VPC Flow Logs and GuardDuty data so analysts can investigate the scope and root cause of a finding.

- A — This works, but only after you build and maintain queries and pipelines.
- B — Security Hub aggregates findings and checks compliance but does not provide investigation graphs.
- D — Inspector finds vulnerabilities and does not investigate activity.
</details>

---

### Q56. A data center connects to AWS over a single 10 Gbps AWS Direct Connect connection to a transit gateway through a Direct Connect gateway. The company needs a backup path that takes over automatically if the Direct Connect connection fails. Reduced bandwidth during failover is acceptable. What is the MOST cost-effective solution?
<!-- domain: resilient -->
<!-- topic: 01-vpc-networking -->

- A. Order a second 10 Gbps Direct Connect connection at the same Direct Connect location.
- B. Create an AWS Site-to-Site VPN connection over the internet to the same transit gateway, and use BGP so that the Direct Connect routes are preferred.
- C. Create VPC peering connections between the on-premises network and each VPC.
- D. Deploy AWS Client VPN for all on-premises servers.

<details><summary>Answer</summary>

**B.** A Site-to-Site VPN is a cheap backup path. For the same prefixes, routes learned over Direct Connect are preferred, so traffic moves to the VPN automatically when Direct Connect fails.

- A — A second connection costs more, and using the same location leaves a shared point of failure.
- C — VPC peering connects VPCs to each other and cannot connect on-premises networks.
- D — Client VPN is for remote users, not for site-to-site connectivity.
</details>

---

### Q57. Amazon Athena queries over 50 TB of CSV log files in S3 scan the entire dataset and take minutes to finish. Most queries filter on a date range and select only a few columns. What will improve query performance the most?
<!-- domain: performance -->
<!-- topic: 06-data-ml -->

- A. Run the queries in a separate Athena workgroup with a higher per-query data usage limit.
- B. Move the log files to S3 Standard-IA.
- C. Compress the CSV files with gzip.
- D. Convert the data to Apache Parquet partitioned by date, and use partition projection.

<details><summary>Answer</summary>

**D.** Columnar Parquet reads only the selected columns, and date partitions let Athena skip irrelevant data. Together they cut both the data scanned and the query time.

- A — Workgroup limits control cost and do not make queries faster.
- B — A storage class does not affect query performance.
- C — Gzip reduces bytes scanned, but every column is still scanned and gzip files cannot be split.
</details>

---

### Q58. A company must prevent resources from being created in any Region other than eu-central-1 and eu-west-1 in all member accounts, including accounts added later. Global services such as IAM, Organizations, CloudFront, Route 53 and STS must keep working. The control must prevent violations, not only detect them. Which solution meets these requirements?
<!-- domain: secure -->
<!-- topic: 08-management-governance -->

- A. Attach an SCP to the organization root that denies all actions except a `NotAction` list of global services when `aws:RequestedRegion` is not eu-central-1 or eu-west-1.
- B. Deploy an AWS Config rule in every account that flags resources created in other Regions.
- C. Attach a permissions boundary to every IAM role that limits actions to the two Regions.
- D. Add an IAM identity policy with an `aws:RequestedRegion` condition to every user and role in every account.

<details><summary>Answer</summary>

**A.** An SCP applies to every principal in member accounts, including the root user and accounts added later. `NotAction` exempts the global services that are called through us-east-1 endpoints.

- B — Config only detects violations after the fact.
- C — Boundaries must be attached to every principal, they do not cover the root user, and they are easy to miss in new accounts.
- D — This has the same coverage and maintenance problems as C.
</details>

---

### Q59. An S3 bill shows storage that is much higher than the total size of the objects listed in S3 Inventory. The application uploads large files with multipart upload and often crashes partway through an upload. What is the simplest fix?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. Move all objects to S3 Intelligent-Tiering.
- B. Enable S3 Versioning on the bucket.
- C. Add a lifecycle rule with an `AbortIncompleteMultipartUpload` action that runs 7 days after an upload starts.
- D. Enable S3 Transfer Acceleration so that uploads finish before the application crashes.

<details><summary>Answer</summary>

**C.** Parts of incomplete multipart uploads are billed as storage but do not appear as objects. A lifecycle abort rule cleans them up automatically.

- A — Intelligent-Tiering does not remove orphaned upload parts.
- B — Versioning keeps even more data.
- D — Faster uploads do not address the crashes or remove the existing parts.
</details>

---

### Q60. S3 event notifications invoke a Lambda function asynchronously. Some events fail after all automatic retries and are lost. The team needs to capture each failed event together with details about the invocation error so the event can be reprocessed later, with the LEAST effort. What should it do?
<!-- domain: resilient -->
<!-- topic: 02-compute -->

- A. Increase the function timeout to 15 minutes.
- B. Configure an on-failure destination, such as an SQS queue or EventBridge event bus, for asynchronous invocations.
- C. Increase the maximum retry attempts for asynchronous invocation to 10.
- D. Configure S3 to invoke the function synchronously so that errors return to S3.

<details><summary>Answer</summary>

**B.** Lambda destinations send failed asynchronous invocation records, including the original event and the error response, to a target you choose.

- A — A longer timeout does not capture events that fail.
- C — The maximum for asynchronous invocations is 2 retries.
- D — S3 event notifications always invoke Lambda asynchronously.
</details>

---

### Q61. An organization has 90 accounts. It must record management events and S3 data events for selected buckets from every account and Region in one bucket in the Log Archive account. Administrators of member accounts must not be able to stop or delete this logging, and new accounts must be covered automatically. Which solution has the LEAST overhead?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Use CloudFormation StackSets to deploy a trail in each account and add an SCP that protects the trails.
- B. Create an AWS Config aggregator in the Log Archive account.
- C. Stream each account's CloudWatch Logs to the Log Archive account with subscription filters.
- D. Create a multi-Region organization trail from the management account or a delegated administrator account that delivers logs to the Log Archive bucket.

<details><summary>Answer</summary>

**D.** An organization trail covers every current and future member account and Region automatically. Member accounts can see the trail but cannot change or delete it.

- A — This works but is more to deploy and maintain.
- B — Config records resource configurations, not API activity.
- C — This does not capture CloudTrail events and is complex to set up.
</details>

---

### Q62. Order events go to an Amazon SQS FIFO queue that uses a single message group ID, `orders`, and throughput is limited to about 300 messages per second. Events must stay in order only for each individual customer, and the system must handle more than 10,000 messages per second. What should a solutions architect do?
<!-- domain: performance -->
<!-- topic: 05-application-integration -->

- A. Use the customer ID as the message group ID and enable high throughput mode on the FIFO queue.
- B. Replace the FIFO queue with a standard queue.
- C. Send messages in batches of 10 and keep the single message group ID.
- D. Add more consumers that read the same message group in parallel.

<details><summary>Answer</summary>

**A.** Ordering is kept within each message group, so many groups can be processed in parallel. High throughput mode raises the per-queue limits far beyond the default.

- B — A standard queue loses ordering for each customer.
- C — Batching raises throughput only to about 3,000 messages per second, and a single group is still processed one message at a time.
- D — FIFO delivers each message group in order to one consumer at a time, so more consumers do not help.
</details>

---

### Q63. For compliance, a company must keep monthly EBS snapshots for 7 years. The snapshots are almost never restored, and a restore time of up to 72 hours is acceptable. How can the company reduce snapshot storage cost the most?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. Copy the snapshots to a second Region.
- B. Move the monthly snapshots to the EBS Snapshots Archive tier with Amazon Data Lifecycle Manager or AWS Backup.
- C. Create AMIs from the snapshots and delete the original snapshots.
- D. Keep the snapshots in the standard tier and delete every other monthly snapshot.

<details><summary>Answer</summary>

**B.** The archive tier costs up to 75% less for snapshots kept long term. Restores take 24–72 hours, which matches the requirement.

- A — Copying to another Region adds cost.
- C — AMIs still depend on standard-tier snapshots.
- D — Deleting snapshots breaks the retention requirement.
</details>

---

### Q64. An internal reporting application runs on EC2 with Amazon RDS, and all infrastructure is defined in AWS CloudFormation. The DR requirements are an RTO of 8 hours and an RPO of 24 hours in another Region. Which DR strategy is the MOST cost-effective?
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. Multi-site active-active in both Regions
- B. Warm standby with a scaled-down copy of the stack always running in the DR Region
- C. Pilot light with an RDS cross-Region read replica always running in the DR Region
- D. Backup and restore: daily AWS Backup jobs with cross-Region copies, and the stack redeployed from CloudFormation during a disaster

<details><summary>Answer</summary>

**D.** With RTO and RPO measured in hours, backup and restore is the cheapest strategy that still meets them.

- A — This is the most expensive strategy and goes far beyond the requirements.
- B — Paying for always-on resources is unnecessary here.
- C — A continuously running replica costs more than these objectives require.
</details>

---

### Q65. An S3 bucket must be accessible only from applications in one VPC through the S3 gateway endpoint `vpce-0abc123`, except for a break-glass administrator role. The instances use private IP addresses in 10.0.0.0/16. Which bucket policy approach enforces this?
<!-- domain: secure -->
<!-- topic: 01-vpc-networking -->

- A. Deny all requests when `aws:SourceIp` is not in 10.0.0.0/16.
- B. Attach a VPC endpoint policy that allows access only to this bucket, and leave the bucket policy unchanged.
- C. Deny `s3:*` when `aws:SourceVpce` is not `vpce-0abc123`, except when `aws:PrincipalArn` is the break-glass role.
- D. Add network ACL rules on the private subnets that allow only S3 prefix list traffic.

<details><summary>Answer</summary>

**C.** `aws:SourceVpce` identifies requests that arrive through the endpoint, and the `aws:PrincipalArn` exception keeps a controlled path for the administrator.

- A — `aws:SourceIp` contains only public IP addresses and is not populated for requests through a VPC endpoint, so this would deny everyone.
- B — Endpoint policies limit what the VPC can reach but do not stop access to the bucket from anywhere else.
- D — NACLs do not control access to the bucket from outside the VPC.
</details>

---
