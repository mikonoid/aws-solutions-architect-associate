# Mock Exam 4 — SAA-C03 (original practice questions)

> 65 questions · 130 minutes · passing score 720/1000 (~72%).
> Domain mix: Secure 20 · Resilient 17 · High-Performing 16 · Cost-Optimized 12.
> Try it in the [exam simulator](../simulator/) or answer here and expand each answer.

---

### Q1. A company runs an Amazon RDS for PostgreSQL database in a Multi-AZ DB instance deployment. During recent maintenance events, failover took about 90 seconds, and the standby cannot serve any traffic. The company wants failovers that typically complete in under 35 seconds and wants to offload read-only queries to the standby capacity, without migrating to Aurora. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Keep the Multi-AZ DB instance deployment and increase the instance size so that crash recovery completes faster.
- B. Create a read replica in another Availability Zone and promote it manually when the primary fails.
- C. Deploy an RDS for PostgreSQL Multi-AZ DB cluster (one writer and two readable standby instances in three AZs) and migrate the database to it.
- D. Create a cross-Region read replica and use Amazon Route 53 failover routing to redirect clients during an outage.

<details><summary>Answer</summary>

**C.** A Multi-AZ DB cluster has a writer and two readable standbys in three AZs, uses semi-synchronous replication, and typically fails over in under 35 seconds. Its reader endpoint lets the application offload read-only queries to the standbys.

- A — A Multi-AZ DB instance standby is never readable, and a larger instance does not materially change failover behavior.
- B — Manual promotion of a read replica is slow, uses asynchronous replication (possible data loss), and is not automatic failover.
- D — A cross-Region replica is a DR mechanism with asynchronous lag and manual promotion; it does not give sub-35-second in-Region failover.
</details>

---

### Q2. A financial services firm must store trade confirmation documents in Amazon S3 for 7 years. Regulators require that no user, including the AWS account root user, can overwrite or delete any document version before the retention period ends. Which solution meets this requirement?
<!-- domain: secure -->
<!-- topic: 03-storage -->

- A. Enable S3 Object Lock on the bucket and apply a default retention of 7 years in compliance mode.
- B. Enable S3 Object Lock on the bucket and apply a default retention of 7 years in governance mode.
- C. Enable versioning and MFA Delete on the bucket, and restrict s3:DeleteObject in the bucket policy.
- D. Place a legal hold on every object as it is uploaded, and remove the hold after 7 years with a scheduled AWS Lambda function.

<details><summary>Answer</summary>

**A.** In compliance mode, a locked object version cannot be overwritten or deleted by any user, including the root user, and the retention period cannot be shortened. This is the WORM control regulators expect.

- B — Governance mode can be bypassed by principals that have the s3:BypassGovernanceRetention permission.
- C — The root user can still disable MFA Delete or change the bucket policy, so deletion is not prevented for everyone.
- D — Legal holds have no expiry and can be removed at any time by a user with s3:PutObjectLegalHold, so they do not enforce a fixed retention period.
</details>

---

### Q3. A retail application stores product data in an Amazon DynamoDB table. Read traffic is very heavy and repetitive during flash sales, and the business wants read latency to drop from single-digit milliseconds to microseconds. The development team wants to make the fewest possible code changes. What should a solutions architect recommend?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Place an Amazon ElastiCache cluster in front of the table and implement a lazy-loading cache in the application.
- B. Deploy a DynamoDB Accelerator (DAX) cluster and point the application's DynamoDB client at the DAX endpoint.
- C. Switch the table to provisioned capacity mode and double the read capacity units.
- D. Create a global secondary index that projects all attributes and direct reads to the index.

<details><summary>Answer</summary>

**B.** DAX is an in-memory, write-through cache that is API-compatible with DynamoDB, so reads can drop to microseconds with only a client configuration change.

- A — ElastiCache can also cache data, but it requires writing and maintaining cache logic in the application.
- C — More read capacity prevents throttling but does not reduce latency below DynamoDB's single-digit milliseconds.
- D — A GSI is still served by DynamoDB storage with millisecond latency and adds write cost.
</details>

---

### Q4. A company has a steady baseline of compute usage that it expects to keep for the next 3 years. The workloads run on Amazon EC2 in three AWS Regions and often move between instance families, and some services are being migrated to AWS Fargate and AWS Lambda. Which purchasing option provides the largest discount while keeping this flexibility?
<!-- domain: cost -->
<!-- topic: 02-compute -->

- A. EC2 Standard Reserved Instances for the current instance types in each Region
- B. EC2 Instance Savings Plans for the current instance families
- C. EC2 Convertible Reserved Instances, exchanged when instance families change
- D. Compute Savings Plans with a 3-year term

<details><summary>Answer</summary>

**D.** Compute Savings Plans apply automatically to EC2 usage in any Region, instance family, size, OS, or tenancy, and also cover Fargate and Lambda. A 3-year commitment gives the deepest discount that still keeps this flexibility.

- A — Standard RIs are tied to an instance family and Region, and they do not cover Fargate or Lambda.
- B — EC2 Instance Savings Plans are tied to one instance family in one Region, and they do not cover Fargate or Lambda.
- C — Convertible RIs require manual exchanges and apply only to EC2, not to Fargate or Lambda.
</details>

---

### Q5. An auditor found that a production Amazon RDS for MySQL DB instance was created without encryption at rest. The company must encrypt the database with an AWS KMS key and can accept a short maintenance window. Which approach should the solutions architect use?
<!-- domain: secure -->
<!-- topic: 04-databases -->

- A. Modify the DB instance and enable storage encryption, then apply the change immediately.
- B. Take a snapshot of the DB instance, copy the snapshot with encryption enabled using a KMS key, and restore a new DB instance from the encrypted copy.
- C. Enable Amazon EBS encryption by default in the Region and reboot the DB instance.
- D. Create an encrypted read replica of the unencrypted DB instance and promote it.

<details><summary>Answer</summary>

**B.** You cannot turn on encryption for an existing RDS instance. The supported method is to copy a snapshot with encryption enabled, restore from the encrypted snapshot, and then cut over to the new instance.

- A — Storage encryption can only be set when the instance is created; it cannot be added later by modifying the instance.
- C — EBS encryption by default affects EC2 EBS volumes, not existing RDS storage.
- D — RDS does not support creating an encrypted read replica from an unencrypted source instance.
</details>

---

### Q6. A gaming company runs Amazon Aurora MySQL in us-east-1, and players in Europe and Asia complain about slow profile reads. The company also needs disaster recovery for a full Regional outage with an RPO of about 1 second and an RTO of about 1 minute. Which solution meets these requirements with the LEAST operational overhead?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Convert the cluster to an Aurora Global Database with secondary Regions in Europe and Asia, and use managed failover during a Regional outage.
- B. Create cross-Region Aurora read replicas based on binary log replication in Europe and Asia.
- C. Use AWS Backup to copy Aurora snapshots to Europe and Asia every hour.
- D. Add Aurora Replicas in additional Availability Zones in us-east-1 and enable Multi-AZ.

<details><summary>Answer</summary>

**A.** Aurora Global Database uses storage-based replication with typical lag under 1 second. It provides low-latency local reads in secondary Regions and can promote a secondary Region in about a minute.

- B — Binlog-based replicas usually lag more, increase load on the writer, and need a manual promotion process, so they miss the targets.
- C — Hourly snapshot copies give an RPO of up to an hour and a long restore time.
- D — Replicas in the same Region do not help readers far from that Region and do not protect against a Regional outage.
</details>

---

### Q7. A serverless API uses AWS Lambda functions that connect to an Amazon RDS for PostgreSQL DB instance. During traffic spikes, thousands of concurrent function invocations open new connections and the database returns "too many connections" errors. Which solution resolves this with the LEAST change to the database tier?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Increase the DB instance class and raise the max_connections parameter.
- B. Convert the DB instance to a Multi-AZ deployment.
- C. Put Amazon RDS Proxy in front of the database and point the Lambda functions at the proxy endpoint.
- D. Create a read replica and send half of the Lambda connections to it.

<details><summary>Answer</summary>

**C.** RDS Proxy pools and shares database connections. Thousands of short-lived Lambda connections are multiplexed over a small set of database connections, which prevents connection exhaustion.

- A — This raises the limit but does not stop connection storms, and it increases cost.
- B — Multi-AZ adds availability, not connection capacity, and the standby cannot accept connections.
- D — A replica serves reads only and splits the problem without solving it, because writes still exhaust the primary.
</details>

---

### Q8. An application on Amazon EC2 connects to an Amazon RDS for MySQL database by using a password stored in a configuration file. A security review requires removing hardcoded credentials and rotating the database password automatically every 30 days without application downtime. Which combination of steps meets these requirements? (Choose two.)
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Store the password in an AWS Systems Manager Parameter Store SecureString parameter and enable its built-in 30-day automatic rotation.
- B. Store the credentials in AWS Secrets Manager and enable managed rotation on a 30-day schedule.
- C. Enable automatic key rotation on the AWS KMS key that encrypts the database.
- D. Attach an IAM role to the EC2 instances through an instance profile that allows secretsmanager:GetSecretValue on the secret, and have the application retrieve the secret at runtime.
- E. Store the credentials in the EC2 user data and encrypt the instance's root EBS volume.

<details><summary>Answer</summary>

**B and D.** Secrets Manager natively rotates RDS credentials on a schedule. The application uses its instance profile role to fetch the current secret at runtime, so no credentials are stored on the host.

- A — Parameter Store has no built-in automatic rotation for SecureString parameters.
- C — KMS key rotation changes key material, not the database password.
- E — User data is readable from the instance metadata and is still a hardcoded credential, and EBS encryption does not change that.
</details>

---

### Q9. A media company stores millions of objects larger than 1 MB in Amazon S3 Standard. Some objects are read heavily for weeks and then rarely, others are never read, and the patterns are unpredictable. Any object can be requested at any time and must be returned in milliseconds. Which solution reduces storage costs MOST without adding retrieval fees or operational work?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. Create a lifecycle rule that transitions all objects to S3 Standard-IA after 30 days.
- B. Create a lifecycle rule that transitions all objects to S3 One Zone-IA after 30 days.
- C. Create a lifecycle rule that transitions all objects to S3 Glacier Flexible Retrieval after 60 days.
- D. Move the objects to S3 Intelligent-Tiering.

<details><summary>Answer</summary>

**D.** S3 Intelligent-Tiering moves objects between access tiers automatically based on observed access, with no retrieval fees. Objects in the default tiers are returned in milliseconds, so it fits unknown and changing access patterns.

- A — Standard-IA adds per-GB retrieval fees, which become expensive for objects that become heavily read again.
- B — One Zone-IA has retrieval fees and stores data in a single AZ, which reduces resilience.
- C — Glacier Flexible Retrieval needs minutes to hours to restore objects, which breaks the millisecond access requirement.
</details>

---

### Q10. A company's order-processing application runs on Amazon EC2 with an Amazon RDS for MySQL database in one AWS Region. Leadership requires a disaster recovery plan for a Regional outage with an RPO of 5 minutes and an RTO of 3 hours, at the lowest possible cost. Which DR strategy should the solutions architect implement?
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. Backup and restore: take nightly RDS snapshots and AMIs and copy them to a second Region.
- B. Pilot light: keep a cross-Region RDS read replica continuously replicating, keep AMIs and infrastructure templates ready, and launch the application tier only during a disaster.
- C. Warm standby: run a scaled-down but fully functional copy of the whole stack in a second Region at all times.
- D. Multi-site active/active: serve production traffic from two Regions at full capacity.

<details><summary>Answer</summary>

**B.** Pilot light keeps only the core data layer running and replicating, which meets an RPO of minutes. The application tier is provisioned from AMIs and templates during an event, which fits within a 3-hour RTO at low standing cost.

- A — Nightly snapshots give an RPO of up to 24 hours, far beyond 5 minutes.
- C — Warm standby meets the targets but costs more because the full stack runs all the time, and the 3-hour RTO does not require it.
- D — Active/active is the most expensive option and is far more than these targets need.
</details>

---

### Q11. An application tier runs on Amazon EC2 instances in an Auto Scaling group across private subnets, and the instance IP addresses change frequently. An Amazon RDS for PostgreSQL database runs in separate private subnets. Only the application instances may connect to the database on port 5432. What is the MOST secure and maintainable way to enforce this?
<!-- domain: secure -->
<!-- topic: 01-vpc-networking -->

- A. Add a network ACL rule to the database subnets that allows port 5432 from the application subnets' CIDR ranges.
- B. Add an inbound rule to the database security group that allows port 5432 from the VPC CIDR range.
- C. Add an inbound rule to the database security group that allows port 5432 with the application tier's security group as the source.
- D. Add an outbound rule to the application security group that allows port 5432 to the database subnets, and leave the database security group open.

<details><summary>Answer</summary>

**C.** Referencing the application security group as the source allows traffic only from instances that carry that group, no matter how their IP addresses change. It is least privilege and needs no maintenance.

- A — A subnet CIDR rule allows any resource in those subnets, and stateless NACLs also need return-traffic rules.
- B — Allowing the entire VPC is far broader than needed.
- D — An open database security group allows any source to connect; egress rules on the client do not protect the database.
</details>

---

### Q12. An e-commerce company has a production Amazon DynamoDB table with partition key `OrderId`. A new feature must list all orders for a given `CustomerId`, sorted by `OrderDate`, with low latency. The table cannot be recreated. What should the solutions architect do?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Add a global secondary index with partition key `CustomerId` and sort key `OrderDate`, and query the index.
- B. Add a local secondary index with sort key `OrderDate`, and query it by `CustomerId`.
- C. Run a Scan operation with a filter expression on `CustomerId` and sort the results in the application.
- D. Enable DynamoDB Accelerator (DAX) and query the table by `CustomerId`.

<details><summary>Answer</summary>

**A.** A GSI can be added to an existing table and can use a different partition key. Querying `CustomerId` with `OrderDate` as the sort key returns sorted results efficiently.

- B — LSIs must be defined when the table is created and keep the table's partition key (`OrderId`), so they cannot be queried by `CustomerId`.
- C — A Scan reads the entire table, which is slow and consumes large amounts of capacity.
- D — DAX caches existing access patterns; it cannot query a non-key attribute without an index.
</details>

---

### Q13. A company hosts its web application behind an Application Load Balancer in a single AWS Region. If the application becomes unhealthy, users should automatically see a static maintenance page hosted as an Amazon S3 static website. The domain is hosted in Amazon Route 53. Which configuration meets this requirement?
<!-- domain: resilient -->
<!-- topic: 01-vpc-networking -->

- A. Create weighted records that send 100% of traffic to the ALB and 0% to the S3 website, and change the weights manually during an outage.
- B. Create latency-based records for the ALB and the S3 website endpoint.
- C. Put Amazon CloudFront in front of the ALB and enable geographic restrictions to block traffic during an outage.
- D. Create failover routing records with the ALB as the primary (with health evaluation enabled) and the S3 website endpoint as the secondary.

<details><summary>Answer</summary>

**D.** Route 53 failover routing sends traffic to the primary while it is healthy, based on a health check or Evaluate Target Health on the alias. When the primary fails, Route 53 automatically answers with the secondary S3 website record.

- A — This needs manual intervention, so the failover is not automatic.
- B — Latency routing picks the lowest-latency endpoint, not a backup, and could send healthy-time traffic to the maintenance page.
- C — Geographic restrictions block countries; they do not fail over to another origin.
</details>

---

### Q14. A company serves private assets from an Amazon S3 bucket through Amazon CloudFront. The objects are encrypted with SSE-KMS using a customer managed key. The bucket must not be publicly accessible, and users must not be able to bypass CloudFront by using S3 URLs. Which solution meets these requirements?
<!-- domain: secure -->
<!-- topic: 01-vpc-networking -->

- A. Make the bucket public and add a bucket policy condition that allows requests only with the CloudFront Referer header.
- B. Use the S3 static website endpoint as a custom origin and require a secret custom header in the bucket policy.
- C. Configure CloudFront origin access control (OAC), allow the CloudFront service principal for that distribution in the bucket policy, and allow it to use the KMS key in the key policy.
- D. Configure a legacy origin access identity (OAI) and grant it s3:GetObject in the bucket policy.

<details><summary>Answer</summary>

**C.** OAC signs CloudFront's requests to S3 and supports SSE-KMS. The bucket policy can restrict access to the specific distribution, and the bucket stays fully private.

- A — A public bucket violates the requirement, and the Referer header is easy to spoof.
- B — Website endpoints serve objects anonymously, so the bucket would have to allow public reads; website endpoints also do not support SSE-KMS objects.
- D — OAI is legacy and does not support SSE-KMS encrypted objects.
</details>

---

### Q15. A software vendor lets anonymous customers worldwide download large installer files directly from an Amazon S3 bucket in one Region. Data transfer out to the internet has become the largest line item on the bill, and customers far from the Region report slow downloads. Which change is the MOST cost-effective?
<!-- domain: cost -->
<!-- topic: 01-vpc-networking -->

- A. Enable S3 Transfer Acceleration on the bucket and publish the accelerated endpoint.
- B. Serve the files through an Amazon CloudFront distribution with the S3 bucket as the origin.
- C. Replicate the bucket to S3 buckets in five other Regions with Cross-Region Replication.
- D. Enable Requester Pays on the bucket.

<details><summary>Answer</summary>

**B.** Transfer from S3 to CloudFront is free, CloudFront data transfer out costs less than direct S3 internet egress, and edge caching speeds up downloads worldwide.

- A — Transfer Acceleration adds a per-GB charge on top of data transfer and mainly helps long-distance uploads.
- C — Replication adds storage and inter-Region transfer costs in every Region and still pays full S3 egress.
- D — Requester Pays requires authenticated AWS requesters, so anonymous customers could not download the files.
</details>

---

### Q16. A solutions architect is designing a new Amazon DynamoDB table for IoT alerts with partition key `DeviceId` and sort key `Timestamp`. The application must also run strongly consistent queries for a single device ordered by `Severity`. Which design meets this requirement?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Define a local secondary index with partition key `DeviceId` and sort key `Severity` when the table is created.
- B. Create a global secondary index with partition key `DeviceId` and sort key `Severity` after the table is created.
- C. Enable DynamoDB Accelerator (DAX) and sort the cached query results by `Severity` in the application.
- D. Use DynamoDB Streams to copy items into a second table keyed by `Severity`.

<details><summary>Answer</summary>

**A.** An LSI shares the table's partition key, adds an alternate sort key, and supports strongly consistent reads. It must be defined at table creation, which is possible because this is a new table.

- B — GSIs support only eventually consistent reads.
- C — DAX does not serve strongly consistent reads from its cache, and sorting in the application does not scale.
- D — Stream-based copies are asynchronous, so queries on the second table are not strongly consistent, and the design adds operational overhead.
</details>

---

### Q17. After a ransomware incident at a peer company, a CISO requires that backups of Amazon EBS volumes and Amazon RDS databases cannot be deleted or have their retention shortened, even if an administrator in the production account is compromised. The company uses AWS Organizations and AWS Backup. Which solution meets this requirement?
<!-- domain: secure -->
<!-- topic: 03-storage -->

- A. Enable deletion protection on all RDS DB instances and apply tags to EBS snapshots.
- B. Configure backup plan lifecycle rules that move recovery points to cold storage after 7 days.
- C. Keep the backups in a vault in the production account with a vault access policy that denies backup:DeleteRecoveryPoint.
- D. Copy recovery points to a backup vault in a separate, dedicated backup account and apply AWS Backup Vault Lock in compliance mode to that vault.

<details><summary>Answer</summary>

**D.** A separate account isolates the backups from compromised production credentials. Vault Lock in compliance mode makes the retention settings immutable, so no one, including the root user, can delete recovery points early.

- A — Deletion protection guards the DB instance, not its backups, and tags do not prevent deletion.
- B — Cold storage reduces cost but does not stop deletion.
- C — An administrator in the same account can edit or remove the vault access policy.
</details>

---

### Q18. A travel booking platform serves users in North America and Europe. Users must be able to write bookings with single-digit-millisecond latency in their nearest Region, and the data must stay available if an entire Region fails. The company wants a fully managed solution. Which database solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. An Amazon Aurora Global Database with the primary Region in North America and a secondary Region in Europe
- B. Amazon DynamoDB tables in each Region with DynamoDB Streams and AWS Lambda functions that copy changes between Regions
- C. Amazon DynamoDB global tables with replicas in a North American Region and a European Region
- D. A single Amazon DynamoDB table with on-demand backups copied to Europe daily

<details><summary>Answer</summary>

**C.** DynamoDB global tables provide fully managed, multi-active replication. Each Region accepts local reads and writes, and the other replica keeps serving if a Region fails.

- A — Aurora Global Database has one writer Region, so European writes would travel to North America.
- B — Custom stream replication works but adds code, conflict handling, and operational overhead.
- D — Daily backups give a 24-hour RPO and no local writes in Europe.
</details>

---

### Q19. A news site uses an Amazon Aurora MySQL cluster with a single writer instance. Read traffic swings from very low at night to 10 times higher during breaking news, and the writer's CPU spikes. The company wants read capacity to follow demand automatically. What should the solutions architect do?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Scale the writer instance to the largest available instance class.
- B. Configure Aurora Auto Scaling for Aurora Replicas with a target tracking policy on average reader CPU, and send read queries to the cluster reader endpoint.
- C. Place Amazon RDS Proxy in front of the writer instance.
- D. Enable Aurora Multi-AZ by adding a standby instance in another Availability Zone.

<details><summary>Answer</summary>

**B.** Aurora Auto Scaling adds and removes Aurora Replicas based on load. The reader endpoint load-balances reads across them, which takes read work off the writer.

- A — A larger writer is overprovisioned at night and still has a ceiling.
- C — RDS Proxy pools connections but does not add read compute.
- D — Aurora replicas already serve as failover targets; adding one without routing reads to it does not scale with demand.
</details>

---

### Q20. A company replicates an Amazon S3 bucket in us-east-1 to a bucket in eu-west-1. Versioning is enabled on both buckets and the replication rule is active. Unencrypted objects replicate, but objects encrypted with SSE-KMS do not. What must the solutions architect do to replicate the SSE-KMS objects?
<!-- domain: secure -->
<!-- topic: 03-storage -->

- A. Update the replication rule to include SSE-KMS encrypted objects, specify a KMS key in eu-west-1 for the replicas, and grant the replication role kms:Decrypt on the source key and kms:Encrypt on the destination key.
- B. Enable S3 Object Lock on the destination bucket.
- C. Replace the source key with a multi-Region KMS key; no change to the replication configuration is needed.
- D. Run an S3 Batch Replication job for the encrypted objects without changing any settings.

<details><summary>Answer</summary>

**A.** S3 Replication skips SSE-KMS objects unless the rule explicitly opts in and names a destination key. The replication IAM role also needs permission to decrypt with the source key and encrypt with the destination key.

- B — Object Lock is unrelated to replicating encrypted objects.
- C — Multi-Region keys can be used, but replication still requires the SSE-KMS opt-in and the KMS permissions.
- D — Batch Replication uses the same rule and permissions, so it fails the same way.
</details>

---

### Q21. Application servers in private subnets download about 40 TB per month from Amazon S3 in the same Region through a NAT gateway. The NAT gateway data processing charges are high. Which change reduces these costs the MOST?
<!-- domain: cost -->
<!-- topic: 01-vpc-networking -->

- A. Replace the NAT gateway with a NAT instance on a large EC2 instance.
- B. Create an interface VPC endpoint for Amazon S3 and use its endpoint-specific DNS names.
- C. Deploy an additional NAT gateway in each Availability Zone.
- D. Create a gateway VPC endpoint for Amazon S3 and associate it with the private subnets' route tables.

<details><summary>Answer</summary>

**D.** Gateway endpoints for S3 have no hourly or data processing charges. Traffic to S3 bypasses the NAT gateway through the route tables, with no application changes.

- A — A NAT instance adds management overhead and a bottleneck, and it still costs more than a free gateway endpoint.
- B — Interface endpoints charge per hour and per GB; they are cheaper than NAT but not the cheapest option.
- C — More NAT gateways add hourly charges and do not reduce data processing fees.
</details>

---

### Q22. A manufacturer runs 60 on-premises VMware and physical servers that run line-of-business applications. It wants AWS as its disaster recovery site with an RPO of seconds and an RTO of minutes, while paying as little as possible for idle DR compute. Which service should the solutions architect recommend?
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. AWS Backup with an on-premises backup gateway and daily backup plans
- B. AWS Storage Gateway Volume Gateway with scheduled EBS snapshots
- C. AWS Elastic Disaster Recovery (AWS DRS)
- D. AWS Application Migration Service (AWS MGN) with a one-time cutover

<details><summary>Answer</summary>

**C.** AWS DRS replicates block-level changes continuously (RPO in seconds) to a low-cost staging area. It launches full-size recovery instances only during a drill or disaster, giving an RTO of minutes.

- A — Daily backups give an RPO of up to 24 hours and long restore times.
- B — Snapshot-based recovery gives an RPO of hours and does not orchestrate server recovery.
- D — MGN is built for migration cutovers, not ongoing DR with failback.
</details>

---

### Q23. Users around the world upload 5–20 GB video files to a single Amazon S3 bucket in us-east-1. Uploads from distant countries are slow, and when a connection drops the whole upload restarts. Which combination of actions will improve upload performance and reliability? (Choose two.)
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. Use S3 multipart upload so parts upload in parallel and failed parts can be retried individually.
- B. Enable S3 Intelligent-Tiering on the bucket.
- C. Upload each file with a single PUT request to reduce request overhead.
- D. Enable S3 Versioning so that interrupted uploads can resume from the previous version.
- E. Enable S3 Transfer Acceleration and upload through the accelerate endpoint.

<details><summary>Answer</summary>

**A and E.** Multipart upload parallelizes transfers and retries only the failed parts. Transfer Acceleration sends uploads over the AWS edge network, which speeds up long-distance uploads.

- B — Intelligent-Tiering is a storage class for cost, not upload speed.
- C — A single PUT is limited to 5 GB and must restart from the beginning after any failure.
- D — Versioning keeps object versions; it cannot resume partial uploads.
</details>

---

### Q24. Data analysts access an Amazon S3 bucket from Amazon EC2 instances through a gateway VPC endpoint. Security policy requires that the bucket be accessible ONLY through that specific VPC endpoint, even for users who have valid IAM credentials. What should the solutions architect configure?
<!-- domain: secure -->
<!-- topic: 03-storage -->

- A. A bucket policy that denies requests unless aws:SourceIp matches the VPC's private CIDR range
- B. A bucket policy that denies all S3 actions unless the aws:SourceVpce condition key equals the endpoint ID
- C. A security group attached to the S3 bucket that allows only the VPC CIDR
- D. A network ACL on the private subnets that denies traffic to S3 public IP ranges

<details><summary>Answer</summary>

**B.** A bucket policy explicit Deny with aws:SourceVpce blocks every request that does not arrive through the specified endpoint, overriding any IAM Allow.

- A — Requests through a VPC endpoint do not present a usable aws:SourceIp, so private CIDR conditions do not work for this.
- C — S3 buckets cannot have security groups.
- D — NACLs control the subnets, not who can reach the bucket from other networks.
</details>

---

### Q25. A faulty deployment deleted about 30% of the items in an Amazon DynamoDB table 2 hours ago. Point-in-time recovery (PITR) is enabled on the table. The team must recover the data with minimal data loss. What should the solutions architect do?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Restore the table in place to a point in time just before the deployment.
- B. Replay the DynamoDB Streams records from the last 24 hours to re-create the deleted items.
- C. Read the missing items from a global table replica in another Region.
- D. Restore the table with PITR to a new table at a point just before the deployment, then copy back the missing items or switch the application to the restored table.

<details><summary>Answer</summary>

**D.** PITR restores to any second within the retention window, but always into a new table. The team can then reconcile the missing items or repoint the application.

- A — DynamoDB restores never overwrite an existing table.
- B — Streams record changes for only 24 hours and do not contain a full baseline image of the deleted items.
- C — Deletes replicate to global table replicas, so the data is gone there too.
</details>

---

### Q26. A visual effects studio renders frames with a batch job that checkpoints progress every few minutes and can resume on any instance. Jobs run irregularly a few weeks per quarter, and deadlines are flexible by several hours. Which compute option is the MOST cost-effective?
<!-- domain: cost -->
<!-- topic: 02-compute -->

- A. Amazon EC2 Spot Instances launched through an EC2 Auto Scaling group with multiple instance types and the price-capacity-optimized allocation strategy
- B. On-Demand Instances with On-Demand Capacity Reservations
- C. Amazon EC2 Dedicated Hosts
- D. 3-year Standard Reserved Instances for the peak instance count

<details><summary>Answer</summary>

**A.** Fault-tolerant, checkpointed, time-flexible work fits Spot well, with discounts of up to 90%. Diversifying instance types with price-capacity-optimized allocation reduces interruptions.

- B — Capacity Reservations are billed at the On-Demand rate whether used or not.
- C — Dedicated Hosts are the most expensive option and are needed only for licensing or compliance.
- D — A 3-year commitment for capacity used a few weeks per quarter wastes most of the reservation.
</details>

---

### Q27. A self-managed database on Amazon EC2 needs a single block volume that delivers 200,000 IOPS with sub-millisecond latency and 99.999% durability. The data must persist independently of the instance lifecycle. Which storage option meets these requirements?
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. An Amazon EBS gp3 volume with maximum provisioned IOPS
- B. An Amazon EBS st1 volume
- C. An Amazon EBS io2 Block Express volume
- D. NVMe instance store volumes

<details><summary>Answer</summary>

**C.** io2 Block Express supports up to 256,000 IOPS per volume with sub-millisecond latency and is designed for 99.999% durability.

- A — gp3 tops out well below 200,000 IOPS per volume and is designed for lower durability than io2.
- B — st1 is throughput-optimized HDD storage for sequential workloads, not high random IOPS.
- D — Instance store data is lost when the instance stops or fails, so it does not persist.
</details>

---

### Q28. A healthcare company caches patient session data in Amazon ElastiCache. Compliance requires encryption of data in transit and at rest, and each microservice must authenticate with its own credentials and be allowed only specific commands. Which configuration meets these requirements?
<!-- domain: secure -->
<!-- topic: 04-databases -->

- A. Restrict access with security groups that allow only the microservices' security groups.
- B. Create an ElastiCache for Valkey (or Redis OSS) cluster with in-transit and at-rest encryption enabled, and use role-based access control (RBAC) with a user per microservice.
- C. Enable encryption at rest with an AWS KMS key and leave in-transit encryption disabled to reduce latency.
- D. Place the cluster in private subnets and use network ACLs to allow only the application subnets.

<details><summary>Answer</summary>

**B.** Valkey and Redis OSS clusters support TLS in transit, KMS encryption at rest, and RBAC users with per-user access strings that limit commands and keys.

- A — Security groups control network access but provide no encryption or per-service authentication.
- C — In-transit encryption is a stated requirement.
- D — Network isolation alone does not provide encryption or per-service credentials.
</details>

---

### Q29. An Amazon RDS for MySQL DB instance has automated backups with a 7-day retention period. At 10:42 today, a developer accidentally dropped an important table. The last manual snapshot was taken 3 days ago. How can the team recover with the LEAST data loss?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Perform a point-in-time restore to a new DB instance at 10:41 today, then repoint the application or copy the table back.
- B. Restore the manual snapshot from 3 days ago to a new DB instance.
- C. Roll back the existing DB instance in place to 10:41 by using the Backtrack feature.
- D. Promote the instance's read replica, which still contains the table.

<details><summary>Answer</summary>

**A.** Automated backups plus transaction logs allow point-in-time restore to any second within the retention window (typically up to the last 5 minutes). The restore always creates a new instance.

- B — Restoring the snapshot loses 3 days of data.
- C — Backtrack exists only for Aurora MySQL, not for RDS for MySQL.
- D — The DROP TABLE statement replicates to the read replica almost immediately.
</details>

---

### Q30. A company is creating a new Amazon S3 bucket for confidential contracts. Requirements: the bucket must never become public by mistake, objects must be encrypted at rest with a key the company manages in AWS KMS, and all access must use encrypted connections. Which combination of actions meets these requirements? (Choose three.)
<!-- domain: secure -->
<!-- topic: 03-storage -->

- A. Enable static website hosting with an index document.
- B. Enable S3 Block Public Access at the account level and on the bucket.
- C. Grant each user access through object ACLs.
- D. Configure default bucket encryption with SSE-KMS using a customer managed key.
- E. Enable S3 Transfer Acceleration.
- F. Add a bucket policy statement that denies any request where aws:SecureTransport is false.

<details><summary>Answer</summary>

**B, D and F.** Block Public Access overrides any public ACL or policy. Default SSE-KMS encryption with a customer managed key covers encryption at rest. Denying requests with aws:SecureTransport false enforces TLS.

- A — Website hosting is meant for public content and supports only HTTP.
- C — ACLs are a legacy, hard-to-audit mechanism; AWS recommends disabling them (bucket owner enforced).
- E — Transfer Acceleration affects speed, not security.
</details>

---

### Q31. A genomics company runs thousands of Linux compute nodes that need a shared POSIX file system with sub-millisecond latency and hundreds of GB/s of aggregate throughput. Input datasets live in Amazon S3 and results must be written back to S3. Which storage solution should the solutions architect choose?
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. Amazon EFS with Elastic throughput mode
- B. Mountpoint for Amazon S3 on every node, reading the bucket directly
- C. Amazon FSx for Windows File Server
- D. Amazon FSx for Lustre linked to the S3 bucket through a data repository association

<details><summary>Answer</summary>

**D.** FSx for Lustre is a parallel file system built for HPC, with sub-millisecond latency and throughput that scales to hundreds of GB/s. A data repository association lazily loads objects from S3 and exports results back.

- A — EFS is a good general-purpose shared file system, but it does not reach Lustre-level throughput and latency or integrate natively with S3.
- B — Mountpoint does not provide full POSIX semantics (for example, in-place modification) and is not a low-latency shared file system.
- C — FSx for Windows File Server is SMB-based and intended for Windows workloads.
</details>

---

### Q32. A company has 25 development and test databases on provisioned Amazon Aurora PostgreSQL instances. Developers use them sporadically during business hours, and they sit idle at night and on weekends. The company wants to cut costs with the LEAST operational overhead. What should the solutions architect recommend?
<!-- domain: cost -->
<!-- topic: 04-databases -->

- A. Buy 1-year Reserved Instances for all 25 database instances.
- B. Write an AWS Lambda function on an EventBridge schedule that stops the clusters every evening and starts them every morning.
- C. Migrate the databases to Aurora Serverless v2 with a minimum capacity of 0 ACUs so that idle databases pause automatically.
- D. Convert the clusters to Multi-AZ with smaller instance classes.

<details><summary>Answer</summary>

**C.** Aurora Serverless v2 scales capacity in fine-grained ACUs with demand. With a minimum of 0 ACUs it pauses automatically when idle, so the company pays mainly for storage outside working hours, with nothing to schedule.

- A — RIs bill for every hour, including idle nights and weekends.
- B — Scheduling needs custom code, does not handle sporadic daytime idle time, and stopped Aurora clusters restart automatically after 7 days.
- D — Multi-AZ adds instances and cost.
</details>

---

### Q33. A web application runs on Amazon EC2 Linux instances that read and write shared user-uploaded files. The application must keep running and keep access to the shared files if an entire Availability Zone fails. Which combination of actions meets these requirements? (Choose two.)
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. Run the instances in an Auto Scaling group that spans at least two Availability Zones behind an Application Load Balancer.
- B. Store the files on an Amazon EFS One Zone file system.
- C. Store the files on an Amazon EFS file system with the Regional (multi-AZ) storage class and a mount target in each Availability Zone.
- D. Use a single io2 volume with EBS Multi-Attach shared by instances in all Availability Zones.
- E. Store the files on instance store volumes and synchronize them between instances with a cron job.

<details><summary>Answer</summary>

**A and C.** A multi-AZ Auto Scaling group behind an ALB keeps compute available. Regional EFS stores data redundantly across AZs and is mountable from every AZ.

- B — One Zone storage is lost or unavailable if its AZ fails.
- D — EBS Multi-Attach works only within a single AZ.
- E — Instance store is ephemeral, and cron synchronization is fragile and inconsistent.
</details>

---

### Q34. A security team requires that every new Amazon EBS volume and snapshot in an account's two active Regions be encrypted, including volumes created from unencrypted snapshots, without relying on developers to set any option. Which solution meets this requirement with the LEAST operational overhead?
<!-- domain: secure -->
<!-- topic: 03-storage -->

- A. Enable EBS encryption by default in both Regions and set the default KMS key.
- B. Deploy the AWS Config managed rule encrypted-volumes and review findings weekly.
- C. Update every launch template to set the Encrypted flag on block device mappings.
- D. Create encrypted AMIs and instruct developers to use only those AMIs.

<details><summary>Answer</summary>

**A.** EBS encryption by default is a Regional account setting. It automatically encrypts all new volumes and snapshot copies, including volumes restored from unencrypted snapshots, with no per-resource action.

- B — AWS Config only detects noncompliance after the fact.
- C — Developers must maintain every template, and volumes created outside the templates are missed.
- D — This relies on developer discipline and does not cover volumes created independently.
</details>

---

### Q35. An online store caches product prices in Amazon ElastiCache by using lazy loading with a 1-hour TTL. After price changes, customers sometimes see old prices for up to an hour. Prices must appear immediately after an update, and reads must stay fast. What should the solutions architect change?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Increase the TTL to 24 hours to reduce cache misses.
- B. Scale the cache cluster to a larger node type.
- C. Add read replicas to the cache cluster.
- D. Implement a write-through strategy that updates the cache entry whenever the price is written to the database.

<details><summary>Answer</summary>

**D.** With write-through, every database write also updates the cache, so cached prices are never stale and reads still come from memory.

- A — A longer TTL makes stale data last longer.
- B — Node size affects capacity, not staleness.
- C — Cache replicas improve read scaling but serve the same stale data.
</details>

---

### Q36. A compliance rule requires that 99.99% of new objects in an Amazon S3 bucket be copied to a bucket in another Region within 15 minutes. The company also needs metrics and notifications when objects miss this threshold. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. Configure S3 Cross-Region Replication without additional options.
- B. Configure S3 Cross-Region Replication with S3 Replication Time Control (S3 RTC) enabled.
- C. Run S3 Batch Replication jobs every 10 minutes.
- D. Schedule an AWS DataSync task every 15 minutes between the buckets.

<details><summary>Answer</summary>

**B.** S3 RTC is backed by an SLA to replicate 99.99% of objects within 15 minutes. It also turns on replication metrics and S3 event notifications for objects that miss the threshold.

- A — Standard replication is usually fast but has no time SLA.
- C — Batch Replication is for existing objects and gives no guaranteed timeline.
- D — Scheduled DataSync tasks provide no SLA and add operational overhead.
</details>

---

### Q37. A company runs 300 Amazon EBS gp2 volumes of 2 TiB each, but each volume stores only about 400 GiB of data. The volumes were oversized only to get 6,000 baseline IOPS. Which change will MOST reduce storage costs for future deployments while keeping the same performance?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. Use io2 volumes of 500 GiB with 6,000 provisioned IOPS.
- B. Use st1 volumes of 500 GiB.
- C. Use gp3 volumes of 500 GiB with 6,000 provisioned IOPS.
- D. Use sc1 volumes of 2 TiB.

<details><summary>Answer</summary>

**C.** gp3 decouples IOPS and throughput from size. A right-sized volume with 6,000 provisioned IOPS (3,000 included) costs far less than a 2 TiB gp2 volume, and gp3 also has a lower per-GiB price.

- A — io2 IOPS are much more expensive and are not needed at this level.
- B — st1 is HDD storage built for sequential throughput, not random IOPS.
- D — sc1 is cold HDD storage with very low IOPS.
</details>

---

### Q38. A company wants applications on Amazon EC2 to authenticate to an Amazon RDS for MySQL database without storing any database password. Access must be controlled centrally with IAM policies and must use short-lived credentials. Which solution meets these requirements?
<!-- domain: secure -->
<!-- topic: 04-databases -->

- A. Enable IAM database authentication on the DB instance and have the application generate an authentication token by using its instance profile role.
- B. Store the password in AWS Secrets Manager and rotate it every day.
- C. Require SSL/TLS connections by setting the require_secure_transport parameter.
- D. Store the password in an encrypted Amazon S3 object that only the instance role can read.

<details><summary>Answer</summary>

**A.** IAM database authentication issues tokens that are valid for 15 minutes. They are generated with the caller's IAM credentials and governed by rds-db:connect permissions, so no password is stored.

- B — This still uses a stored password, even if it rotates.
- C — TLS encrypts the connection but does not replace password authentication.
- D — A password is still stored and used.
</details>

---

### Q39. A multiplayer game uses a custom UDP protocol, and its game servers run behind Network Load Balancers in three AWS Regions. Players worldwide need the lowest possible latency, the company wants to allowlist a small fixed set of IP addresses in partner firewalls, and failover between Regions must happen within seconds. Which solution should the solutions architect choose?
<!-- domain: performance -->
<!-- topic: 01-vpc-networking -->

- A. Amazon CloudFront with the Network Load Balancers as custom origins
- B. AWS Global Accelerator with the Network Load Balancers as endpoints in each Region
- C. Amazon Route 53 latency-based routing to the three Network Load Balancers
- D. A single Network Load Balancer in the most central Region with Elastic IP addresses

<details><summary>Answer</summary>

**B.** Global Accelerator provides two static anycast IP addresses and carries UDP and TCP traffic over the AWS backbone to the nearest healthy endpoint. Health-based failover takes seconds and does not depend on DNS caching.

- A — CloudFront does not proxy custom UDP protocols.
- C — DNS-based routing has no static IP addresses, and failover depends on client DNS caching.
- D — A single Region adds latency for distant players and provides no Regional failover.
</details>

---

### Q40. An application stores user sessions in a single-node Amazon ElastiCache for Redis OSS cluster. When the node failed last week, all users were logged out and the application was degraded for 20 minutes. The company wants automatic recovery within about a minute with minimal session loss. What should the solutions architect do?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Switch to ElastiCache for Memcached with multiple nodes.
- B. Enable daily automatic backups of the cluster.
- C. Move to a larger node type with more memory.
- D. Add replicas in other Availability Zones and enable Multi-AZ with automatic failover.

<details><summary>Answer</summary>

**D.** With Multi-AZ, ElastiCache automatically promotes a replica in another AZ when the primary fails, usually within a minute, and the replica already holds a copy of the data.

- A — Memcached has no replication, so data on a failed node is lost.
- B — Restoring a daily backup is slow and loses up to a day of sessions.
- C — A larger single node is still a single point of failure.
</details>

---

### Q41. A mobile photo app lets customers sign in with Google or Apple accounts. Each customer must upload photos directly to Amazon S3, but only under a prefix that matches their own identity, using temporary AWS credentials. Which solution meets these requirements?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Create an IAM user for each customer and distribute access keys through the app.
- B. Embed one set of IAM access keys in the app with a policy that allows s3:PutObject on the bucket.
- C. Use an Amazon Cognito user pool federated with the social identity providers and a Cognito identity pool whose IAM role policy limits access to the prefix `${cognito-identity.amazonaws.com:sub}/*`.
- D. Use AWS IAM Identity Center with the social providers as identity sources and assign permission sets to customers.

<details><summary>Answer</summary>

**C.** Cognito user pools handle social sign-in. Identity pools exchange tokens for temporary IAM credentials, and the identity ID policy variable confines each user to their own prefix.

- A — IAM users do not scale to millions of customers and rely on long-term keys.
- B — Embedded keys can be extracted and give every user access to all objects.
- D — IAM Identity Center is for workforce access to AWS accounts and applications, not consumer app users.
</details>

---

### Q42. An Amazon DynamoDB table in on-demand mode serves a steady, predictable workload around the clock that varies by less than 10% and will continue for several years. Throughput accounts for nearly all of the table's cost, and storage is only 20 GB. Which change reduces cost the MOST?
<!-- domain: cost -->
<!-- topic: 04-databases -->

- A. Switch to provisioned capacity mode with auto scaling and purchase DynamoDB reserved capacity for the baseline.
- B. Change the table class to DynamoDB Standard-Infrequent Access.
- C. Add a DynamoDB Accelerator (DAX) cluster.
- D. Enable Time to Live (TTL) on the table.

<details><summary>Answer</summary>

**A.** For steady, well-utilized traffic, provisioned capacity costs less than on-demand, and reserved capacity adds a further discount on the committed baseline.

- B — Standard-IA lowers storage cost but raises throughput prices, which is the wrong trade-off for a throughput-heavy table.
- C — DAX adds cluster cost and helps only repeated reads.
- D — TTL removes expired items, which reduces storage cost, and storage is already small here.
</details>

---

### Q43. An IoT platform writes sensor events to an Amazon DynamoDB table whose partition key is the event date (for example, 2026-11-30). Writes are throttled during the day even though consumed capacity is far below the table's total provisioned capacity. What should the solutions architect do to fix this?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Double the table's provisioned write capacity.
- B. Redesign the key to use a high-cardinality partition key, such as the device ID, or add a calculated random suffix (write sharding) to the date key.
- C. Add a local secondary index on the device ID attribute.
- D. Add a DynamoDB Accelerator (DAX) cluster in front of the table.

<details><summary>Answer</summary>

**B.** Every write for the day goes to one partition key, creating a hot partition that hits per-partition limits. A high-cardinality or sharded key spreads writes across partitions.

- A — More table capacity does not raise the throughput limit of a single partition.
- C — An LSI adds write cost and keeps the same hot partition key.
- D — DAX caches reads; writes still go to the hot partition.
</details>

---

### Q44. A company runs a web application on an Application Load Balancer, an EC2 Auto Scaling group, and Amazon RDS for MySQL in us-east-1. It is building a warm standby in us-west-2 with a scaled-down Auto Scaling group already running behind its own ALB. The DR requirements are an RPO under 5 minutes and an RTO under 30 minutes. Which combination of steps completes the design? (Choose two.)
<!-- domain: resilient -->
<!-- topic: 01-vpc-networking -->

- A. Configure an RDS Multi-AZ DB cluster that spans us-east-1 and us-west-2.
- B. Use AWS Backup to copy RDS snapshots to us-west-2 every 24 hours.
- C. Create a cross-Region read replica of the database in us-west-2 that can be promoted during a disaster.
- D. Create Route 53 simple routing records that return both ALBs.
- E. Create Route 53 failover routing records with a health check on the primary ALB, with the us-west-2 ALB as the secondary.

<details><summary>Answer</summary>

**C and E.** A cross-Region read replica replicates continuously with lag usually in seconds and can be promoted quickly. Route 53 failover records with health checks redirect users to the standby Region automatically.

- A — Multi-AZ deployments stay within a single Region.
- B — A 24-hour copy schedule gives an RPO of up to 24 hours.
- D — Simple routing has no health checks and would send users to an unhealthy Region.
</details>

---

### Q45. A company uses AWS Organizations with 80 member accounts. Because of data residency rules, no principal in any member account (including administrators) may create resources outside eu-west-1 and eu-central-1. Global services such as IAM must keep working. Which solution meets these requirements?
<!-- domain: secure -->
<!-- topic: 08-management-governance -->

- A. Attach an IAM policy to every user and role in each account that denies actions in other Regions.
- B. Deploy an AWS Config rule in each account that reports resources created in other Regions.
- C. Create AWS Budgets alerts for spending in other Regions.
- D. Attach a service control policy (SCP) to the organization root or OUs that denies actions when aws:RequestedRegion is not eu-west-1 or eu-central-1, with exemptions for global services.

<details><summary>Answer</summary>

**D.** SCPs set the maximum permissions for every principal in member accounts, including administrators and the member account root user. A Deny on aws:RequestedRegion, with NotAction exemptions for global services, enforces the residency rule centrally.

- A — Per-principal policies are hard to maintain, and administrators can remove them.
- B — Config only detects violations; it does not prevent them.
- C — Budgets alert on spending and do not block resource creation.
</details>

---

### Q46. A media website produces about 200,000 clickstream events per second. Three separate teams must each process the same events independently, events for a session must be processed in order, and teams must be able to reprocess the past 7 days of data after fixing a bug. Which service should be used to ingest the events?
<!-- domain: performance -->
<!-- topic: 06-data-ml -->

- A. Amazon SQS standard queue
- B. Amazon SQS FIFO queue with a message group per session
- C. Amazon Kinesis Data Streams with extended retention and enhanced fan-out consumers
- D. Amazon SNS standard topic with three subscriptions

<details><summary>Answer</summary>

**C.** Kinesis Data Streams keeps per-shard ordering by partition key, supports multiple independent consumers with dedicated throughput through enhanced fan-out, and can retain data for replay for up to 365 days.

- A — Messages are deleted after consumption, so multiple teams cannot reprocess history, and ordering is not guaranteed.
- B — FIFO queues allow one consumer group and no replay.
- D — SNS does not retain messages for replay.
</details>

---

### Q47. During promotional events, an order service writes directly to an Amazon RDS for MySQL database. Write spikes cause timeouts, and some orders are lost. The business needs every order to be recorded, even if processing is delayed by a few minutes. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 05-application-integration -->

- A. Send orders to an Amazon SQS queue and have a fleet of worker instances or Lambda functions write them to the database at a sustainable rate.
- B. Upgrade the database to a larger instance class.
- C. Enable Multi-AZ on the DB instance.
- D. Add a read replica and send some writes to it.

<details><summary>Answer</summary>

**A.** An SQS queue durably buffers orders and decouples the frontend from the database. Consumers drain the queue at a pace the database can handle, so no orders are lost during spikes.

- B — A larger instance may still be overwhelmed by unpredictable spikes and does not guarantee durability.
- C — Multi-AZ improves availability, not write capacity.
- D — Read replicas are read-only.
</details>

---

### Q48. A public web application behind an Application Load Balancer is receiving SQL injection attempts and HTTP request floods from a small number of IP addresses. The company wants a managed solution that blocks both at the application layer. What should the solutions architect implement?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Rely on AWS Shield Standard, which is enabled automatically.
- B. Associate an AWS WAF web ACL with the ALB that uses the AWS managed SQL database rule group and a rate-based rule.
- C. Update the ALB security group to deny the attacking IP addresses.
- D. Enable Amazon GuardDuty in the account.

<details><summary>Answer</summary>

**B.** AWS WAF inspects HTTP requests. Managed rule groups block SQL injection patterns, and rate-based rules automatically block IP addresses that exceed a request threshold.

- A — Shield Standard protects against common layer 3/4 DDoS attacks, not SQL injection.
- C — Security groups support only allow rules and cannot inspect HTTP content.
- D — GuardDuty detects threats but does not block requests.
</details>

---

### Q49. A company stores 800 TB of application logs in Amazon S3 Standard. Logs are queried often for the first 30 days and then almost never, but they must be kept for 7 years and then deleted. When old logs are needed for an audit, waiting up to 48 hours is acceptable. Which combination of lifecycle actions is the MOST cost-effective? (Choose two.)
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. Transition objects to S3 Glacier Instant Retrieval 30 days after creation.
- B. Transition objects to S3 Glacier Deep Archive 30 days after creation.
- C. Transition objects to S3 One Zone-IA 30 days after creation.
- D. Transition objects to S3 Intelligent-Tiering with only the Frequent and Infrequent Access tiers.
- E. Expire objects 7 years (2,555 days) after creation.

<details><summary>Answer</summary>

**B and E.** Glacier Deep Archive is the lowest-cost storage class, and its standard (12-hour) and bulk (48-hour) retrievals fit the audit window. An expiration rule deletes logs automatically after 7 years.

- A — Instant Retrieval costs more and provides millisecond access that is not needed.
- C — One Zone-IA costs much more than Deep Archive and gives up multi-AZ resilience.
- D — The Infrequent Access tier still costs far more than Deep Archive.
</details>

---

### Q50. A research team runs a tightly coupled MPI simulation on 64 Amazon EC2 instances. Performance depends on the lowest possible node-to-node latency and the highest packets-per-second throughput. Running in a single Availability Zone is acceptable. Which configuration should the solutions architect use?
<!-- domain: performance -->
<!-- topic: 02-compute -->

- A. A spread placement group across three Availability Zones
- B. A partition placement group with eight partitions
- C. An Auto Scaling group spread evenly across all Availability Zones
- D. A cluster placement group with instance types that support Elastic Fabric Adapter (EFA)

<details><summary>Answer</summary>

**D.** A cluster placement group places instances close together on a low-latency, high-bandwidth network. EFA provides OS-bypass networking designed for MPI workloads.

- A — Spread placement groups separate instances onto distinct hardware for fault isolation, increasing latency, and they allow at most 7 instances per AZ.
- B — Partition placement groups are for large distributed systems such as HDFS or Cassandra, not tightly coupled MPI.
- C — Spreading across AZs adds latency between nodes.
</details>

---

### Q51. A company with 40 AWS accounts must back up Amazon EC2 instances, Amazon EBS volumes, Amazon RDS databases, Amazon DynamoDB tables, and Amazon EFS file systems daily. Backups must be kept for 35 days and copied to a second Region. Which solution meets these requirements with the LEAST operational overhead?
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. Create Amazon Data Lifecycle Manager policies in each account.
- B. Write AWS Lambda functions in each account that call each service's snapshot API and copy the snapshots.
- C. Use AWS Backup with backup policies managed through AWS Organizations, including a copy rule to a vault in the second Region.
- D. Rely on each service's native automated backup settings, configured individually in each account.

<details><summary>Answer</summary>

**C.** AWS Backup centralizes scheduling, retention, and cross-Region copies for all of these services. Organizations backup policies apply the plan across every account from one place.

- A — Data Lifecycle Manager covers only EBS snapshots and EBS-backed AMIs.
- B — Custom scripts are error-prone and add operational overhead.
- D — Per-service, per-account configuration is inconsistent and does not centralize cross-Region copies.
</details>

---

### Q52. A company has thousands of Amazon S3 buckets across its AWS Organizations accounts. The security team must automatically discover objects that contain personally identifiable information (PII), such as passport numbers and credit card data, and receive findings centrally. Which service should be used?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Amazon Macie with a delegated administrator account and automated sensitive data discovery
- B. Amazon GuardDuty S3 Protection
- C. Amazon Inspector
- D. Amazon Detective

<details><summary>Answer</summary>

**A.** Macie uses managed data identifiers and machine learning to find PII in S3. A delegated administrator aggregates findings across the organization.

- B — GuardDuty detects suspicious access activity, not sensitive content.
- C — Inspector scans workloads for software vulnerabilities.
- D — Detective helps investigate security findings; it does not classify data.
</details>

---

### Q53. An Amazon RDS for MySQL database supports a read-heavy web application. CPU is consistently high because many identical product queries run repeatedly, and long-running reporting queries add more load. Which combination of actions will MOST improve database performance? (Choose two.)
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Create read replicas and direct the reporting queries and other read-only traffic to them.
- B. Convert to a Multi-AZ DB instance deployment and send read queries to the standby.
- C. Change the storage type to magnetic.
- D. Add Amazon ElastiCache in front of the database to cache results of frequent product queries.
- E. Enable storage autoscaling on the DB instance.

<details><summary>Answer</summary>

**A and D.** Read replicas take reporting and read traffic off the primary. ElastiCache serves repeated identical queries from memory, which cuts database CPU.

- B — The standby in a Multi-AZ DB instance deployment cannot serve reads.
- C — Magnetic storage is slower previous-generation storage.
- E — Storage autoscaling adds capacity, not compute or IOPS for CPU-bound queries.
</details>

---

### Q54. A hospital must retain medical images for 10 years. Each image is accessed only once or twice a year, but when a physician requests one it must be returned within milliseconds. Which S3 storage class is the MOST cost-effective?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. S3 Standard-IA
- B. S3 Glacier Instant Retrieval
- C. S3 Glacier Flexible Retrieval
- D. S3 Glacier Deep Archive

<details><summary>Answer</summary>

**B.** Glacier Instant Retrieval is designed for long-lived data accessed about once a quarter or less. It has lower storage cost than Standard-IA and still returns objects in milliseconds.

- A — Standard-IA retrieves in milliseconds but has a higher storage price, which costs more for data accessed this rarely.
- C — Flexible Retrieval needs minutes to hours to restore objects.
- D — Deep Archive needs 12 hours or more to restore objects.
</details>

---

### Q55. A company needs to share a manual snapshot of an encrypted Amazon RDS for PostgreSQL database with a partner's AWS account. The snapshot is encrypted with the AWS managed key `aws/rds`, and sharing fails. What should the solutions architect do?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Make the snapshot public so that the partner account can copy it.
- B. Add the partner account ID to the key policy of the `aws/rds` key.
- C. Export the snapshot to Amazon S3 as unencrypted Parquet files and share the bucket.
- D. Copy the snapshot and re-encrypt it with a customer managed KMS key, allow the partner account to use that key in its key policy, and share the copied snapshot.

<details><summary>Answer</summary>

**D.** Snapshots encrypted with an AWS managed key cannot be shared, because that key's policy cannot be changed. Re-encrypting with a customer managed key whose policy allows the partner account makes sharing possible.

- A — Encrypted snapshots cannot be made public, and doing so would violate security requirements.
- B — The key policies of AWS managed keys cannot be edited.
- C — Removing encryption violates data protection requirements, and Parquet exports are not a database snapshot.
</details>

---

### Q56. An Amazon Aurora PostgreSQL cluster has one writer (db.r7g.4xlarge) and three Aurora Replicas: one db.r7g.4xlarge and two db.r7g.large replicas used for reporting. During a recent failover, Aurora promoted a db.r7g.large replica, and production performance collapsed. How can the solutions architect prevent this?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Put Amazon RDS Proxy in front of the cluster.
- B. Convert the cluster to an Aurora Global Database.
- C. Assign promotion tier 0 to the db.r7g.4xlarge replica and higher tier numbers to the reporting replicas.
- D. Delete the reporting replicas and rely on the writer for reporting.

<details><summary>Answer</summary>

**C.** During failover, Aurora promotes the replica with the highest priority (lowest tier number). Giving the same-sized replica tier 0 ensures that it becomes the new writer.

- A — RDS Proxy speeds up client reconnection but does not choose the failover target.
- B — Global Database is for cross-Region DR and does not change in-Region promotion order.
- D — Moving reporting to the writer would hurt production performance.
</details>

---

### Q57. A content management system uses Amazon EFS in Bursting throughput mode. Traffic is spiky and unpredictable, and during peaks the file system runs out of burst credits and slows down. Between peaks, throughput is low. The company does not want to pay for peak throughput all the time. What should the solutions architect do?
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. Switch the file system to Elastic throughput mode.
- B. Switch to Provisioned throughput mode set to the peak requirement.
- C. Change the performance mode to Max I/O.
- D. Write large dummy files to increase the baseline throughput earned by stored data.

<details><summary>Answer</summary>

**A.** Elastic throughput scales automatically with the workload, and the company pays only for the throughput it uses. That suits spiky, unpredictable access.

- B — Provisioned throughput charges for the peak level continuously.
- C — The performance mode cannot be changed after creation and is not designed to raise throughput for this workload.
- D — Padding storage wastes money and is an anti-pattern.
</details>

---

### Q58. A fintech company stores transaction data in Amazon DynamoDB. Auditors require that the company control the encryption key (including its key policy, rotation, and the ability to disable it) and keep a record of every use of the key by DynamoDB. Which combination of actions meets these requirements? (Choose two.)
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Keep the default encryption with an AWS owned key.
- B. Enable DynamoDB Streams on the table.
- C. Configure the table to use a customer managed AWS KMS key for encryption at rest.
- D. Use AWS CloudTrail to record the AWS KMS API calls made with the key on behalf of DynamoDB.
- E. Deploy a DynamoDB Accelerator (DAX) cluster with encryption at rest enabled.

<details><summary>Answer</summary>

**C and D.** A customer managed key gives the company full control of the key policy, rotation, and disabling. CloudTrail logs every KMS request made with the key, such as GenerateDataKey and Decrypt, for auditing.

- A — AWS owned keys are not visible in the account and provide no control or usage logs.
- B — Streams record item changes, not key usage.
- E — DAX encryption protects cached data and does not meet the key control or audit requirement.
</details>

---

### Q59. A company is migrating Windows-based departmental file shares to AWS. Users access the shares over SMB with Active Directory authentication and NTFS permissions. The file system must stay available if an Availability Zone fails. Which solution meets these requirements with the LEAST operational overhead?
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. Amazon FSx for Windows File Server Single-AZ deployment with daily backups
- B. Amazon FSx for Windows File Server Multi-AZ deployment joined to the Active Directory domain
- C. Amazon EFS with mount targets in multiple Availability Zones
- D. Amazon FSx for Lustre with a persistent deployment type

<details><summary>Answer</summary>

**B.** FSx for Windows File Server provides fully managed SMB shares with AD integration and NTFS ACLs. A Multi-AZ deployment keeps a standby file server in another AZ with automatic failover.

- A — A Single-AZ deployment becomes unavailable if its AZ fails, and restoring a backup takes time.
- C — EFS is an NFS file system for Linux and does not support SMB or NTFS ACLs.
- D — FSx for Lustre is a Linux HPC file system, not an SMB file share.
</details>

---

### Q60. A mobile game needs a global leaderboard for 20 million players. Scores update thousands of times per second, and the app must return the top 100 players and any player's current rank with sub-millisecond latency. Which solution meets these requirements?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Store scores in Amazon DynamoDB and run a Scan sorted by score for each request.
- B. Store scores in Amazon RDS for MySQL with an index on the score column.
- C. Store scores in Amazon ElastiCache for Memcached.
- D. Store scores in Amazon ElastiCache for Valkey or Redis OSS by using sorted sets.

<details><summary>Answer</summary>

**D.** Sorted sets keep members ordered by score in memory. ZADD, ZREVRANGE, and ZREVRANK return top-N lists and individual ranks in sub-millisecond time, even at high update rates.

- A — A Scan of millions of items per request is slow and expensive, and Scan results are not sorted.
- B — A relational database can rank with indexes but cannot deliver sub-millisecond rank lookups at this write rate.
- C — Memcached has only simple key-value types and no sorted data structures.
</details>

---

### Q61. A company stores 50 TB on an Amazon EFS file system with Regional storage. Analysis shows that about 80% of the files are not accessed after 30 days, but they must stay available at the same paths for occasional access. Which solution reduces storage cost the MOST with the LEAST effort?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. Use AWS DataSync to move files older than 30 days to Amazon S3 Glacier Deep Archive and delete them from EFS.
- B. Re-create the file system with EFS One Zone storage.
- C. Enable EFS lifecycle management to move files to Infrequent Access after 30 days (and to Archive for longer-idle files), and transition files back to Standard on access.
- D. Lower the provisioned throughput setting on the file system.

<details><summary>Answer</summary>

**C.** Lifecycle management transparently moves cold files to the lower-cost EFS Infrequent Access and Archive storage classes while keeping them at the same paths. Files can move back to Standard when they are accessed.

- A — Moving the files changes their paths and adds hours of retrieval time for occasional access.
- B — One Zone gives up multi-AZ resilience and requires a migration, and it still keeps cold data in a frequent-access class.
- D — Throughput settings do not affect storage cost.
</details>

---

### Q62. A company manages hundreds of Amazon EC2 instances in private subnets through SSH bastion hosts. The security team wants to remove the bastion hosts, close all inbound ports, stop distributing SSH keys, and log every interactive session to Amazon S3. Which solution meets these requirements?
<!-- domain: secure -->
<!-- topic: 08-management-governance -->

- A. Move the bastion hosts to private subnets behind a Network Load Balancer.
- B. Use AWS Systems Manager Session Manager with the SSM Agent, an instance profile, VPC interface endpoints for Systems Manager, and session logging to S3.
- C. Restrict the bastion security group to the corporate IP range and rotate SSH keys monthly.
- D. Deploy AWS Client VPN and store SSH private keys in AWS Secrets Manager.

<details><summary>Answer</summary>

**B.** Session Manager opens shell sessions through an outbound agent connection, so no inbound ports, bastions, or SSH keys are needed. Access is controlled with IAM, and session activity can be logged to S3 or CloudWatch Logs.

- A — Bastion hosts and SSH keys still exist.
- C — Bastions, open SSH ports, and key distribution remain.
- D — SSH keys and inbound SSH access remain, and there is no built-in session logging.
</details>

---

### Q63. A company wants to replace a relational database with a Redis-compatible primary database for a high-traffic shopping cart service. It needs microsecond reads, single-digit-millisecond writes, and no data loss if a node or an Availability Zone fails. Which service meets these requirements?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Amazon MemoryDB
- B. Amazon ElastiCache for Redis OSS with a single node and daily snapshots
- C. Amazon DynamoDB with DynamoDB Accelerator (DAX)
- D. Self-managed Redis on Amazon EC2 with asynchronous replicas in another AZ

<details><summary>Answer</summary>

**A.** MemoryDB is a durable, Redis- and Valkey-compatible in-memory database. Writes are committed to a Multi-AZ transaction log before they are acknowledged, so a node or AZ failure does not lose data.

- B — A single node with daily snapshots can lose up to a day of data and has no failover.
- C — DynamoDB with DAX is not Redis-compatible, so the application's Redis data structures and commands would have to be rewritten.
- D — Asynchronous replication can lose acknowledged writes, and self-management adds overhead.
</details>

---

### Q64. An internal HR application runs on Amazon EC2 and Amazon RDS in one Region. The business accepts an RTO of 24 hours and an RPO of 24 hours for a Regional outage and wants the lowest possible DR cost. Which approach should the solutions architect recommend?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. A pilot light with a continuously replicating cross-Region read replica
- B. A warm standby with a scaled-down copy of the environment in a second Region
- C. A multi-site active/active deployment across two Regions
- D. Backup and restore: daily AWS Backup jobs with cross-Region copies, and AWS CloudFormation templates to rebuild the environment when needed

<details><summary>Answer</summary>

**D.** With 24-hour RTO and RPO targets, daily backups copied to another Region meet the RPO. Rebuilding from infrastructure as code during a disaster meets the RTO, and no DR compute runs in the meantime.

- A — A pilot light pays for a replica that runs constantly, which these targets do not require.
- B — A warm standby keeps compute running and costs more.
- C — Active/active is the most expensive strategy.
</details>

---

### Q65. A web application lets authenticated users upload a profile document directly from their browser to a private Amazon S3 bucket. Users do not have AWS credentials. Each upload must be limited to a single specific object key and allowed for only 15 minutes. Which solution meets these requirements?
<!-- domain: secure -->
<!-- topic: 03-storage -->

- A. Add a bucket policy that allows public s3:PutObject and deletes unexpected objects with a lifecycle rule.
- B. Give the browser the access keys of an IAM user that has s3:PutObject permission.
- C. Have the backend generate an S3 presigned URL for a PUT on the specific object key that expires after 15 minutes, and return it to the browser.
- D. Enable S3 Transfer Acceleration and allow anonymous uploads through the accelerate endpoint.

<details><summary>Answer</summary>

**C.** A presigned URL carries the backend's permissions for exactly one operation on one key, with a set expiry. The bucket stays private and the browser never receives AWS credentials.

- A — Public write access would let anyone upload anything to the bucket.
- B — Exposing long-term access keys in a browser is a serious security risk.
- D — Transfer Acceleration does not provide authorization, and anonymous uploads are insecure.
</details>

---
