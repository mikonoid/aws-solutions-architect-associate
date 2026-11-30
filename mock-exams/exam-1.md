# Mock Exam 1 — SAA-C03 (original practice questions)

> 65 questions · 130 minutes · passing score 720/1000 (~72%).
> Domain mix: Secure 20 · Resilient 17 · High-Performing 16 · Cost-Optimized 12.
> Try it in the [exam simulator](../simulator/) or answer here and expand each answer.

---

### Q1. A reporting application runs on Amazon EC2 instances and uploads generated PDF files to a single Amazon S3 bucket. During a security review, the team discovers that an IAM user's long-term access keys are hardcoded in the application configuration file. The company wants to remove long-term credentials and follow the principle of least privilege. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Create a new IAM user with S3 full access and store its access keys in environment variables on each instance.
- B. Store the existing access keys in AWS Secrets Manager and have the application retrieve them at startup.
- C. Create an IAM role with a policy that allows only the required actions on the bucket, and attach it to the instances through an instance profile.
- D. Add a bucket policy that allows `s3:PutObject` from the public IP addresses of the EC2 instances.

<details><summary>Answer</summary>

**C.** An IAM role attached through an instance profile gives the instances temporary, automatically rotated credentials, and a policy scoped to the bucket and required actions satisfies least privilege.

- A — Still uses long-term access keys and grants far more than needed.
- B — Secrets Manager protects the keys at rest, but they are still long-term user credentials.
- D — Public IPs change and are not an identity; this does not remove credentials or provide least privilege.
</details>

---

### Q2. A company runs its order database on a single-AZ Amazon RDS for MySQL DB instance. A recent Availability Zone outage caused two hours of downtime. The company needs automatic failover to another Availability Zone with no application code changes and no data loss for committed transactions. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Modify the DB instance to a Multi-AZ deployment.
- B. Create a read replica in another Availability Zone and promote it manually when the primary fails.
- C. Take hourly automated snapshots and restore the latest snapshot in another Availability Zone after a failure.
- D. Migrate the data to Amazon DynamoDB global tables.

<details><summary>Answer</summary>

**A.** A Multi-AZ deployment keeps a synchronously replicated standby in another AZ and fails over automatically by repointing the same DNS endpoint, so the application does not change.

- B — Read replicas use asynchronous replication and require manual promotion and an endpoint change.
- C — Snapshot restores lose up to an hour of data and take significant time.
- D — A database engine migration is a major application change.
</details>

---

### Q3. A media company stores product images in an Amazon S3 bucket in us-east-1. Customers in Asia and Europe report slow page loads when the images are downloaded. The company wants to reduce latency for all global users with the LEAST operational overhead while keeping the bucket private. What should a solutions architect recommend?
<!-- domain: performance -->
<!-- topic: 01-vpc-networking -->

- A. Enable S3 Transfer Acceleration on the bucket and update the image URLs to the accelerate endpoint.
- B. Replicate the bucket to buckets in five Regions with S3 Cross-Region Replication and use Route 53 latency-based routing.
- C. Add random prefixes to the object keys to increase the request rate the bucket can handle.
- D. Create an Amazon CloudFront distribution with the bucket as the origin and use origin access control (OAC).

<details><summary>Answer</summary>

**D.** CloudFront caches the images at edge locations close to users, and OAC lets CloudFront read from the private bucket without making it public.

- A — Transfer Acceleration mainly speeds up long-distance uploads and does not cache content at the edge.
- B — Multiple replicated buckets work but add cost and operational overhead and still require public access or extra configuration.
- C — Prefix design affects request-rate scaling, not geographic latency.
</details>

---

### Q4. A genomics company runs a nightly batch job that processes files on 50 Amazon EC2 instances for about 4 hours. The job checkpoints its progress to Amazon S3 and can resume if instances are interrupted. The company wants to minimize compute cost. Which purchasing option is MOST cost-effective?
<!-- domain: cost -->
<!-- topic: 02-compute -->

- A. On-Demand Instances
- B. Spot Instances
- C. 1-year Standard Reserved Instances
- D. Dedicated Hosts

<details><summary>Answer</summary>

**B.** The workload is fault tolerant, interruptible, and short-lived, which is the ideal case for Spot Instances at a large discount compared to On-Demand.

- A — Works, but costs significantly more than Spot for an interruptible workload.
- C — Reserved Instances bill for every hour of the term, but the job runs only about 4 hours per day.
- D — Dedicated Hosts are the most expensive option and are only needed for licensing or compliance requirements.
</details>

---

### Q5. A healthcare company stores patient documents in an Amazon S3 bucket. A new compliance policy requires that the company control the encryption key, that every use of the key is auditable in AWS CloudTrail, and that all requests to the bucket use encryption in transit. Which combination of steps meets these requirements? (Choose two.)
<!-- domain: secure -->
<!-- topic: 03-storage -->

- A. Configure default encryption with server-side encryption with Amazon S3 managed keys (SSE-S3).
- B. Configure default encryption with SSE-KMS using a customer managed key with automatic key rotation enabled.
- C. Enable S3 Versioning and MFA Delete on the bucket.
- D. Add a bucket policy statement that denies all requests where `aws:SecureTransport` is `false`.
- E. Enable S3 Object Lock in governance mode.

<details><summary>Answer</summary>

**B and D.** A customer managed KMS key is controlled by the company and every encrypt/decrypt call is logged in CloudTrail; denying requests without `aws:SecureTransport` enforces HTTPS.

- A — SSE-S3 keys are fully managed by AWS, so the company does not control them and key usage is not logged per request.
- C — Versioning and MFA Delete protect against deletion, not encryption requirements.
- E — Object Lock provides WORM retention, not encryption or transport security.
</details>

---

### Q6. An e-commerce front end running on Amazon EC2 sends orders directly to a backend fleet over HTTP. During flash sales the backend becomes overloaded, requests time out, and some orders are lost. The company wants to ensure that no orders are lost and that the backend can scale independently of the front end. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 05-application-integration -->

- A. Increase the instance size of the backend fleet to handle the peak load.
- B. Place an Application Load Balancer with sticky sessions in front of the backend fleet.
- C. Have the front end write orders to an Amazon SQS queue, and scale the backend Auto Scaling group based on the queue backlog.
- D. Configure the front end to retry failed HTTP requests three times before discarding the order.

<details><summary>Answer</summary>

**C.** An SQS queue durably buffers orders so none are lost during spikes, and scaling consumers on the queue backlog decouples the two tiers.

- A — A bigger fleet may still be overwhelmed by unpredictable spikes and keeps the tiers tightly coupled.
- B — Sticky sessions do not buffer requests or prevent loss when the backend is overloaded.
- D — Retries add load during spikes, and orders are still discarded after the last retry.
</details>

---

### Q7. A gaming company uses an Amazon DynamoDB table to store player profiles. The table receives millions of read requests per second for the same popular items, and the game requires microsecond read latency. The developers want to make as few code changes as possible. Which solution meets these requirements?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Add a DynamoDB Accelerator (DAX) cluster and point the DynamoDB client to the DAX endpoint.
- B. Deploy an Amazon ElastiCache cluster and rewrite the data access layer to use a cache-aside pattern.
- C. Switch the table to provisioned capacity mode and double the read capacity units.
- D. Create a global secondary index on the player ID attribute.

<details><summary>Answer</summary>

**A.** DAX is an in-memory cache for DynamoDB that delivers microsecond reads and is API-compatible with DynamoDB, so only the client configuration changes.

- B — ElastiCache can cache data but requires rewriting the data access logic.
- C — More capacity prevents throttling but does not reduce single-digit millisecond latency to microseconds.
- D — An index changes query patterns; it does not add caching or reduce latency.
</details>

---

### Q8. A company uses AWS Organizations with dozens of member accounts. The security team requires that no one in any member account, including users with administrator permissions, can stop or delete the organization's AWS CloudTrail trails. The solution must be preventive, not detective. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 08-management-governance -->

- A. Attach an IAM policy that denies `cloudtrail:StopLogging` and `cloudtrail:DeleteTrail` to every IAM user in each account.
- B. Attach a service control policy (SCP) to the organization root that denies `cloudtrail:StopLogging` and `cloudtrail:DeleteTrail`.
- C. Create an AWS Config rule that detects when a trail is stopped and sends an alert to the security team.
- D. Set a permissions boundary on every IAM role in each member account that excludes CloudTrail actions.

<details><summary>Answer</summary>

**B.** SCPs set the maximum permissions for every principal in member accounts, including administrators and the member account root user, so the deny cannot be overridden locally.

- A — Administrators in each account could detach or edit these policies, and roles would not be covered.
- C — AWS Config is detective; it alerts after the change instead of preventing it.
- D — Administrators can remove boundaries, and boundaries do not apply to IAM users or the root user unless set on each one.
</details>

---

### Q9. A company stores scanned contracts in Amazon S3. Contracts are accessed frequently for 30 days, then a few times per month for the rest of the first year, where retrieval must return in milliseconds. After one year, contracts are almost never accessed, a retrieval time of up to 12 hours is acceptable, and they must be retained for 7 years in total. Which solution is MOST cost-effective?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. Keep all objects in S3 Standard for 7 years and then delete them with a lifecycle rule.
- B. Use a lifecycle policy to transition objects to S3 Standard-IA after 30 days, to S3 Glacier Deep Archive after 365 days, and to expire them after 7 years.
- C. Use a lifecycle policy to transition objects to S3 Glacier Flexible Retrieval after 30 days and to expire them after 7 years.
- D. Use a lifecycle policy to transition objects to S3 One Zone-IA after 30 days and to expire them after 1 year.

<details><summary>Answer</summary>

**B.** Standard-IA provides millisecond access at lower storage cost for infrequent access in the first year, and Glacier Deep Archive is the cheapest class for data that can tolerate up to 12-hour retrieval.

- A — Meets access needs but pays Standard prices for years of rarely accessed data.
- C — Glacier Flexible Retrieval does not return objects in milliseconds during the first year.
- D — Deleting after 1 year violates the 7-year retention requirement.
</details>

---

### Q10. A company runs its customer portal on a single Amazon EC2 instance in one Availability Zone. The portal is stateless, and the company wants it to remain available if an instance or an entire Availability Zone fails. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 01-vpc-networking -->

- A. Move the application to a larger instance type and take daily Amazon EBS snapshots.
- B. Create an Auto Scaling group with a minimum of two instances in a single Availability Zone.
- C. Launch a second instance in another AWS Region and add both IP addresses to a Route 53 simple routing record.
- D. Create an Auto Scaling group that spans at least two Availability Zones behind an Application Load Balancer.

<details><summary>Answer</summary>

**D.** An Auto Scaling group across multiple AZs replaces failed instances, and the ALB routes traffic only to healthy targets in the remaining AZs.

- A — A single instance is still a single point of failure; snapshots only help recovery.
- B — All instances are in one AZ, so an AZ outage takes down the portal.
- C — Simple routing does not perform health checks, so clients may be sent to a failed instance.
</details>

---

### Q11. A research team runs a tightly coupled computational fluid dynamics simulation on dozens of Amazon EC2 instances. The nodes exchange large amounts of data constantly and need the lowest possible network latency and highest throughput between them. Which deployment option should a solutions architect choose?
<!-- domain: performance -->
<!-- topic: 02-compute -->

- A. A spread placement group across multiple Availability Zones
- B. A partition placement group with one partition per instance
- C. A cluster placement group in a single Availability Zone
- D. An Auto Scaling group that distributes instances evenly across three Availability Zones

<details><summary>Answer</summary>

**C.** A cluster placement group packs instances close together in one AZ for low-latency, high-throughput networking, which suits tightly coupled HPC workloads.

- A — Spread placement maximizes separation for fault isolation, which increases latency.
- B — Partition placement groups isolate failure domains for large distributed systems such as HDFS or Cassandra, not lowest latency.
- D — Spreading across AZs increases inter-node latency.
</details>

---

### Q12. An application stores the master credentials for an Amazon RDS for PostgreSQL database in a configuration file. A new security policy requires that the credentials be encrypted, retrieved at runtime, and rotated automatically every 30 days. Which solution meets these requirements with the LEAST operational overhead?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Store the credentials in AWS Secrets Manager and enable managed automatic rotation every 30 days.
- B. Store the credentials as a SecureString parameter in AWS Systems Manager Parameter Store and update it manually each month.
- C. Store the credentials in an encrypted S3 object and write a scheduled Lambda function to change the password and update the object.
- D. Encrypt the credentials with AWS KMS and store the ciphertext in the application's environment variables.

<details><summary>Answer</summary>

**A.** Secrets Manager encrypts secrets with KMS, provides runtime retrieval through an API, and offers built-in managed rotation for RDS databases.

- B — Parameter Store has no native rotation, so manual updates add operational overhead.
- C — Works, but requires building and maintaining custom rotation code.
- D — Encrypts the value but provides no rotation.
</details>

---

### Q13. A company has 40 development and test Amazon EC2 instances that run 24/7, but developers use them only from 8 AM to 6 PM on weekdays. Amazon CloudWatch shows that the instances average 7% CPU utilization during working hours. The company wants to reduce the cost of this environment. Which combination of actions should a solutions architect recommend? (Choose two.)
<!-- domain: cost -->
<!-- topic: 08-management-governance -->

- A. Use a scheduling solution such as Amazon EventBridge Scheduler or Instance Scheduler on AWS to stop the instances outside working hours.
- B. Purchase 3-year All Upfront Standard Reserved Instances for all development instances.
- C. Change the Amazon EBS volumes from gp3 to io2.
- D. Move the instances to Dedicated Instances.
- E. Rightsize the instances by using AWS Compute Optimizer recommendations.

<details><summary>Answer</summary>

**A and E.** Stopping instances outside working hours eliminates roughly 70% of the running hours, and Compute Optimizer identifies smaller instance types for the consistently underused instances.

- B — Reserved Instances charge for every hour, so they waste money on instances that should run only about 50 hours per week.
- C — io2 is more expensive than gp3 and nothing indicates a need for more IOPS.
- D — Dedicated Instances cost more than default tenancy.
</details>

---

### Q14. A financial services company runs a critical application on Amazon Aurora MySQL in us-east-1. A new business continuity requirement states that, in a Regional outage, the database must be recovered in a second Region with an RPO of less than 5 seconds and an RTO of less than 15 minutes. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Configure automated backups and copy them to the second Region every hour.
- B. Convert the cluster to an Aurora global database with a secondary cluster in the second Region.
- C. Add Aurora Replicas in three Availability Zones in us-east-1.
- D. Use AWS Backup to take daily snapshots and copy them to the second Region.

<details><summary>Answer</summary>

**B.** Aurora Global Database replicates storage to the secondary Region with typical lag of about one second, and the secondary cluster can be promoted within minutes.

- A — Hourly backup copies give an RPO of up to an hour and a long restore time.
- C — Replicas in one Region do not protect against a Regional outage.
- D — Daily snapshots give an RPO of up to 24 hours.
</details>

---

### Q15. A company exposes a latency-sensitive API through Amazon API Gateway backed by an AWS Lambda function. During the first requests after periods of low traffic, users experience delays of several seconds caused by function initialization. The company wants predictable low latency for at least 100 concurrent requests at all times. What should a solutions architect do?
<!-- domain: performance -->
<!-- topic: 02-compute -->

- A. Increase the function timeout to the maximum value.
- B. Configure reserved concurrency of 100 for the function.
- C. Move the function into a VPC with private subnets.
- D. Configure provisioned concurrency of 100 for the function.

<details><summary>Answer</summary>

**D.** Provisioned concurrency keeps the requested number of execution environments initialized and ready, removing cold-start latency for that level of concurrency.

- A — Timeout controls the maximum run time, not initialization delays.
- B — Reserved concurrency guarantees and caps capacity but does not pre-initialize environments.
- C — VPC placement does not reduce initialization time.
</details>

---

### Q16. A company runs Amazon EC2 instances in private subnets that have no route to the internet. Administrators must get interactive shell access to the instances without opening inbound ports, without a bastion host, and without adding internet access. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 01-vpc-networking -->

- A. Launch a bastion host in a public subnet and allow SSH only from the corporate IP range.
- B. Create interface VPC endpoints for Systems Manager (`ssm`, `ssmmessages`, `ec2messages`) and attach an instance profile with the `AmazonSSMManagedInstanceCore` policy, then use Session Manager.
- C. Add a NAT gateway and allow inbound port 22 from the VPC CIDR range in the security groups.
- D. Assign public IP addresses to the instances and use EC2 Instance Connect.

<details><summary>Answer</summary>

**B.** Session Manager provides shell access over outbound HTTPS from the SSM Agent; interface endpoints keep that traffic private, and no inbound ports are needed.

- A — Violates the requirement of no bastion host.
- C — Adds internet egress and opens an inbound port.
- D — Public IPs expose the instances to the internet.
</details>

---

### Q17. A company hosts a public web application behind an Application Load Balancer. The security team has observed SQL injection and cross-site scripting attempts, as well as single IP addresses sending thousands of requests per minute. The company wants a managed solution to block these threats at the load balancer. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Add deny rules for the malicious patterns to the security group attached to the load balancer.
- B. Add network ACL rules that block HTTP requests containing SQL keywords.
- C. Associate an AWS WAF web ACL with the ALB that uses AWS managed rule groups and a rate-based rule.
- D. Rely on AWS Shield Standard, which is enabled automatically for the ALB.

<details><summary>Answer</summary>

**C.** AWS WAF inspects HTTP requests at layer 7, and its managed rule groups block SQL injection and XSS while a rate-based rule throttles abusive IPs.

- A — Security groups support only allow rules and cannot inspect request content.
- B — Network ACLs work at layers 3 and 4 and cannot inspect HTTP payloads.
- D — Shield Standard protects against common network and transport layer DDoS attacks, not application-layer injection.
</details>

---

### Q18. A company stores critical design files in an Amazon S3 bucket in eu-west-1. The company must be able to recover files that users accidentally overwrite or delete, and it must keep a copy of all new objects in eu-central-1 for disaster recovery. Which combination of actions meets these requirements? (Choose two.)
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. Enable S3 Transfer Acceleration on the source bucket.
- B. Enable Requester Pays on the destination bucket.
- C. Enable S3 Versioning on both the source and destination buckets.
- D. Add a lifecycle rule that permanently deletes noncurrent versions after 1 day.
- E. Configure S3 Cross-Region Replication from the source bucket to a bucket in eu-central-1.

<details><summary>Answer</summary>

**C and E.** Versioning preserves previous versions so overwritten or deleted objects can be restored, and it is also a prerequisite for Cross-Region Replication, which copies new objects to the DR Region.

- A — Transfer Acceleration speeds up transfers but provides no protection or replication.
- B — Requester Pays changes who pays for requests, not durability.
- D — Deleting noncurrent versions after one day removes the ability to recover older versions.
</details>

---

### Q19. A company's Amazon RDS for MySQL DB instance supports an OLTP application. Analysts run long reporting queries against the same instance each afternoon, which slows down customer transactions. The company wants to isolate the reporting workload with minimal changes. What should a solutions architect do?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Create a read replica and configure the reporting tool to use the replica's endpoint.
- B. Convert to a Multi-AZ DB instance deployment and point the reporting tool at the standby instance.
- C. Increase the storage size of the DB instance to get more baseline IOPS.
- D. Migrate the database to Amazon Redshift and rewrite the application to use it.

<details><summary>Answer</summary>

**A.** A read replica offloads read-only reporting queries from the primary, and only the reporting tool's connection string changes.

- B — In a Multi-AZ DB instance deployment the standby cannot serve read traffic.
- C — More IOPS does not separate the workloads or remove CPU and lock contention.
- D — Rewriting the OLTP application for a data warehouse is a large change and is not suitable for transactions.
</details>

---

### Q20. Amazon EC2 instances in private subnets download several terabytes per day from Amazon S3 buckets in the same Region through a NAT gateway. The monthly bill shows high NAT gateway data processing charges. The company wants to reduce this cost without exposing the instances to the internet. What should a solutions architect do?
<!-- domain: cost -->
<!-- topic: 01-vpc-networking -->

- A. Replace the NAT gateway with a larger NAT gateway in each Availability Zone.
- B. Move the instances to public subnets and assign them public IP addresses.
- C. Create an interface VPC endpoint for Amazon S3 in every Availability Zone.
- D. Create a gateway VPC endpoint for Amazon S3 and add it to the private subnets' route tables.

<details><summary>Answer</summary>

**D.** A gateway endpoint for S3 has no hourly or data processing charge and routes S3 traffic privately, bypassing the NAT gateway.

- A — NAT gateways have no size options, and adding more increases charges.
- B — Exposes the instances to the internet, violating the requirement.
- C — Interface endpoints work privately but add hourly and per-GB charges, making them more expensive than a gateway endpoint here.
</details>

---

### Q21. An application in AWS account A needs to read items from an Amazon DynamoDB table in AWS account B. The security team prohibits sharing long-term credentials between accounts. Which solution meets these requirements?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Create an IAM role in account B with read permissions on the table and a trust policy that allows the application's role in account A to assume it.
- B. Create an IAM user in account B with read permissions and store its access keys in account A.
- C. Create a VPC peering connection between the VPCs in both accounts.
- D. Use the root user credentials of account B in the application's configuration.

<details><summary>Answer</summary>

**A.** Cross-account role assumption through AWS STS provides temporary credentials, and the trust policy limits which principal in account A can assume the role.

- B — Uses long-term credentials shared across accounts.
- C — Peering provides network connectivity but no IAM authorization to DynamoDB.
- D — Root credentials must never be used by applications.
</details>

---

### Q22. A content management system runs on Amazon EC2 instances in an Auto Scaling group across three Availability Zones. All instances must read and write the same set of files at the same time, the application requires full POSIX semantics including file locking, and the data must survive the loss of an Availability Zone. Which storage solution should a solutions architect use?
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. An Amazon EBS io2 volume with Multi-Attach enabled
- B. Instance store volumes synchronized with a cron job
- C. An Amazon EFS file system with a mount target in each Availability Zone
- D. An Amazon S3 bucket mounted on each instance with Mountpoint for Amazon S3

<details><summary>Answer</summary>

**C.** Amazon EFS is a shared, POSIX-compliant NFS file system that stores data redundantly across multiple AZs and can be mounted concurrently from all of them.

- A — EBS Multi-Attach works only within a single AZ and requires a cluster-aware file system.
- B — Instance store is ephemeral, and cron synchronization is not concurrent shared storage.
- D — Mountpoint for Amazon S3 does not provide full POSIX semantics such as file locking.
</details>

---

### Q23. Users around the world upload video files of 5–20 GB to an Amazon S3 bucket in us-west-2 through a web application. Uploads from distant locations are slow and often fail partway through, forcing users to restart. Which combination of actions will improve upload performance and reliability? (Choose two.)
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. Enable S3 Versioning on the bucket.
- B. Enable S3 Transfer Acceleration and use the accelerate endpoint for uploads.
- C. Serve the upload page through CloudFront with signed cookies.
- D. Use multipart upload so that parts are uploaded in parallel and failed parts can be retried individually.
- E. Change the default storage class of the bucket to S3 Express One Zone.

<details><summary>Answer</summary>

**B and D.** Transfer Acceleration routes uploads over the AWS edge network for faster long-distance transfers, and multipart upload parallelizes the transfer and retries only failed parts.

- A — Versioning keeps object versions but does not speed up uploads.
- C — Signed cookies control access to content; they do not accelerate S3 uploads.
- E — S3 Express One Zone is designed for low-latency access in a single AZ, not long-distance uploads.
</details>

---

### Q24. A company runs a steady workload on Amazon EC2 instances 24/7 and expects it to continue for at least 3 years. Over the next year, the company plans to move parts of the workload to AWS Fargate and AWS Lambda and might change EC2 instance families. The company wants the largest discount that stays applicable through these changes. Which option should a solutions architect recommend?
<!-- domain: cost -->
<!-- topic: 02-compute -->

- A. 3-year Standard Reserved Instances for the current instance type
- B. A 3-year Compute Savings Plan
- C. A 3-year EC2 Instance Savings Plan
- D. Spot Instances for the entire workload

<details><summary>Answer</summary>

**B.** Compute Savings Plans apply automatically across EC2 instance families, sizes, Regions, and operating systems, and also to Fargate and Lambda usage.

- A — Standard RIs are tied to an instance family and do not cover Fargate or Lambda.
- C — EC2 Instance Savings Plans are tied to one instance family in one Region and do not cover Fargate or Lambda.
- D — A steady production workload should not depend on interruptible capacity.
</details>

---

### Q25. A company's security policy requires that every new Amazon EBS volume and snapshot created in its production account be encrypted. The company wants to enforce this with the LEAST operational overhead, without depending on developers to remember to select encryption. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 03-storage -->

- A. Create an AWS Config rule that reports unencrypted volumes and have the operations team fix them each week.
- B. Create an AWS Lambda function that runs on each `CreateVolume` event and encrypts the new volume in place.
- C. Add encryption settings to the company's launch templates and ask developers to use them.
- D. Enable Amazon EBS encryption by default in each Region that the account uses.

<details><summary>Answer</summary>

**D.** EBS encryption by default is a Regional account setting that automatically encrypts all new volumes and snapshot copies without any user action.

- A — Detective only, and requires ongoing manual work.
- B — An existing EBS volume cannot be encrypted in place; it must be copied through a snapshot.
- C — Relies on developers and does not cover volumes created outside the templates.
</details>

---

### Q26. A company hosts its website on Amazon EC2 instances behind an Application Load Balancer in one Region. If the website becomes unhealthy, the company wants Amazon Route 53 to automatically send users to a static maintenance page hosted in Amazon S3. Which Route 53 configuration meets this requirement?
<!-- domain: resilient -->
<!-- topic: 01-vpc-networking -->

- A. Failover routing with a health check on the primary ALB record and a secondary record that points to the S3 static website.
- B. Weighted routing that sends 50% of traffic to the ALB and 50% to the S3 static website.
- C. Latency-based routing between the ALB and the S3 static website.
- D. A simple routing record that contains both the ALB and the S3 website endpoints.

<details><summary>Answer</summary>

**A.** Failover routing sends traffic to the primary record while its health check passes and automatically switches to the secondary record when it fails.

- B — Half of all users would always see the maintenance page.
- C — Latency routing selects the lowest-latency endpoint, not a backup.
- D — Simple routing cannot use health checks or prefer one endpoint.
</details>

---

### Q27. A company is migrating a self-managed relational database to Amazon EC2. The database requires a single block storage volume that sustains 200,000 IOPS with sub-millisecond latency. Which storage option should a solutions architect choose?
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. A General Purpose SSD (gp3) volume with maximum provisioned IOPS
- B. A Throughput Optimized HDD (st1) volume
- C. A Provisioned IOPS SSD io2 Block Express volume attached to a supported Nitro-based instance
- D. An Amazon EFS file system in Max I/O performance mode

<details><summary>Answer</summary>

**C.** io2 Block Express supports up to 256,000 IOPS per volume with sub-millisecond latency, which meets the requirement.

- A — gp3 maximum IOPS per volume is well below 200,000.
- B — HDD volumes are designed for sequential throughput, not high random IOPS.
- D — EFS is network file storage, not a block device, and has higher latency than io2.
</details>

---

### Q28. A company has 15 AWS accounts in AWS Organizations and 2,000 employees whose identities are managed in an external SAML 2.0 identity provider. The company wants employees to sign in once with their corporate credentials and access only the accounts and permissions assigned to their group. Which solution meets these requirements with the LEAST operational overhead?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Create IAM users in every account that match the corporate usernames and synchronize passwords nightly.
- B. Enable IAM Identity Center, connect it to the external identity provider with SAML and SCIM, and assign permission sets to groups for each account.
- C. Create an Amazon Cognito user pool federated with the identity provider and use it to sign in to the AWS Management Console.
- D. Create one shared IAM user per department in each account and store the passwords in a password manager.

<details><summary>Answer</summary>

**B.** IAM Identity Center provides centralized single sign-on across the organization, synchronizes users and groups from the external IdP, and maps groups to permission sets per account.

- A — Managing thousands of IAM users across 15 accounts is high overhead and not single sign-on.
- C — Cognito is for authenticating users of custom applications, not workforce access to AWS accounts.
- D — Shared credentials prevent accountability and violate best practices.
</details>

---

### Q29. A development team uses an Amazon Aurora PostgreSQL database for a test environment that is used for a few hours on some days and is idle for days at a time. Usage is unpredictable. The company wants to minimize database cost without managing capacity manually. Which solution should a solutions architect recommend?
<!-- domain: cost -->
<!-- topic: 04-databases -->

- A. Use Aurora Serverless v2 with a minimum capacity of 0 ACUs so the database can pause when idle.
- B. Use a provisioned Aurora cluster with a large instance class to handle peaks.
- C. Purchase a 1-year Reserved DB Instance for an Amazon RDS Multi-AZ deployment.
- D. Run PostgreSQL on Amazon EC2 Spot Instances.

<details><summary>Answer</summary>

**A.** Aurora Serverless v2 scales capacity automatically with demand and, with a minimum of 0 ACUs, can automatically pause and stop compute charges while idle.

- B — A large provisioned instance is billed continuously, even when idle.
- C — Reserved capacity is billed for every hour, which is wasteful for an idle database.
- D — Self-managing a database on interruptible instances adds overhead and risk.
</details>

---

### Q30. A worker application consumes messages from an Amazon SQS standard queue. A few malformed messages fail processing every time, are returned to the queue repeatedly, and consume worker capacity. The team wants to isolate these messages for later analysis without losing them. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 05-application-integration -->

- A. Increase the visibility timeout of the queue to 12 hours.
- B. Convert the queue to an SQS FIFO queue.
- C. Reduce the message retention period of the queue to 1 minute.
- D. Configure a dead-letter queue with a redrive policy and an appropriate `maxReceiveCount`.

<details><summary>Answer</summary>

**D.** A dead-letter queue receives messages that exceed `maxReceiveCount`, removing poison messages from the main queue while retaining them for analysis and later redrive.

- A — Hides failing messages longer but still retries them indefinitely and delays legitimate retries.
- B — FIFO ordering does not handle failing messages and can block a message group.
- C — Messages would be deleted and lost.
</details>

---

### Q31. A multiplayer gaming company needs a load balancer for UDP game traffic that can handle millions of packets per second with very low latency. The company's partners must allowlist a fixed set of IP addresses, one per Availability Zone. Which solution should a solutions architect choose?
<!-- domain: performance -->
<!-- topic: 01-vpc-networking -->

- A. An Application Load Balancer with cross-zone load balancing enabled
- B. A Network Load Balancer with an Elastic IP address assigned in each Availability Zone
- C. A Classic Load Balancer with a TCP listener
- D. A Gateway Load Balancer with a GENEVE listener

<details><summary>Answer</summary>

**B.** Network Load Balancers operate at layer 4, support UDP with ultra-low latency at very high scale, and allow one static Elastic IP address per AZ.

- A — ALB supports only HTTP/HTTPS and does not provide static IP addresses.
- C — Classic Load Balancer is legacy, does not support UDP, and has no static IPs.
- D — Gateway Load Balancer is for inserting third-party virtual appliances, not serving client traffic.
</details>

---

### Q32. A company serves a static website from an Amazon S3 bucket through an Amazon CloudFront distribution. Security testing shows that users can bypass CloudFront and download objects directly from the S3 bucket URL. The company wants objects to be accessible only through CloudFront. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 01-vpc-networking -->

- A. Generate S3 presigned URLs for every object and embed them in the website.
- B. Add a bucket policy that allows access only from the published IP ranges of CloudFront edge locations.
- C. Configure origin access control (OAC) on the distribution, keep S3 Block Public Access enabled, and add a bucket policy that allows the CloudFront service principal with a condition on the distribution ARN.
- D. Enable S3 Transfer Acceleration and disable the bucket's website endpoint.

<details><summary>Answer</summary>

**C.** OAC signs CloudFront requests to S3, and a bucket policy that trusts only that distribution (via `AWS:SourceArn`) blocks all direct access while the bucket stays private.

- A — Presigned URLs still access S3 directly and expire, which does not suit a website.
- B — IP ranges change and would also allow other CloudFront distributions.
- D — Transfer Acceleration does not restrict access.
</details>

---

### Q33. A company wants to detect threats such as cryptocurrency mining on Amazon EC2 instances and API calls from known malicious IP addresses across all accounts in its organization. The security team also wants a single dashboard that aggregates findings from multiple AWS security services and checks accounts against the CIS AWS Foundations Benchmark. Which combination of services should a solutions architect enable? (Choose two.)
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Amazon GuardDuty with a delegated administrator account
- B. Amazon Macie
- C. AWS Security Hub (CSPM) with the CIS AWS Foundations Benchmark standard enabled
- D. AWS Trusted Advisor
- E. Amazon Inspector

<details><summary>Answer</summary>

**A and C.** GuardDuty performs intelligent threat detection using CloudTrail, VPC Flow Logs, DNS logs, and runtime signals, and Security Hub aggregates findings across services and runs CIS benchmark checks.

- B — Macie discovers sensitive data in S3; it does not detect compromised instances.
- D — Trusted Advisor gives best-practice recommendations, not threat detection or finding aggregation.
- E — Inspector scans for software vulnerabilities and network exposure, not active threats such as malicious API callers.
</details>

---

### Q34. A web application runs on Amazon EC2 instances in an Auto Scaling group behind an Application Load Balancer. Users are logged out whenever a scale-in event terminates an instance, because session data is kept in instance memory. The company wants sessions to survive instance terminations. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Enable sticky sessions on the ALB target group.
- B. Store session data in an external store such as Amazon ElastiCache or Amazon DynamoDB.
- C. Store session data on instance store volumes.
- D. Store session data on the root EBS volume and set `DeleteOnTermination` to `false`.

<details><summary>Answer</summary>

**B.** Moving session state to a shared external store makes the web tier stateless, so any instance can serve any user even after other instances are terminated.

- A — Sticky sessions still lose the session when the bound instance is terminated.
- C — Instance store data is lost when the instance terminates.
- D — Retained volumes are detached and not accessible to the remaining instances.
</details>

---

### Q35. A retail company needs to ingest 50,000 clickstream events per second. Three independent applications must each read the full event stream, events for the same user must be processed in order, and the applications must be able to reprocess the last 24 hours of data after a bug fix. Which service should a solutions architect use?
<!-- domain: performance -->
<!-- topic: 06-data-ml -->

- A. Amazon Kinesis Data Streams with the user ID as the partition key
- B. An Amazon SQS standard queue
- C. An Amazon SNS topic with AWS Lambda subscribers
- D. Amazon S3 with event notifications for each object written

<details><summary>Answer</summary>

**A.** Kinesis Data Streams preserves ordering per partition key, lets multiple consumers read the same stream independently, and retains data so it can be replayed.

- B — An SQS message is processed by one consumer and is deleted after processing, so it cannot be replayed by several applications.
- C — SNS pushes messages once and has no replay capability for standard topics.
- D — Writing each event as an S3 object at this rate is inefficient and does not guarantee per-user ordering.
</details>

---

### Q36. A legacy application runs on a single Amazon EC2 instance with an Elastic IP address and only Amazon EBS storage. The application cannot run on more than one instance. The company wants the instance to recover automatically if the underlying host hardware fails, keeping the same instance ID, private IP address, Elastic IP address, and EBS data, with minimal cost. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 02-compute -->

- A. Create an Auto Scaling group with a minimum, maximum, and desired capacity of 1.
- B. Create an AMI of the instance every hour and launch a new instance from it if the instance fails.
- C. Create an Amazon CloudWatch alarm on the `StatusCheckFailed_System` metric with the EC2 recover action.
- D. Move the instance to a Dedicated Host.

<details><summary>Answer</summary>

**C.** The EC2 recover action migrates the instance to healthy hardware while preserving its instance ID, private IP, Elastic IP, and EBS volumes.

- A — An Auto Scaling group replaces the instance with a new one that has a different instance ID and IP address.
- B — Manual and slow, loses data since the last AMI, and creates a different instance.
- D — Dedicated Hosts cost more and do not by themselves provide automatic recovery.
</details>

---

### Q37. A company must share an encrypted Amazon RDS for PostgreSQL snapshot with a partner's AWS account for an audit. The snapshot is currently encrypted with the AWS managed key `aws/rds`. What should a solutions architect do to share the snapshot securely?
<!-- domain: secure -->
<!-- topic: 04-databases -->

- A. Share the existing snapshot directly with the partner account.
- B. Make the snapshot public so that the partner can copy it.
- C. Export the snapshot to Amazon S3 without encryption and share the bucket with the partner.
- D. Copy the snapshot and encrypt the copy with a customer managed KMS key, allow the partner account in the key policy, and then share the copy.

<details><summary>Answer</summary>

**D.** Snapshots encrypted with an AWS managed key cannot be shared; re-encrypting with a customer managed key whose policy grants the partner account access makes sharing possible.

- A — Snapshots encrypted with the default AWS managed key cannot be shared.
- B — Encrypted snapshots cannot be made public, and public sharing would be insecure.
- C — Removes encryption and exposes sensitive data.
</details>

---

### Q38. An Auto Scaling group runs web servers behind an Application Load Balancer. Occasionally the application process hangs. The ALB marks those targets unhealthy, but the Auto Scaling group keeps them running because the EC2 status checks still pass. The company wants these instances replaced automatically. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 05-application-integration -->

- A. Turn on Elastic Load Balancing health checks for the Auto Scaling group.
- B. Increase the health check grace period of the Auto Scaling group to 1 hour.
- C. Enable detailed monitoring on the instances.
- D. Replace the Application Load Balancer with a Network Load Balancer.

<details><summary>Answer</summary>

**A.** When ELB health checks are enabled, the Auto Scaling group treats instances that fail the load balancer's health checks as unhealthy and replaces them.

- B — A longer grace period only delays health evaluation.
- C — Detailed monitoring gives 1-minute metrics but does not change health checks.
- D — Changing load balancer type does not make the Auto Scaling group use load balancer health.
</details>

---

### Q39. A company runs a real-time voice application that uses UDP on Amazon EC2 instances in two AWS Regions. Users worldwide must connect through two static IP addresses that never change, traffic should enter the AWS global network as close to users as possible, and failover between Regions must happen within seconds without relying on DNS caching. Which solution meets these requirements?
<!-- domain: performance -->
<!-- topic: 01-vpc-networking -->

- A. An Amazon CloudFront distribution with both Regions configured as an origin group
- B. Amazon Route 53 latency-based routing with health checks
- C. S3 Transfer Acceleration in front of the application
- D. AWS Global Accelerator with an endpoint group in each Region

<details><summary>Answer</summary>

**D.** Global Accelerator provides two static anycast IP addresses, supports TCP and UDP, routes traffic over the AWS backbone from the nearest edge location, and fails over between endpoint groups within seconds.

- A — CloudFront serves HTTP/HTTPS content and does not proxy arbitrary UDP traffic.
- B — DNS-based failover depends on client DNS caching and does not provide static IPs.
- C — Transfer Acceleration applies only to S3 transfers.
</details>

---

### Q40. A company is launching a public web application behind an Application Load Balancer at `shop.example.com`, whose DNS is hosted in Amazon Route 53. All traffic must be encrypted in transit, HTTP requests must be redirected to HTTPS, and the company does not want to manage certificate renewals. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Buy a certificate from a third-party authority, import it into AWS Certificate Manager (ACM), and renew it manually each year.
- B. Install self-signed certificates on each EC2 instance and use a Network Load Balancer with TCP pass-through.
- C. Request a public certificate in ACM with DNS validation, add it to an HTTPS listener on the ALB, and configure the HTTP listener to redirect to HTTPS.
- D. Use the default `*.cloudfront.net` certificate on the load balancer.

<details><summary>Answer</summary>

**C.** ACM public certificates with DNS validation are free and renew automatically while the validation record exists, and ALB listener rules can redirect HTTP to HTTPS.

- A — Imported certificates are not renewed automatically by ACM.
- B — Self-signed certificates are not trusted by browsers and must be managed on each instance.
- D — The CloudFront default certificate is for CloudFront domains and cannot be used on an ALB for a custom domain.
</details>

---

### Q41. A company tags all resources with a `project` tag. The finance team wants to receive an email when the forecasted monthly spend for the `project=atlas` resources is expected to exceed $10,000, so that it can act before the month ends. Which solution meets this requirement with the LEAST effort?
<!-- domain: cost -->
<!-- topic: 08-management-governance -->

- A. Review AWS Cost Explorer reports manually every morning.
- B. Activate the `project` cost allocation tag and create an AWS Budgets cost budget filtered on `project=atlas` with a forecasted-spend alert.
- C. Create an Amazon CloudWatch billing alarm on the `EstimatedCharges` metric with a $10,000 threshold.
- D. Enable AWS Trusted Advisor cost optimization checks and email the weekly report.

<details><summary>Answer</summary>

**B.** AWS Budgets supports filters on cost allocation tags and can alert when forecasted spend is projected to exceed a threshold.

- A — Manual reviews add effort and provide no automatic alert.
- C — The billing alarm is based on actual estimated charges for the whole account, not forecasts per tag.
- D — Trusted Advisor recommends savings but does not track spend against a budget.
</details>

---

### Q42. A VPC has private subnets in three Availability Zones. Instances in the private subnets need outbound internet access for software updates, and the design must not lose outbound connectivity in the remaining AZs if one AZ fails. The company wants to use NAT gateways. Which combination of actions should a solutions architect take? (Choose two.)
<!-- domain: resilient -->
<!-- topic: 01-vpc-networking -->

- A. Launch a single NAT instance in one public subnet and route all private subnets to it.
- B. Create a NAT gateway in a public subnet in each of the three Availability Zones.
- C. Attach an egress-only internet gateway and route IPv4 traffic to it.
- D. Place the NAT gateways in the private subnets.
- E. Configure a route table for each AZ's private subnet that sends `0.0.0.0/0` to the NAT gateway in the same AZ.

<details><summary>Answer</summary>

**B and E.** A NAT gateway is deployed in a single AZ, so one per AZ in a public subnet, with each private subnet routing to its local NAT gateway, removes the cross-AZ single point of failure.

- A — A single NAT instance is a single point of failure and requires self-management.
- C — Egress-only internet gateways are for IPv6 traffic only.
- D — A NAT gateway must be in a public subnet with a route to an internet gateway.
</details>

---

### Q43. A machine learning pipeline reads millions of small, unique objects from one prefix in an Amazon S3 bucket. At peak, it issues about 20,000 GET requests per second and receives HTTP 503 Slow Down errors. Each object is read only once, so caching does not help. What should a solutions architect do to improve throughput?
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. Enable S3 Versioning on the bucket.
- B. Enable S3 Transfer Acceleration on the bucket.
- C. Change the storage class of the objects to S3 Glacier Instant Retrieval.
- D. Distribute the objects across multiple key prefixes and read from them in parallel.

<details><summary>Answer</summary>

**D.** S3 supports at least 5,500 GET/HEAD requests per second per partitioned prefix, so spreading objects over several prefixes scales request throughput.

- A — Versioning does not increase request throughput.
- B — Transfer Acceleration improves long-distance transfers, not per-prefix request limits.
- C — Glacier Instant Retrieval has higher request costs and no throughput advantage.
</details>

---

### Q44. A company must continuously record configuration changes to its security groups and automatically flag any security group that allows inbound SSH from `0.0.0.0/0`. The auditors also want a history of how each security group changed over time. Which solution meets these requirements?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Enable AWS Config with the configuration recorder and the `restricted-ssh` managed rule.
- B. Enable VPC Flow Logs on all VPCs and search for traffic on port 22.
- C. Send operating system logs to Amazon CloudWatch Logs and query them with Logs Insights.
- D. Run Amazon Inspector network reachability scans every week.

<details><summary>Answer</summary>

**A.** AWS Config records configuration history for each resource and evaluates compliance continuously; the `restricted-ssh` managed rule flags security groups that allow unrestricted SSH.

- B — Flow Logs show traffic, not security group configuration history.
- C — OS logs do not contain security group configuration.
- D — Inspector reports reachability findings but does not keep configuration history.
</details>

---

### Q45. A company has a 2 PB data lake in Amazon S3. Access patterns are unpredictable: some datasets are not touched for months and then suddenly become heavily used. The company wants to reduce storage cost automatically without retrieval fees or any impact on access latency. Which storage class should a solutions architect recommend?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. S3 Standard-IA
- B. S3 One Zone-IA
- C. S3 Intelligent-Tiering
- D. S3 Glacier Flexible Retrieval

<details><summary>Answer</summary>

**C.** S3 Intelligent-Tiering automatically moves objects between access tiers based on usage, has no retrieval fees, and keeps millisecond access in its default tiers.

- A — Standard-IA charges retrieval fees, which become expensive when datasets suddenly become hot.
- B — Also charges retrieval fees and stores data in only one AZ.
- D — Requires restore operations that take minutes to hours, affecting access latency.
</details>

---

### Q46. A company has 30 AWS accounts with Amazon EBS volumes, Amazon RDS databases, and Amazon EFS file systems. Auditors require centrally defined backup schedules, retention of 35 days, copies in a second Region, and protection of backups from deletion. Which solution meets these requirements with the LEAST operational overhead?
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. Write Lambda functions in each account that create snapshots and copy them to the second Region.
- B. Use Amazon Data Lifecycle Manager in each account.
- C. Rely on the automated backup feature of each service with its default retention.
- D. Use AWS Backup with organization-wide backup policies, cross-Region copy rules, and AWS Backup Vault Lock.

<details><summary>Answer</summary>

**D.** AWS Backup centrally manages backups for EBS, RDS, and EFS across accounts through AWS Organizations, supports cross-Region copies, and Vault Lock prevents backups from being deleted.

- A — Custom code in 30 accounts adds significant overhead.
- B — Data Lifecycle Manager covers EBS snapshots and AMIs only and is configured per account.
- C — Defaults do not meet the 35-day retention, cross-Region, or deletion protection requirements.
</details>

---

### Q47. An online store's product catalog pages run the same set of read queries against an Amazon RDS for PostgreSQL database thousands of times per second. Catalog data changes about once per hour. The database CPU is near 90%, and the company wants sub-millisecond response times for these reads. What should a solutions architect do?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Convert the DB instance to a Multi-AZ deployment.
- B. Add Amazon ElastiCache and cache query results using a lazy loading strategy with a TTL.
- C. Place Amazon RDS Proxy in front of the database.
- D. Increase the DB instance to the largest available instance class.

<details><summary>Answer</summary>

**B.** An in-memory cache serves repeated reads in sub-millisecond time and removes most of the load from the database; a TTL keeps cached data reasonably fresh as catalog data changes.

- A — The Multi-AZ standby does not serve reads, so load and latency do not change.
- C — RDS Proxy pools connections but does not cache query results.
- D — Scaling up is expensive and still cannot provide sub-millisecond reads.
</details>

---

### Q48. A mobile photo-sharing app lets users sign in with Google or Apple accounts. Each user must be able to upload photos directly to Amazon S3, but only into a prefix that matches the user's own identity. The company does not want to embed AWS credentials in the app. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Embed an IAM user's access keys in the app and restrict the user to the bucket.
- B. Create an IAM user for every app user when they first sign in.
- C. Add a bucket policy that allows anonymous `s3:PutObject` for all prefixes.
- D. Use Amazon Cognito user pools with an identity pool that issues temporary credentials, and restrict access with an IAM policy that uses the `${cognito-identity.amazonaws.com:sub}` variable in the prefix.

<details><summary>Answer</summary>

**D.** Cognito federates social identities and exchanges them for temporary, scoped AWS credentials; the policy variable limits each user to a prefix that matches their identity.

- A — Embedded keys can be extracted and shared by all users.
- B — IAM is not designed for millions of end users and has quotas on users.
- C — Anonymous write access lets anyone upload anything anywhere.
</details>

---

### Q49. A global application stores user profiles in an Amazon DynamoDB table in us-east-1. Users in Europe experience high write latency, and the company wants the data to remain writable if an entire Region becomes unavailable. Which solution meets these requirements with the LEAST operational overhead?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Convert the table to a DynamoDB global table with a replica in eu-west-1.
- B. Use DynamoDB Streams and a Lambda function to copy changes to a table in eu-west-1.
- C. Enable point-in-time recovery on the table.
- D. Create on-demand backups every hour and copy them to eu-west-1.

<details><summary>Answer</summary>

**A.** Global tables provide fully managed multi-Region, multi-active replication, so users write to the nearest Region and the data stays available if a Region fails.

- B — Custom replication requires code and conflict handling and adds overhead.
- C — PITR protects against accidental writes in one Region; it does not add a second Region.
- D — Backups do not provide low-latency writes or an active Region during an outage.
</details>

---

### Q50. An Auto Scaling group runs a web application whose traffic rises sharply every weekday morning. The pattern repeats daily but its timing shifts gradually over the weeks. Instances take 8 minutes to become ready, so reactive scaling causes slow responses during the ramp-up. The company wants capacity launched ahead of demand with the LEAST operational overhead. What should a solutions architect do?
<!-- domain: performance -->
<!-- topic: 05-application-integration -->

- A. Use only a target tracking scaling policy on average CPU utilization.
- B. Use a simple scaling policy with a long cooldown period.
- C. Add a predictive scaling policy alongside the existing target tracking policy.
- D. Have an operator update scheduled scaling actions every week based on the previous week's graphs.

<details><summary>Answer</summary>

**C.** Predictive scaling uses machine learning on historical load to forecast daily and weekly patterns and launches capacity in advance, adapting as the pattern shifts.

- A — Target tracking is reactive and still lags the morning spike.
- B — Simple scaling is reactive and the cooldown makes it slower.
- D — Scheduled actions can work but require ongoing manual effort.
</details>

---

### Q51. A company stores project files on an Amazon EFS file system with Standard storage. Analysis shows that most files are not accessed after 30 days, but users occasionally need to open old files directly from the same file system path. The company wants to reduce storage cost with no application changes. What should a solutions architect do?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. Migrate the files to Amazon EBS gp3 volumes with Multi-Attach.
- B. Enable EFS lifecycle management to move files to the Infrequent Access storage class after 30 days without access.
- C. Change the file system to the Max I/O performance mode.
- D. Switch the file system to Provisioned Throughput mode.

<details><summary>Answer</summary>

**B.** EFS lifecycle management transparently moves rarely accessed files to lower-cost storage classes while keeping them available under the same path.

- A — Requires application changes, and Multi-Attach is limited to one AZ and io1/io2 volumes.
- C — Performance mode does not affect storage cost.
- D — Provisioned throughput adds cost instead of reducing it.
</details>

---

### Q52. The security team identifies a specific IP address range that is sending malicious traffic to web servers in a public subnet. The team needs to block all traffic from this range to the subnet immediately, while all other internet traffic stays allowed. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 01-vpc-networking -->

- A. Add an inbound deny rule for the IP range to the subnet's network ACL with a rule number lower than the allow rules.
- B. Add a deny rule for the IP range to the security group attached to the web servers.
- C. Detach the internet gateway from the VPC.
- D. Add a blackhole route for the IP range to the subnet's route table.

<details><summary>Answer</summary>

**A.** Network ACLs support explicit deny rules and evaluate rules in number order, so a lower-numbered deny blocks the range before the allow rules apply.

- B — Security groups support only allow rules.
- C — Blocks all internet traffic, not just the malicious range.
- D — Route tables control outbound routing; they do not block inbound traffic from the range.
</details>

---

### Q53. An AWS Lambda function processes image files whenever objects are uploaded to an Amazon S3 bucket. Occasionally, processing fails after all retries because of a downstream API error, and those events are lost. The company wants to keep failed events so they can be reprocessed later, with minimal code changes. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 02-compute -->

- A. Increase the memory allocated to the function.
- B. Set the reserved concurrency of the function to 0.
- C. Configure an on-failure destination that sends failed asynchronous invocation records to an Amazon SQS queue.
- D. Enable AWS X-Ray active tracing for the function.

<details><summary>Answer</summary>

**C.** S3 invokes Lambda asynchronously, and an on-failure destination captures events that fail after the retries so they can be inspected and reprocessed.

- A — More memory does not fix downstream API errors.
- B — Reserved concurrency of 0 stops all invocations.
- D — X-Ray traces requests but does not retain failed events.
</details>

---

### Q54. An AWS Lambda function resizes high-resolution images and is CPU bound. Each invocation also creates new SDK clients and database connections, which adds latency. The company wants to reduce the function's execution time. Which combination of actions should a solutions architect recommend? (Choose two.)
<!-- domain: performance -->
<!-- topic: 02-compute -->

- A. Increase the function timeout.
- B. Set reserved concurrency to 1 to avoid contention.
- C. Increase the memory allocated to the function, which also increases the available CPU.
- D. Initialize SDK clients and connections outside the handler so they are reused across invocations in the same execution environment.
- E. Attach the function to a VPC.

<details><summary>Answer</summary>

**C and D.** Lambda allocates CPU in proportion to memory, so more memory speeds up CPU-bound code, and reusing clients across warm invocations removes repeated setup time.

- A — A longer timeout allows slower runs but does not make them faster.
- B — Limiting concurrency throttles requests and does not speed individual invocations.
- E — VPC attachment does not add compute performance.
</details>

---

### Q55. A software company distributes large installer files (2–4 GB each) directly from Amazon EC2 instances behind an Application Load Balancer. Data transfer out to the internet is the largest item on the monthly bill, and the EC2 fleet is scaled up only to serve downloads. The company wants to reduce costs with minimal effort. What should a solutions architect do?
<!-- domain: cost -->
<!-- topic: 01-vpc-networking -->

- A. Move the instances to larger instance types with higher network bandwidth.
- B. Replace the Application Load Balancer with a Network Load Balancer.
- C. Put AWS Global Accelerator in front of the Application Load Balancer.
- D. Store the installers in Amazon S3 and serve them through an Amazon CloudFront distribution.

<details><summary>Answer</summary>

**D.** Serving the files from S3 through CloudFront removes the need for a download fleet, data transfer from S3 to CloudFront is free, and CloudFront data transfer out is generally cheaper than direct EC2 transfer while caching reduces origin load.

- A — Larger instances increase compute cost and do not lower data transfer charges.
- B — Changing the load balancer type does not reduce data transfer out.
- C — Global Accelerator adds charges and still serves the files from EC2.
</details>

---

### Q56. A company's data analytics application runs in a VPC and accesses an Amazon S3 bucket through a gateway VPC endpoint. Compliance rules require that the bucket be accessible only from that VPC endpoint, even for users with valid IAM credentials elsewhere. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 03-storage -->

- A. Attach a security group to the bucket that allows traffic only from the VPC CIDR.
- B. Add a bucket policy that denies all access unless the `aws:SourceVpce` condition key matches the endpoint ID.
- C. Configure the network ACL of the application subnets to allow only S3 traffic.
- D. Add an IAM policy to the users with a condition on `aws:SourceIp` set to the VPC's private CIDR range.

<details><summary>Answer</summary>

**B.** A bucket policy deny with `aws:SourceVpce` blocks every request that does not arrive through the specified endpoint, regardless of the caller's IAM permissions.

- A — S3 buckets cannot have security groups.
- C — NACLs control subnet traffic, not who can access the bucket from elsewhere.
- D — `aws:SourceIp` does not match private IP addresses for requests through a VPC endpoint, and IAM policies on some users do not protect the bucket from others.
</details>

---

### Q57. When an order is placed, an e-commerce company must notify three separate services: billing, shipping, and analytics. Each service must receive every order event, process it at its own pace, and not lose events if it is temporarily down. Which architecture meets these requirements?
<!-- domain: resilient -->
<!-- topic: 05-application-integration -->

- A. Publish order events to an Amazon SNS topic with an Amazon SQS queue for each service subscribed to the topic.
- B. Send order events to a single Amazon SQS queue that all three services poll.
- C. Have the order service call each of the three services synchronously over HTTPS.
- D. Send order events to an SQS FIFO queue using a different message group ID for each service.

<details><summary>Answer</summary>

**A.** The SNS-to-SQS fan-out pattern delivers a copy of each event to every queue, and each queue durably buffers messages for its service.

- B — Each message in one queue is consumed by only one service.
- C — Synchronous calls tightly couple the services and fail if one is down.
- D — Message groups order messages but still deliver each message only once.
</details>

---

### Q58. A company has hundreds of Amazon S3 buckets created by different teams. The compliance team needs to automatically discover which buckets contain personally identifiable information (PII), such as credit card numbers and passport numbers, and receive findings on an ongoing basis. Which service should a solutions architect recommend?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Amazon GuardDuty
- B. Amazon Inspector
- C. Amazon Macie
- D. Amazon Detective

<details><summary>Answer</summary>

**C.** Macie uses managed data identifiers and machine learning to discover and report sensitive data such as PII in S3 at scale.

- A — GuardDuty detects threats and malicious activity, not data content.
- B — Inspector scans workloads for software vulnerabilities.
- D — Detective helps investigate security findings; it does not classify data.
</details>

---

### Q59. Analysts query 30 TB of CSV log files in Amazon S3 with Amazon Athena. Most queries filter by date and read only five of the 80 columns, but they run slowly and scan the entire dataset each time. What should a solutions architect do to improve query performance?
<!-- domain: performance -->
<!-- topic: 06-data-ml -->

- A. Compress the CSV files with gzip and keep the current layout.
- B. Move the files to S3 Standard-IA.
- C. Load the data into an Amazon RDS for MySQL database.
- D. Convert the data to Apache Parquet and partition it by date.

<details><summary>Answer</summary>

**D.** Parquet is columnar, so Athena reads only the needed columns, and date partitioning lets queries skip irrelevant data entirely.

- A — Compression reduces bytes but Athena still reads every column and every file.
- B — Storage class does not affect query performance.
- C — A transactional database is not suited to scanning 30 TB of logs.
</details>

---

### Q60. A web tier must always run at least four instances, and during unpredictable bursts it scales up to 20 instances for a few hours. The application is stateless and tolerates losing burst instances. The company wants to minimize cost while keeping the baseline reliable. Which solution meets these requirements?
<!-- domain: cost -->
<!-- topic: 02-compute -->

- A. Run all 20 instances On-Demand at all times.
- B. Use an Auto Scaling group with a mixed instances policy: an On-Demand base capacity of four (covered by a Savings Plan) and Spot Instances across several instance types above the base.
- C. Use an Auto Scaling group that uses only Spot Instances of a single instance type.
- D. Run the baseline on Dedicated Hosts and the burst capacity On-Demand.

<details><summary>Answer</summary>

**B.** The mixed instances policy keeps a reliable On-Demand baseline that a Savings Plan discounts, while burst capacity uses cheap Spot Instances diversified across types to reduce interruption risk.

- A — Paying for 20 instances continuously is wasteful.
- C — A Spot-only, single-type fleet risks losing the baseline capacity.
- D — Dedicated Hosts are expensive and not required.
</details>

---

### Q61. A company wants to allow its developers to create IAM roles for their AWS Lambda functions. The security team must ensure that no role created by a developer can have more permissions than a predefined set, so developers cannot escalate their own privileges. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Allow `iam:CreateRole` only when a specific permissions boundary is attached, by using the `iam:PermissionsBoundary` condition key, and include that boundary on the developers as well.
- B. Grant the developers the AdministratorAccess policy and review AWS CloudTrail logs weekly.
- C. Attach an SCP that denies all `iam:*` actions in the account.
- D. Have developers ask the root user to create roles for them.

<details><summary>Answer</summary>

**A.** Permissions boundaries cap the maximum permissions of the roles developers create, and the condition ensures they cannot create roles without the boundary.

- B — Reviewing logs is detective and allows escalation.
- C — Denying all IAM actions prevents developers from creating roles at all.
- D — Using the root user for routine tasks violates best practices and does not scale.
</details>

---

### Q62. An internal HR application runs on Amazon EC2 with an Amazon RDS database. The business has defined an RTO of 8 hours and an RPO of 24 hours for a Regional disaster, and wants the cheapest disaster recovery strategy that meets those targets. Which strategy should a solutions architect recommend?
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. Multi-site active/active deployment in two Regions
- B. Warm standby with a scaled-down copy of the environment running in a second Region
- C. Backup and restore with daily backups copied to a second Region and infrastructure as code to rebuild the environment
- D. Pilot light with a continuously replicating database in a second Region

<details><summary>Answer</summary>

**C.** With an RPO of 24 hours and an RTO of 8 hours, daily cross-Region backups and a scripted rebuild meet the targets at the lowest cost.

- A — Active/active gives near-zero RTO and RPO at the highest cost.
- B — Warm standby keeps resources running continuously, which is unnecessary for these targets.
- D — Pilot light keeps a live replica running, costing more than required.
</details>

---

### Q63. A company has just created a new AWS account. The security team wants to follow AWS best practices for protecting the root user and for daily administrative access. Which actions should a solutions architect take? (Choose three.)
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Enable MFA on the root user.
- B. Use the root user for daily administrative tasks to avoid permission issues.
- C. Delete any access keys that exist for the root user.
- D. Create one IAM user with administrator access and share its password with all administrators.
- E. Disable AWS CloudTrail to reduce log noise from administrators.
- F. Use IAM Identity Center or IAM roles that provide temporary credentials for daily administrative work.

<details><summary>Answer</summary>

**A, C and F.** MFA and removing root access keys protect the most privileged identity, and day-to-day work should use individual identities with temporary credentials.

- B — The root user should be used only for the few tasks that require it.
- D — Shared credentials remove accountability.
- E — CloudTrail is essential for auditing administrative actions.
</details>

---

### Q64. A serverless application uses AWS Lambda functions that connect to an Amazon Aurora PostgreSQL database. During traffic spikes, thousands of concurrent function invocations open new connections, and the database fails with "too many connections" errors and high CPU. Which solution should a solutions architect recommend to improve performance and scalability?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Increase `max_connections` to its maximum value and move to a larger instance class.
- B. Add Aurora Replicas and point the Lambda functions at the reader endpoint for all queries.
- C. Add an Amazon ElastiCache cluster in front of the database.
- D. Place Amazon RDS Proxy between the Lambda functions and the database.

<details><summary>Answer</summary>

**D.** RDS Proxy pools and shares database connections, absorbing connection storms from many Lambda invocations and reducing database overhead.

- A — Raising the limit increases memory and CPU pressure and does not scale with spikes.
- B — Writes cannot go to replicas, and each replica still faces the connection storm.
- C — Caching helps reads but does not solve connection exhaustion for all queries.
</details>

---

### Q65. A company has 300 Amazon EBS gp2 volumes of 1 TiB each attached to production instances. Each volume needs about 3,000 IOPS and 125 MiB/s of throughput. The company wants to reduce storage cost without downtime or loss of performance. What should a solutions architect do?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. Modify the volumes to gp3 with Elastic Volumes, keeping 3,000 IOPS and 125 MiB/s.
- B. Create snapshots and restore them to Throughput Optimized HDD (st1) volumes.
- C. Modify the volumes to io2 with 3,000 provisioned IOPS.
- D. Move the data to instance store volumes.

<details><summary>Answer</summary>

**A.** gp3 costs less per GiB than gp2 and includes a 3,000 IOPS and 125 MiB/s baseline, and Elastic Volumes changes the type online without downtime.

- B — Restoring from snapshots requires downtime, and st1 is not suitable for random IOPS workloads.
- C — io2 is more expensive than gp2 for this performance level.
- D — Instance store is ephemeral and requires migration with downtime.
</details>

---
