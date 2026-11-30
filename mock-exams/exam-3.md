# Mock Exam 3 — SAA-C03 (original practice questions)

> 65 questions · 130 minutes · passing score 720/1000 (~72%).
> Domain mix: Secure 20 · Resilient 17 · High-Performing 16 · Cost-Optimized 12.
> Try it in the [exam simulator](../simulator/) or answer here and expand each answer.

---

### Q1. A startup is building a mobile app whose backend is an Amazon API Gateway REST API that invokes AWS Lambda functions. Users must be able to sign up, sign in, and reset their passwords, and every API call must be authenticated. The team wants the solution with the **LEAST operational overhead**.
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Create an IAM user for each app user and require the app to sign every API request with Signature Version 4 using the user's access keys.
- B. Create an Amazon Cognito user pool for sign-up and sign-in, and configure a Cognito user pool authorizer on the API Gateway methods.
- C. Store user names and password hashes in an Amazon DynamoDB table and write a Lambda authorizer that validates the credentials on every request.
- D. Issue each user an API Gateway API key and attach the keys to a usage plan that is required on every method.

<details><summary>Answer</summary>

**B.** Cognito user pools provide managed sign-up, sign-in, and password reset flows and issue JWTs that API Gateway validates natively with a user pool authorizer, so no custom auth code is needed.

- A — IAM users are not designed for end-user identities at app scale, and embedding long-term keys in a mobile app is insecure.
- C — Building and maintaining a custom credential store and authorizer is significant operational overhead and security risk.
- D — API keys identify calling clients for throttling and quotas; they are not an authentication mechanism for users.
</details>

---

### Q2. An e-commerce platform publishes order events that must be processed exactly once and in the order they were created **for each customer**. Orders from different customers must be processed in parallel by a fleet of consumers to keep up with volume. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 05-application-integration -->

- A. Use an Amazon SQS standard queue and increase the visibility timeout so that each message is processed only once.
- B. Use an Amazon SQS FIFO queue and set the same message group ID on every message so that all orders are strictly ordered.
- C. Use an Amazon SQS FIFO queue, set the message group ID to the customer ID, and enable deduplication with a deduplication ID or content-based deduplication.
- D. Publish the events to an Amazon SNS standard topic with an AWS Lambda subscriber that processes each order.

<details><summary>Answer</summary>

**C.** FIFO queues preserve ordering within a message group and deduplicate messages; using the customer ID as the group ID keeps per-customer order while allowing different groups to be consumed in parallel.

- A — Standard queues provide at-least-once delivery and best-effort ordering; visibility timeout does not guarantee ordering or deduplication.
- B — A single message group serializes all processing to one consumer at a time, so orders from different customers cannot be processed in parallel.
- D — SNS standard topics do not guarantee ordering or exactly-once delivery.
</details>

---

### Q3. A company runs a Java-based AWS Lambda function behind Amazon API Gateway. Every weekday at 09:00 traffic jumps from near zero to several hundred concurrent requests, and users see slow responses caused by cold starts for the first few minutes. The company wants consistently low latency during the morning surge **without changing the function code**. What should a solutions architect do?
<!-- domain: performance -->
<!-- topic: 02-compute -->

- A. Publish a version, configure provisioned concurrency on an alias, and use Application Auto Scaling scheduled actions to raise provisioned concurrency shortly before 09:00 and lower it in the evening.
- B. Increase the function memory to the maximum of 10,240 MB so that initialization completes faster.
- C. Configure reserved concurrency equal to the expected peak number of concurrent requests.
- D. Move the logic into an AWS Step Functions Express workflow that is started by API Gateway.

<details><summary>Answer</summary>

**A.** Provisioned concurrency keeps pre-initialized execution environments ready, eliminating cold starts, and scheduled scaling aligns that capacity (and its cost) with the predictable surge.

- B — More memory can shorten initialization but does not remove cold starts, and it raises the cost of every invocation.
- C — Reserved concurrency only caps or guarantees a concurrency limit; it does not pre-initialize environments.
- D — Step Functions would still invoke Lambda functions that experience cold starts and adds orchestration that is not needed.
</details>

---

### Q4. A media company runs nightly video-transcoding jobs as Amazon ECS tasks on AWS Fargate. Each job takes about 40 minutes, can be safely interrupted and restarted from the beginning, and the number of jobs varies widely from night to night. No jobs run during the day. Which change is the **MOST cost-effective** with the least operational overhead?
<!-- domain: cost -->
<!-- topic: 02-compute -->

- A. Move the tasks to an ECS cluster of Amazon EC2 instances and purchase 1-year Reserved Instances for the cluster.
- B. Purchase a 1-year Compute Savings Plan sized to the peak nightly Fargate usage.
- C. Rewrite each transcoding job as an AWS Lambda function triggered by Amazon EventBridge Scheduler.
- D. Add a Fargate Spot capacity provider to the cluster and run the transcoding tasks on Fargate Spot.

<details><summary>Answer</summary>

**D.** Fargate Spot offers a large discount over regular Fargate for interruption-tolerant tasks, requires no commitment, and keeps the serverless operating model.

- A — Reserved Instances bill 24/7 for a workload that runs only a few hours per night and add EC2 cluster management.
- B — A Savings Plan commitment applies to every hour, so sizing it to the nightly peak wastes most of the commitment during idle daytime hours.
- C — Lambda functions have a 15-minute maximum timeout, which is shorter than the 40-minute jobs.
</details>

---

### Q5. An AWS Lambda function runs in private subnets of a VPC that have no NAT gateway. The function must read a database password from AWS Secrets Manager and write output files to an Amazon S3 bucket. Company policy forbids any network path from the VPC to the internet. Which actions together meet these requirements? (Choose two.)
<!-- domain: secure -->
<!-- topic: 01-vpc-networking -->

- A. Add a NAT gateway in a public subnet and route the private subnets' default route through it.
- B. Create an interface VPC endpoint for AWS Secrets Manager in the function's subnets and allow HTTPS from the function's security group.
- C. Attach an internet gateway to the VPC and assign a public IP address to the Lambda function's network interfaces.
- D. Create a gateway VPC endpoint for Amazon S3 and associate it with the private subnets' route tables.
- E. Create a VPC peering connection to the AWS service VPC that hosts Secrets Manager and Amazon S3.

<details><summary>Answer</summary>

**B and D.** An interface endpoint (AWS PrivateLink) gives private access to Secrets Manager, and a gateway endpoint gives private access to S3; neither requires an internet path.

- A — A NAT gateway provides an outbound path to the internet, which violates the policy.
- C — Lambda functions in a VPC cannot use public IP addresses, and an internet gateway violates the policy.
- E — You cannot peer with AWS service VPCs; private access to services is provided by VPC endpoints.
</details>

---

### Q6. Images uploaded to an Amazon S3 bucket must trigger three independent processes: thumbnail generation, metadata indexing, and malware scanning. Each process runs on its own Amazon EC2 Auto Scaling group that polls for work at its own pace, must be able to retry independently, and must be able to accumulate up to 3 days of backlog if it is down. Which design meets these requirements?
<!-- domain: resilient -->
<!-- topic: 05-application-integration -->

- A. Configure an S3 event notification that invokes a single AWS Lambda function that calls the three processes sequentially.
- B. Configure an S3 event notification to a single Amazon SQS queue and have all three Auto Scaling groups poll that queue.
- C. Configure an S3 event notification to an Amazon SNS topic and subscribe three Amazon SQS queues, one per process, to the topic.
- D. Configure an S3 event notification to an Amazon SNS topic with three HTTPS subscriptions that point to load balancers in front of each group.

<details><summary>Answer</summary>

**C.** SNS-to-SQS fan-out delivers a copy of each event to every queue, and each queue durably buffers messages (retention up to 14 days) so each consumer polls, retries, and fails independently.

- A — A single sequential function couples the processes; one failure affects the others and there is no durable per-process backlog.
- B — With one queue, each message is consumed by only one of the groups, so the other two processes never see it.
- D — HTTPS push delivery does not let consumers poll at their own pace or hold a multi-day backlog while a consumer is down.
</details>

---

### Q7. An Amazon Kinesis Data Streams stream is read by five separate consumer applications that use the standard `GetRecords` API. Producers write well below the stream's write limits, but consumers receive `ReadProvisionedThroughputExceeded` errors and their processing lag keeps growing. How can a solutions architect resolve this with the least change to the producers?
<!-- domain: performance -->
<!-- topic: 06-data-ml -->

- A. Register the consumers to use enhanced fan-out so each consumer gets its own dedicated read throughput per shard.
- B. Increase the stream's data retention period from 24 hours to 7 days.
- C. Increase the maximum number of records that each consumer requests per `GetRecords` call.
- D. Replace the stream with an Amazon SQS standard queue that all five applications poll.

<details><summary>Answer</summary>

**A.** Shared-throughput consumers split 2 MB/s and 5 reads per second per shard; enhanced fan-out gives each registered consumer a dedicated 2 MB/s per shard pushed over HTTP/2.

- B — Longer retention keeps data longer but does not increase read throughput.
- C — Larger batches do not lift the per-shard read limits that all five consumers share.
- D — In an SQS queue each message is processed by only one consumer, so the five applications could not all read every record.
</details>

---

### Q8. A company stores a data lake in Amazon S3, cataloged in the AWS Glue Data Catalog and queried with Amazon Athena. The marketing team must not see the `ssn` column of the customers table, and regional analysts may see only rows for their own region. The company wants to manage these permissions centrally with the **LEAST operational overhead**. What should a solutions architect recommend?
<!-- domain: secure -->
<!-- topic: 06-data-ml -->

- A. Create a copy of the dataset for each team with the restricted columns and rows removed, and grant access with S3 bucket policies.
- B. Write IAM policies that allow `s3:GetObject` only on the S3 prefixes that contain each team's permitted data.
- C. Create a separate Athena workgroup for each team and configure each workgroup to hide restricted columns.
- D. Register the S3 locations with AWS Lake Formation and grant table permissions with data filters that enforce column-level and row-level security.

<details><summary>Answer</summary>

**D.** Lake Formation centrally manages fine-grained permissions on Data Catalog tables, and data filters provide column-, row-, and cell-level security that Athena enforces.

- A — Maintaining filtered copies of the data for every team is costly and error-prone.
- B — S3 prefix permissions cannot hide individual columns or filter rows inside objects.
- C — Athena workgroups control query settings, cost limits, and result locations, not column or row access.
</details>

---

### Q9. A company queries 40 TB of CSV application logs in Amazon S3 with Amazon Athena. Almost every query filters on the event date and selects only a few of the 60 columns. Athena charges are growing quickly. Which actions will reduce query cost the MOST? (Choose two.)
<!-- domain: cost -->
<!-- topic: 06-data-ml -->

- A. Convert the data to a compressed columnar format such as Apache Parquet.
- B. Transition the log objects to S3 Glacier Flexible Retrieval after 7 days.
- C. Partition the data by date in S3 and use partition projection or registered partitions in the table definition.
- D. Move the log objects to S3 Standard-Infrequent Access.
- E. Enable S3 Transfer Acceleration on the bucket.

<details><summary>Answer</summary>

**A and C.** Athena bills per byte scanned; columnar compressed formats let queries read only the needed columns, and date partitions let queries skip data outside the requested dates.

- B — Athena cannot query objects in S3 Glacier Flexible Retrieval without restoring them first.
- D — Standard-IA reduces storage price but adds retrieval charges and does not reduce bytes scanned.
- E — Transfer Acceleration speeds long-distance uploads; it does not affect Athena scanning.
</details>

---

### Q10. An AWS Step Functions workflow orchestrates AWS Lambda functions for a payment process. One step calls a third-party API that intermittently times out. The step must be retried automatically with exponential backoff, and if all retries fail, the workflow must run a compensating step that refunds the customer. The team wants the **least custom code**. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 05-application-integration -->

- A. Add a retry loop with exponential sleep inside the Lambda function and invoke the refund function from the same code when the loop gives up.
- B. Add a `Retry` field with `MaxAttempts` and `BackoffRate` to the Task state, and a `Catch` field that transitions to a refund state when the retries are exhausted.
- C. Configure an Amazon SQS dead-letter queue on the Lambda function and trigger the refund from the dead-letter queue.
- D. Convert the workflow from a Standard workflow to an Express workflow so that failed steps are retried automatically.

<details><summary>Answer</summary>

**B.** Step Functions natively supports declarative retries with exponential backoff and error catching that routes to a compensation state, so no retry logic is needed in code.

- A — Retry logic inside Lambda adds code, consumes billed execution time while sleeping, and duplicates a built-in feature.
- C — Lambda dead-letter queues apply to asynchronous invocations; Step Functions invokes the function synchronously.
- D — Express workflows do not retry automatically; retries still need to be defined, and Express is not meant for this kind of long-running transactional process.
</details>

---

### Q11. A sports app must push live score updates to hundreds of thousands of web and mobile clients within a second of a change. Scores are stored in Amazon DynamoDB, the clients already use GraphQL, and the team does not want to manage WebSocket servers. Which solution meets these requirements with the **LEAST operational overhead**?
<!-- domain: performance -->
<!-- topic: 05-application-integration -->

- A. Expose an Amazon API Gateway REST API and have the clients poll it every second.
- B. Run a Socket.IO server fleet on Amazon EC2 instances in an Auto Scaling group behind an Application Load Balancer.
- C. Send each score change to clients with Amazon SNS mobile push notifications and email for web clients.
- D. Use AWS AppSync with a DynamoDB data source and GraphQL subscriptions so clients receive updates over managed WebSocket connections.

<details><summary>Answer</summary>

**D.** AppSync is a managed GraphQL service; subscriptions push mutations to connected clients over WebSockets without any servers to manage.

- A — Polling every second from many clients adds latency, load, and cost compared to push.
- B — A self-managed WebSocket fleet works but carries the operational overhead the team wants to avoid.
- C — Mobile push and email are not suitable for sub-second real-time updates in web and mobile apps.
</details>

---

### Q12. A company uses AWS Organizations with dozens of member accounts. The security team must guarantee that no principal in any member account, including the account root user, can stop or delete AWS CloudTrail trails or remove the account from the organization. What should a solutions architect implement?
<!-- domain: secure -->
<!-- topic: 08-management-governance -->

- A. Attach an IAM permissions boundary to every IAM user and role in each member account that denies the CloudTrail and Organizations actions.
- B. Attach a service control policy to the organization root that denies `cloudtrail:StopLogging`, `cloudtrail:DeleteTrail`, and `organizations:LeaveOrganization`.
- C. Deploy an AWS Config rule in every account that detects stopped trails and automatically re-enables logging.
- D. Use IAM Identity Center permission sets that exclude the CloudTrail and Organizations actions for all users.

<details><summary>Answer</summary>

**B.** SCPs set the maximum permissions for every principal in member accounts, including their root users, so an explicit deny cannot be bypassed from inside the account.

- A — Permissions boundaries cannot be applied to the root user and can be removed by account administrators.
- C — Config remediation is detective and reacts after logging has already been stopped; it also cannot prevent leaving the organization.
- D — Permission sets do not restrict the root user or IAM principals created locally in the accounts.
</details>

---

### Q13. A company runs an Amazon ECS service on AWS Fargate with four tasks behind an Application Load Balancer. All four tasks were launched in a single subnet, and when that Availability Zone had an outage the application became unavailable. What should a solutions architect do to make the service resilient to an Availability Zone failure?
<!-- domain: resilient -->
<!-- topic: 02-compute -->

- A. Increase the desired task count from four to eight in the existing subnet.
- B. Configure ECS Service Auto Scaling with a target tracking policy on average CPU utilization.
- C. Configure the service's network settings with subnets in at least three Availability Zones and enable the load balancer in the same zones.
- D. Increase the CPU and memory size of each Fargate task.

<details><summary>Answer</summary>

**C.** When a service has subnets in multiple Availability Zones, ECS spreads tasks across them, and the ALB routes only to healthy targets in surviving zones.

- A — More tasks in the same zone still fail together during a zone outage.
- B — Auto scaling adjusts capacity for load but does not add zone diversity when only one subnet is configured.
- D — Larger tasks do not protect against the loss of the only Availability Zone in use.
</details>

---

### Q14. An Amazon DynamoDB table uses provisioned capacity sized for its peak load. Traffic is unpredictable: the table is idle for most of the day and receives short, sharp bursts at random times. The company wants to minimize cost without hurting the bursts. Which change is **MOST cost-effective**?
<!-- domain: cost -->
<!-- topic: 04-databases -->

- A. Switch the table to on-demand capacity mode.
- B. Purchase DynamoDB reserved capacity for the current provisioned throughput.
- C. Add a DynamoDB Accelerator (DAX) cluster in front of the table.
- D. Change the table class to DynamoDB Standard-Infrequent Access.

<details><summary>Answer</summary>

**A.** On-demand mode charges per request and handles unpredictable spikes without capacity planning, so the company stops paying for idle peak capacity.

- B — Reserved capacity discounts provisioned throughput but still commits to peak capacity that sits idle most of the day.
- C — DAX adds the cost of cache nodes and does not reduce charges for idle provisioned capacity.
- D — Standard-IA lowers storage cost but raises throughput prices; the cost problem here is idle capacity, not storage.
</details>

---

### Q15. A retailer wants to land website clickstream events in Amazon S3 as Apache Parquet files so analysts can query them with Amazon Athena within a few minutes of each event. The team wants a fully managed solution with no servers or custom consumer code. Which solution meets these requirements?
<!-- domain: performance -->
<!-- topic: 06-data-ml -->

- A. Send the events to Amazon Data Firehose with record format conversion enabled, using a schema from the AWS Glue Data Catalog, and deliver to Amazon S3.
- B. Send the events to Amazon Kinesis Data Streams and run a custom consumer application on Amazon EC2 that writes Parquet files to S3.
- C. Send the events to an Amazon SQS queue and use an AWS Lambda function to append them to CSV files in S3.
- D. Write the events to a staging bucket and run an AWS Glue ETL job once per day to convert them to Parquet.

<details><summary>Answer</summary>

**A.** Data Firehose buffers streaming records, converts JSON to Parquet or ORC using a Glue table schema, and delivers to S3 within minutes with no infrastructure to manage.

- B — A custom consumer on EC2 requires servers and code to build and operate.
- C — This writes CSV rather than Parquet and requires custom code to batch and append files.
- D — A daily job does not make data available within a few minutes.
</details>

---

### Q16. A financial company must encrypt objects in an Amazon S3 bucket with encryption keys that the company controls. The company must be able to audit every use of the key, immediately disable the key if needed, and rotate the key material automatically every year. Which solution meets these requirements?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Enable default encryption with Amazon S3 managed keys (SSE-S3).
- B. Use server-side encryption with customer-provided keys (SSE-C) and supply the key with every request.
- C. Use SSE-KMS with the AWS managed key `aws/s3`.
- D. Use SSE-KMS with a customer managed AWS KMS key that has automatic rotation enabled, and review key usage in AWS CloudTrail.

<details><summary>Answer</summary>

**D.** A customer managed KMS key gives the company control of the key policy, the ability to disable the key, automatic rotation, and CloudTrail records of every cryptographic use.

- A — SSE-S3 keys are fully managed by AWS; the company cannot audit or disable them.
- B — With SSE-C the company must manage and rotate keys itself, and AWS KMS provides no usage audit trail for those keys.
- C — AWS managed keys cannot be disabled and their key policy cannot be changed by the customer.
</details>

---

### Q17. A gaming company runs its backend in two AWS Regions. Players must be able to read and write their profiles in the Region closest to them, and the application must keep working if one Region becomes unavailable. Changes should appear in the other Region within about a second. Which solution requires the **LEAST operational overhead**?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Create a DynamoDB table in each Region and replicate changes with DynamoDB Streams and custom AWS Lambda functions.
- B. Use Amazon DynamoDB global tables with a replica in each Region.
- C. Use AWS Backup to copy on-demand DynamoDB backups to the second Region every hour.
- D. Deploy a DynamoDB Accelerator (DAX) cluster in the second Region that points to the table in the first Region.

<details><summary>Answer</summary>

**B.** Global tables provide fully managed multi-Region, multi-active replication, typically within a second, so each Region can read and write locally and keep serving if the other fails.

- A — Custom replication works but requires building conflict handling, retries, and monitoring.
- C — Hourly backups give an RPO of up to an hour and do not provide local writes in both Regions.
- D — DAX is an in-Region cache for a table and cannot serve as a cross-Region replica.
</details>

---

### Q18. A public web application behind an Application Load Balancer is receiving SQL injection attempts and a flood of HTTP requests from a small set of IP addresses. The company wants a managed way to block both types of traffic with minimal custom rules. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Add deny rules for the offending IP addresses to the load balancer's security group.
- B. Add network ACL rules that inspect request bodies for SQL keywords and block them.
- C. Associate an AWS WAF web ACL with the load balancer that uses the AWS managed SQL database rule group and a rate-based rule.
- D. Subscribe to AWS Shield Advanced and rely on it to block SQL injection requests automatically.

<details><summary>Answer</summary>

**C.** AWS WAF inspects HTTP requests at layer 7; the managed SQL injection rule group blocks injection attempts and rate-based rules throttle abusive IP addresses.

- A — Security groups support only allow rules and cannot inspect request contents.
- B — Network ACLs filter at layers 3 and 4 and cannot inspect HTTP payloads.
- D — Shield Advanced focuses on DDoS protection; it does not by itself block application-layer SQL injection.
</details>

---

### Q19. An online store serves product pages through an Amazon API Gateway REST API backed by AWS Lambda and Amazon DynamoDB. Hot products are read thousands of times per second and need microsecond read latency from the database layer, and many API requests are identical GET requests for the same products. Which actions will improve performance the MOST? (Choose two.)
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Enable DynamoDB Streams on the product table.
- B. Change all reads to strongly consistent reads.
- C. Add a DynamoDB Accelerator (DAX) cluster and point the Lambda functions' reads to it.
- D. Increase the Lambda function timeout to 15 minutes.
- E. Enable API Gateway caching on the stage with an appropriate TTL.

<details><summary>Answer</summary>

**C and E.** DAX provides an in-memory cache for DynamoDB with microsecond reads, and API Gateway stage caching returns repeated GET responses without invoking Lambda at all.

- A — Streams capture item changes; they do not speed up reads.
- B — Strongly consistent reads cost more and are not faster than eventually consistent reads.
- D — A longer timeout does not reduce latency.
</details>

---

### Q20. A data science team stores hundreds of terabytes of training data in Amazon S3. Most objects are larger than 1 MB, and access patterns are unpredictable: some datasets are untouched for months and then read heavily for several weeks. The team wants automatic storage savings with no retrieval fees and no lifecycle rules to maintain. Which storage class should they use?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. S3 Standard with a lifecycle rule that transitions objects to S3 Standard-IA after 30 days.
- B. S3 Glacier Deep Archive.
- C. S3 Intelligent-Tiering.
- D. S3 One Zone-Infrequent Access.

<details><summary>Answer</summary>

**C.** Intelligent-Tiering automatically moves objects between access tiers based on usage, with no retrieval fees and no lifecycle management, which suits unknown or changing access patterns.

- A — Standard-IA charges per-GB retrieval fees, which become expensive when datasets are suddenly read heavily, and it requires maintaining lifecycle rules.
- B — Deep Archive retrieval takes hours and incurs retrieval fees, which does not fit sudden heavy reads.
- D — One Zone-IA has retrieval fees and stores data in a single Availability Zone.
</details>

---

### Q21. A containerized application runs as Amazon ECS tasks on AWS Fargate and needs to read objects from an Amazon S3 bucket and write items to an Amazon DynamoDB table. The application currently uses IAM user access keys passed as environment variables. What is the MOST secure way to grant the required permissions?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Store the access keys as AWS Systems Manager Parameter Store SecureString parameters and inject them into the container at startup.
- B. Create an IAM role with least-privilege S3 and DynamoDB permissions and specify it as the task role in the task definition.
- C. Add the S3 and DynamoDB permissions to the task execution role so the containers inherit them.
- D. Attach an instance profile with the required permissions to the Fargate hosts that run the tasks.

<details><summary>Answer</summary>

**B.** An ECS task role gives the application temporary, automatically rotated credentials scoped to exactly the permissions it needs.

- A — Encrypting the keys still leaves long-term credentials that must be rotated and could leak.
- C — The task execution role is used by the ECS agent to pull images and send logs, not by application code.
- D — Fargate infrastructure is managed by AWS; you cannot attach instance profiles to the underlying hosts.
</details>

---

### Q22. An AWS Lambda function processes messages from an Amazon SQS standard queue. Occasionally a malformed message causes the function to fail on every attempt, so the message is received again and again and wastes processing capacity. The team must isolate such messages for later analysis without losing them. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 05-application-integration -->

- A. Increase the queue's visibility timeout to 12 hours.
- B. Reduce the queue's message retention period to 1 minute.
- C. Configure an on-failure destination for asynchronous invocations on the Lambda function.
- D. Configure a dead-letter queue with a redrive policy and an appropriate `maxReceiveCount` on the source SQS queue.

<details><summary>Answer</summary>

**D.** After a message has been received `maxReceiveCount` times without being deleted, SQS moves it to the dead-letter queue, where it is kept for analysis and can be redriven later.

- A — A longer visibility timeout only delays the retries; the poison message keeps coming back.
- B — A short retention period would delete the messages, losing them.
- C — Lambda polls SQS through an event source mapping (synchronous invocation), so asynchronous on-failure destinations do not apply.
</details>

---

### Q23. A company runs an Amazon Redshift provisioned cluster for BI dashboards. Most of the month performance is fine, but during month-end reporting hundreds of users run queries at the same time and queries wait in queues for minutes. Which solution improves performance during these spikes with the least administrative effort?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Enable Concurrency Scaling for the workload management queues used by the dashboards.
- B. Create Redshift read replicas in additional Availability Zones and split users across them.
- C. Migrate the dashboards to query the source data with Amazon Athena instead.
- D. Take a snapshot and restore it to a second cluster before each month-end period.

<details><summary>Answer</summary>

**A.** Concurrency Scaling automatically adds transient cluster capacity when queries queue up and removes it when demand drops, with no manual resizing.

- B — Amazon Redshift does not offer read replicas.
- C — Rebuilding the dashboards on Athena is a major change and does not address the existing warehouse workload.
- D — Maintaining and synchronizing a second cluster is manual and duplicates cost.
</details>

---

### Q24. A healthcare company stores signed consent forms in Amazon S3. Regulations require that each form cannot be deleted or overwritten by anyone, including the AWS account root user, for 7 years after it is uploaded. Which solution meets this requirement?
<!-- domain: secure -->
<!-- topic: 03-storage -->

- A. Enable S3 Object Lock in governance mode with a 7-year default retention period.
- B. Enable S3 Versioning and S3 Object Lock in compliance mode with a 7-year default retention period.
- C. Enable MFA delete on the bucket and restrict MFA devices to the security team.
- D. Add a bucket policy that denies `s3:DeleteObject` and `s3:PutObject` for all principals after upload.

<details><summary>Answer</summary>

**B.** In compliance mode, no user, including the root user, can delete or overwrite a locked object version or shorten its retention period.

- A — Users with `s3:BypassGovernanceRetention` can override governance mode retention.
- C — MFA delete adds a step for deletes but the root user or holders of the MFA device can still delete objects.
- D — Administrators can change or remove a bucket policy, and denying `PutObject` would also block new uploads.
</details>

---

### Q25. A Python AWS Lambda function with no native dependencies runs millions of times per day. AWS Compute Optimizer confirms that its memory setting is already right-sized. The company wants to further reduce the function's cost with **minimal changes**. What should a solutions architect recommend?
<!-- domain: cost -->
<!-- topic: 02-compute -->

- A. Change the function's instruction set architecture to arm64 (AWS Graviton).
- B. Increase the function's memory to the maximum allowed value.
- C. Configure provisioned concurrency equal to the average concurrency.
- D. Move the function code to an always-on Amazon EC2 instance in an Auto Scaling group.

<details><summary>Answer</summary>

**A.** Lambda functions on arm64 are billed at a lower price per GB-second than x86_64, and pure Python code typically runs on arm64 without modification.

- B — More memory increases the price per millisecond and Compute Optimizer already found the right size.
- C — Provisioned concurrency reduces cold starts but adds a continuous charge; it is not a general cost reduction.
- D — Moving to EC2 adds operational overhead and capacity management, and is not a minimal change.
</details>

---

### Q26. A web application runs on Amazon EC2 instances in an Auto Scaling group that uses subnets in a single Availability Zone, behind an Application Load Balancer. The application stores data in a Single-AZ Amazon RDS for MySQL DB instance. The company must survive the loss of an Availability Zone with minimal application changes. Which actions should a solutions architect take? (Choose two.)
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Modify the DB instance to a Multi-AZ deployment.
- B. Create an RDS read replica in the same Availability Zone as the primary.
- C. Change the DB instance to a larger instance class.
- D. Update the Auto Scaling group to use subnets in multiple Availability Zones and enable those zones on the load balancer.
- E. Increase the automated backup retention period to 35 days.

<details><summary>Answer</summary>

**A and D.** Multi-AZ RDS keeps a standby in another zone with automatic failover behind the same endpoint, and a multi-AZ Auto Scaling group lets the ALB route traffic to instances in surviving zones.

- B — A replica in the same zone fails together with the primary.
- C — A larger instance improves capacity, not availability.
- E — Longer backup retention helps point-in-time recovery but does not provide automatic recovery from a zone outage.
</details>

---

### Q27. A video-sharing platform stores user uploads in an Amazon S3 bucket in `us-east-1`. Users in Asia and Australia upload files of 2–5 GB and report that uploads are slow and sometimes fail. Which solution improves upload performance the MOST?
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. Create an Amazon CloudFront distribution in front of the bucket and use signed URLs for downloads.
- B. Route uploads through a larger Amazon EC2 instance in `us-east-1` that writes to the bucket.
- C. Enable S3 Transfer Acceleration on the bucket and have clients upload with multipart upload to the accelerate endpoint.
- D. Configure S3 Cross-Region Replication from the bucket to a bucket in `ap-southeast-2`.

<details><summary>Answer</summary>

**C.** Transfer Acceleration routes uploads through the nearest edge location over the AWS backbone, and multipart upload sends parts in parallel and retries only failed parts.

- A — Signed URLs for downloads do not improve upload speed.
- B — An EC2 proxy in the same distant Region does not shorten the long-haul network path and adds a bottleneck.
- D — Replication copies objects after they reach the source bucket, so it does not speed up the original upload.
</details>

---

### Q28. A mobile photo app lets users sign in with their Google accounts. Each user must upload photos directly to Amazon S3, but only into a prefix that belongs to that user, and the app must not contain any long-term AWS credentials. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Create one IAM user for the app, embed its access keys in the app, and enforce the prefix in application code.
- B. Use an Amazon Cognito user pool and send the user pool ID token directly to Amazon S3 as the authorization header.
- C. Allow public `s3:PutObject` on the bucket and have the app choose the prefix based on the user's email address.
- D. Use an Amazon Cognito identity pool federated with Google, and grant the authenticated role an IAM policy that uses the `${cognito-identity.amazonaws.com:sub}` policy variable in the S3 resource ARN.

<details><summary>Answer</summary>

**D.** Identity pools exchange the Google token for temporary AWS credentials, and the policy variable restricts each user to a prefix that matches their unique identity ID.

- A — Embedded long-term keys can be extracted, and app-side checks are not a security boundary.
- B — S3 does not accept Cognito user pool tokens directly; temporary AWS credentials are required.
- C — Public write access lets anyone upload anywhere in the bucket.
</details>

---

### Q29. A company runs its primary database on Amazon Aurora MySQL in `eu-west-1`. A new disaster recovery requirement states that if the Region fails, the database must be available in `eu-central-1` with an RPO of about 1 second and an RTO of about 1 minute. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Copy automated Aurora snapshots to `eu-central-1` every hour and restore the latest copy during a disaster.
- B. Convert the cluster to use Aurora Replicas in three Availability Zones of `eu-west-1`.
- C. Export the database to Amazon S3 nightly and replicate the bucket to `eu-central-1` with S3 Cross-Region Replication.
- D. Convert the cluster to an Aurora global database with a secondary cluster in `eu-central-1` and fail over to it if the primary Region fails.

<details><summary>Answer</summary>

**D.** Aurora global databases use storage-level replication with typical lag under a second, and a secondary Region cluster can be promoted in about a minute.

- A — Hourly snapshots give an RPO of up to an hour and a restore takes far longer than a minute.
- B — Aurora Replicas in one Region do not protect against a Regional failure.
- C — Nightly exports give an RPO of up to a day and a long restore time.
</details>

---

### Q30. A company runs nightly Apache Spark ETL jobs on a persistent Amazon EMR cluster that runs 24/7, although the jobs finish within 3 hours each night. Jobs can tolerate the loss of some worker nodes. Which change is **MOST cost-effective**?
<!-- domain: cost -->
<!-- topic: 06-data-ml -->

- A. Purchase Reserved Instances for all nodes of the persistent cluster.
- B. Replace the core nodes with larger instance types to finish the jobs faster.
- C. Launch a transient EMR cluster for each nightly run that terminates after the steps complete, and use Spot Instances for the task nodes.
- D. Migrate the ETL jobs to a provisioned Amazon Redshift cluster that runs continuously.

<details><summary>Answer</summary>

**C.** A transient cluster removes 21 hours of idle compute per day, and Spot Instances for task nodes further reduce cost for interruption-tolerant processing.

- A — Reserved Instances discount the price but the cluster still pays for capacity that is idle most of the day.
- B — Larger instances may shorten the jobs but the persistent cluster still runs around the clock.
- D — A continuously running Redshift cluster adds cost and would require rewriting the Spark jobs.
</details>

---

### Q31. An application stores a product catalog of 20 million items in Amazon DynamoDB. The company wants to add full-text search with relevance ranking, typo tolerance, and faceted filters, and the search index must stay in sync with the table automatically. The team wants the **LEAST operational overhead**. Which solution should a solutions architect choose?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Use the DynamoDB zero-ETL integration with Amazon OpenSearch Service (through OpenSearch Ingestion) and run search queries against the OpenSearch index.
- B. Run DynamoDB `Scan` operations with a `contains()` filter expression on the product description attribute.
- C. Export the table to Amazon S3 every hour and run search queries with Amazon Athena.
- D. Cache the catalog in Amazon ElastiCache and run search queries against the cache keys.

<details><summary>Answer</summary>

**A.** OpenSearch provides full-text search with relevance scoring, fuzzy matching, and aggregations, and the managed zero-ETL integration keeps the index synchronized from DynamoDB without custom pipelines.

- B — Scans read the whole table, are slow and expensive, and provide no relevance ranking or typo tolerance.
- C — Athena is not a full-text search engine and hourly exports are not kept in sync.
- D — A key-value cache does not provide full-text search features.
</details>

---

### Q32. A company serves a static website from an Amazon S3 bucket through an Amazon CloudFront distribution. Security requires that users cannot bypass CloudFront to read objects directly from the bucket, and that the bucket remains private. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 01-vpc-networking -->

- A. Enable S3 static website hosting, make the bucket public, and restrict access with a bucket policy condition on the `Referer` header.
- B. Configure CloudFront origin access control (OAC) and a bucket policy that allows `s3:GetObject` only to the CloudFront service principal with an `aws:SourceArn` condition for the distribution, keeping S3 Block Public Access enabled.
- C. Require CloudFront signed URLs for all requests to the distribution.
- D. Have the application generate S3 presigned URLs for each object that users request.

<details><summary>Answer</summary>

**B.** OAC lets CloudFront sign requests to the private bucket, and the bucket policy limits reads to that specific distribution, so direct S3 access is denied.

- A — A public bucket can be accessed directly, and the `Referer` header is easy to spoof.
- C — Signed URLs control who can use the distribution but do not stop direct access to the bucket.
- D — Presigned URLs grant direct S3 access, bypassing CloudFront.
</details>

---

### Q33. A serverless order API uses Amazon API Gateway and AWS Lambda functions that write directly to an Amazon RDS for PostgreSQL database. During flash sales thousands of concurrent Lambda invocations exhaust the database connections and many orders fail. Order processing can be asynchronous. Which actions will make the system more resilient? (Choose two.)
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Increase the allocated storage of the DB instance.
- B. Place Amazon RDS Proxy between the Lambda functions and the database to pool and share connections.
- C. Increase the Lambda function timeout to 15 minutes.
- D. Disable retries on the Lambda functions so failed orders are not resubmitted.
- E. Have the API write orders to an Amazon SQS queue, and process the queue with a Lambda function whose event source mapping has a maximum concurrency setting.

<details><summary>Answer</summary>

**B and E.** RDS Proxy pools database connections across invocations, and an SQS buffer with capped consumer concurrency smooths spikes so the database is never overwhelmed and no orders are lost.

- A — More storage does not raise the connection limit or reduce connection storms.
- C — Longer timeouts keep connections open longer and worsen the problem.
- D — Disabling retries turns transient failures into lost orders.
</details>

---

### Q34. A company with 300 AWS accounts in AWS Organizations must find S3 objects that contain sensitive data such as credit card numbers and personal information, and review all findings from a central security account. Which solution requires the **LEAST operational overhead**?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Enable Amazon Macie across the organization with a delegated administrator account and run automated sensitive data discovery.
- B. Enable Amazon GuardDuty S3 Protection in every account and review findings in the management account.
- C. Enable Amazon Inspector in every account and aggregate findings with AWS Security Hub.
- D. Build a pipeline that sends every object to Amazon Comprehend PII detection and stores the results in a central DynamoDB table.

<details><summary>Answer</summary>

**A.** Macie uses managed data identifiers to discover sensitive data in S3 and supports organization-wide management from a delegated administrator.

- B — GuardDuty detects threats and suspicious access patterns, not sensitive data inside objects.
- C — Inspector scans workloads for software vulnerabilities and network exposure, not S3 data contents.
- D — A custom Comprehend pipeline across 300 accounts requires significant development and operation.
</details>

---

### Q35. A media company wants to automatically tag uploaded photos and videos with detected objects, recognize well-known public figures, and flag unsafe content for human review. The company has no machine learning expertise. Which AWS service should a solutions architect recommend?
<!-- domain: performance -->
<!-- topic: 06-data-ml -->

- A. Amazon Textract
- B. Amazon Rekognition
- C. Amazon SageMaker with a custom-trained computer vision model
- D. Amazon Comprehend

<details><summary>Answer</summary>

**B.** Rekognition provides pre-trained APIs for label detection, celebrity recognition, and content moderation for both images and videos, with no ML expertise needed.

- A — Textract extracts text, forms, and tables from documents.
- C — A custom model requires ML expertise, training data, and ongoing model management.
- D — Comprehend analyzes text, not images or video.
</details>

---

### Q36. A company's development and test accounts run dozens of Amazon EC2 instances and Amazon RDS DB instances around the clock, but developers use them only from 08:00 to 19:00 on weekdays. Which solution reduces cost the MOST with little ongoing effort?
<!-- domain: cost -->
<!-- topic: 02-compute -->

- A. Purchase 3-year Reserved Instances for all development EC2 and RDS instances.
- B. Consolidate the workloads onto fewer, larger instances that run continuously.
- C. Move the development instances to Dedicated Hosts.
- D. Deploy the Instance Scheduler on AWS solution (or Amazon EventBridge Scheduler) to stop the EC2 and RDS instances outside working hours and start them each weekday morning.

<details><summary>Answer</summary>

**D.** Stopping instances for nights and weekends avoids paying for roughly two-thirds of the hours in a week, and scheduling automates it.

- A — Reserved Instances discount 24/7 usage, but these instances are needed only about a third of the time.
- B — Larger instances running continuously still pay for idle hours.
- C — Dedicated Hosts are more expensive and are meant for licensing or compliance needs.
</details>

---

### Q37. An Amazon EventBridge rule sends events to an AWS Lambda function. When the function is throttled for an extended period, some events are dropped after EventBridge exhausts its retries. The team needs to keep every event that could not be delivered so it can be reprocessed later. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 05-application-integration -->

- A. Increase the Lambda function's timeout and memory.
- B. Enable AWS CloudTrail data events for the Lambda function.
- C. Configure a retry policy and an Amazon SQS dead-letter queue on the rule's Lambda target.
- D. Change the event bus to an Amazon SNS FIFO topic.

<details><summary>Answer</summary>

**C.** EventBridge sends events that fail delivery after the target retry policy is exhausted to the target's SQS dead-letter queue, where they are kept for reprocessing.

- A — Timeout and memory do not address throttling-driven delivery failures or preserve dropped events.
- B — CloudTrail records API activity; it does not capture undelivered event payloads for reprocessing.
- D — Replacing EventBridge with SNS FIFO changes the architecture and does not by itself retain failed deliveries.
</details>

---

### Q38. A contact center stores recorded customer calls in Amazon S3. The company wants text transcripts for analytics, but compliance requires that personally identifiable information such as card numbers and names be removed from the transcripts before analysts can access them. Which solution meets these requirements with the **LEAST development effort**?
<!-- domain: secure -->
<!-- topic: 06-data-ml -->

- A. Use Amazon Polly to convert the recordings to text and mask PII with a custom Lambda function.
- B. Use Amazon Translate to convert the recordings into English transcripts with PII masking.
- C. Use Amazon Transcribe batch transcription jobs with automatic PII redaction enabled, and give analysts access only to the redacted output.
- D. Build an Amazon Lex bot that listens to each recording and stores only the detected intents.

<details><summary>Answer</summary>

**C.** Transcribe converts speech to text and can automatically redact PII in the transcript, so only redacted output needs to be shared.

- A — Polly converts text to speech, not speech to text.
- B — Translate translates text between languages; it does not transcribe audio.
- D — Lex is for building conversational interfaces, not transcribing recorded calls.
</details>

---

### Q39. A company runs microservices on Amazon EKS with managed node groups and the Cluster Autoscaler. New pods often stay pending for several minutes while nodes are added, and nodes are poorly sized for the pods. The company wants faster node provisioning, automatic selection of right-sized instance types, and use of Spot Instances where possible. What should a solutions architect recommend?
<!-- domain: performance -->
<!-- topic: 02-compute -->

- A. Configure the Kubernetes Horizontal Pod Autoscaler for every deployment.
- B. Increase the maximum size of each managed node group's Auto Scaling group.
- C. Install the Kubernetes Vertical Pod Autoscaler.
- D. Replace the Cluster Autoscaler with Karpenter and define NodePools that allow multiple instance types and both Spot and On-Demand capacity.

<details><summary>Answer</summary>

**D.** Karpenter watches pending pods and directly launches right-sized instances from a flexible set of types and purchase options, typically much faster than scaling node groups.

- A — HPA adds pod replicas but does not provision nodes for them.
- B — A larger maximum does not speed up provisioning or improve instance sizing.
- C — VPA adjusts pod resource requests; it does not provision nodes.
</details>

---

### Q40. A company exposes an Amazon API Gateway REST API backed by AWS Lambda to a small set of partner systems over the internet. Only partners holding client certificates issued by the company's private CA may call the API, the API must be protected against common web exploits, and the Lambda function's database credentials must not be stored in code or configuration. Which actions meet these requirements? (Choose three.)
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Configure a custom domain name for the API with mutual TLS enabled and a truststore in Amazon S3 that contains the private CA certificate.
- B. Enable CORS for all origins on every API method.
- C. Associate an AWS WAF web ACL with AWS managed rule groups with the API stage.
- D. Store the database password as a plaintext Lambda environment variable.
- E. Store the database credentials in AWS Secrets Manager and grant the Lambda execution role permission to retrieve the secret at runtime.
- F. Change the API endpoint type to private so that only partners can reach it.

<details><summary>Answer</summary>

**A, C and E.** Mutual TLS on a custom domain admits only clients with certificates from the trusted CA, AWS WAF protects the stage from common exploits, and Secrets Manager keeps credentials out of code and configuration.

- B — CORS controls browser cross-origin behavior and does not authenticate partners; allowing all origins weakens security.
- D — Plaintext environment variables expose the credentials in configuration.
- F — Private APIs are reachable only from VPCs through interface endpoints, so internet-based partners could not call them.
</details>

---

### Q41. An AWS Lambda function processes records from an Amazon Kinesis Data Streams stream. When a single corrupt record causes the function to throw an error, the whole shard stops progressing and the iterator age grows for hours. The team wants processing to continue while keeping information about failed records. What should a solutions architect configure?
<!-- domain: resilient -->
<!-- topic: 06-data-ml -->

- A. Increase the number of shards in the stream.
- B. Configure the event source mapping with bisect batch on function error, a maximum retry attempts value, and an on-failure destination such as an SQS queue.
- C. Increase the stream's retention period to 365 days.
- D. Switch the event source mapping to use enhanced fan-out.

<details><summary>Answer</summary>

**B.** Bisecting isolates the bad record, limited retries stop the shard from being blocked indefinitely, and the on-failure destination records the failed batch metadata for later investigation.

- A — More shards do not stop a poison record from blocking its shard.
- C — Longer retention just keeps the blocked data longer.
- D — Enhanced fan-out improves read throughput but does not handle failing records.
</details>

---

### Q42. Applications on Amazon EC2 send 5 TB of logs per month to Amazon CloudWatch Logs with retention set to "Never expire". Compliance requires keeping logs for 1 year, but logs older than 30 days are queried only a few times per year using SQL. Log storage costs keep rising. Which solution is **MOST cost-effective**?
<!-- domain: cost -->
<!-- topic: 08-management-governance -->

- A. Set CloudWatch Logs retention to 30 days, stream the logs to Amazon S3 through a subscription filter and Amazon Data Firehose, apply an S3 lifecycle policy that expires objects after 1 year, and query older logs with Amazon Athena.
- B. Keep the "Never expire" retention and create CloudWatch Logs Insights saved queries for the compliance team.
- C. Increase CloudWatch Logs retention to 10 years so that logs are never lost.
- D. Copy the logs to Amazon EBS volumes attached to a dedicated EC2 instance and delete them from CloudWatch Logs.

<details><summary>Answer</summary>

**A.** S3 storage is far cheaper than CloudWatch Logs storage for rarely accessed data, lifecycle rules enforce the 1-year requirement, and Athena provides SQL queries on demand.

- B — Keeping logs forever in CloudWatch Logs continues the cost growth and exceeds the requirement.
- C — Longer retention increases storage cost.
- D — EBS volumes and an EC2 instance cost more and add management, with no simple SQL querying.
</details>

---

### Q43. A company runs a self-managed Apache Kafka cluster on premises. It wants to move streaming workloads to AWS without managing brokers, partitions capacity, or storage, and existing Kafka producers and consumers must keep using Kafka client libraries with only configuration changes. Which solution meets these requirements?
<!-- domain: performance -->
<!-- topic: 06-data-ml -->

- A. Amazon Kinesis Data Streams in on-demand capacity mode
- B. Amazon MSK Serverless
- C. Amazon SQS FIFO queues
- D. Apache Kafka installed on Amazon EC2 instances in an Auto Scaling group

<details><summary>Answer</summary>

**B.** MSK Serverless is Kafka-compatible and automatically provisions and scales capacity, so clients only need connection and authentication configuration changes.

- A — Kinesis uses a different API, so producers and consumers would need code changes.
- C — SQS is not Kafka-compatible and has different semantics.
- D — Self-managed Kafka on EC2 keeps the broker management burden.
</details>

---

### Q44. An AWS Lambda function in account 111111111111 must read items from an Amazon DynamoDB table in account 222222222222. The security team requires temporary credentials and least privilege. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Create an IAM role in account 222222222222 with read permissions on the table and a trust policy that allows the Lambda execution role from account 111111111111 to assume it, and have the function call `sts:AssumeRole`.
- B. Create an IAM user in account 222222222222 with read permissions on the table and store the user's access keys in the Lambda environment variables.
- C. Create a VPC peering connection between the two accounts' VPCs and connect the function to the table through the peering connection.
- D. Share the DynamoDB table with account 111111111111 by using AWS Resource Access Manager.

<details><summary>Answer</summary>

**A.** Cross-account role assumption gives the function short-lived credentials limited to the permissions defined in the target account's role.

- B — Long-term access keys violate the temporary-credentials requirement.
- C — Network connectivity does not grant IAM authorization, and DynamoDB is accessed through its service endpoint.
- D — AWS RAM does not support sharing DynamoDB tables.
</details>

---

### Q45. An AWS Lambda function behind Amazon API Gateway calls a partner API that allows at most 50 requests per second. During traffic bursts the function scales out, the partner API returns throttling errors, and requests fail. Responses to the client can be delivered asynchronously. What should a solutions architect do to prevent these failures?
<!-- domain: resilient -->
<!-- topic: 05-application-integration -->

- A. Increase the function's memory so that each call completes faster.
- B. Configure provisioned concurrency of 1,000 on the function.
- C. Enable API Gateway caching for the POST method that receives the requests.
- D. Have API Gateway send requests to an Amazon SQS queue, and process the queue with a Lambda function whose event source mapping uses a maximum concurrency setting tuned to the partner limit.

<details><summary>Answer</summary>

**D.** The queue absorbs bursts durably, and capping consumer concurrency controls the call rate to the partner API so requests are processed instead of failing.

- A — Faster calls can actually increase the request rate to the partner API.
- B — More pre-warmed concurrency increases parallel calls and worsens throttling.
- C — API Gateway caching applies to GET methods by default and cannot meaningfully cache unique POST requests.
</details>

---

### Q46. A retail company wants to add a chat and voice assistant to its website and call center. The assistant must understand customer intents such as "track my order", collect required details like the order number, and call an AWS Lambda function to look up the status. The company has no ML expertise. Which service should a solutions architect use?
<!-- domain: performance -->
<!-- topic: 06-data-ml -->

- A. Amazon Polly
- B. Amazon Translate
- C. Amazon Lex
- D. Amazon Comprehend

<details><summary>Answer</summary>

**C.** Lex provides managed natural language understanding and speech recognition with intents, slots, and Lambda fulfillment for chat and voice bots.

- A — Polly converts text to lifelike speech but does not understand intents.
- B — Translate converts text between languages.
- D — Comprehend extracts insights such as sentiment and entities from text but does not run conversations.
</details>

---

### Q47. A company runs a provisioned Amazon Redshift cluster around the clock, but analysts query it only on weekdays during business hours with unpredictable load. About 70% of the stored data is historical and is queried only a few times per quarter. Which actions will reduce cost the MOST? (Choose two.)
<!-- domain: cost -->
<!-- topic: 04-databases -->

- A. Purchase Reserved Nodes for a larger provisioned cluster.
- B. Migrate the warehouse to Amazon Redshift Serverless so compute is billed only while queries run.
- C. Unload the historical data to Amazon S3 in Parquet format and query it with Amazon Redshift Spectrum when needed.
- D. Enable Concurrency Scaling on all workload management queues.
- E. Create a cross-Region snapshot copy schedule that runs every hour.

<details><summary>Answer</summary>

**B and C.** Redshift Serverless removes the cost of idle compute outside business hours, and moving rarely used data to S3 reduces warehouse storage while keeping it queryable through Spectrum.

- A — Reserved Nodes commit to 24/7 capacity, which is mostly idle here, and a larger cluster adds cost.
- D — Concurrency Scaling adds capacity (and potential cost); it does not reduce idle spend.
- E — Frequent cross-Region snapshots add storage and transfer costs.
</details>

---

### Q48. A company runs many applications in a shared Amazon EKS cluster. Each application's pods need different AWS permissions, and the security team requires that a pod receive only the permissions of its own application. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Grant all required permissions to the IAM role of the worker nodes.
- B. Store an access key for each application in a Kubernetes Secret and mount it into the pods.
- C. Create Kubernetes RBAC roles that grant each application's service account the required AWS actions.
- D. Use EKS Pod Identity (or IAM roles for service accounts) to associate a dedicated IAM role with each application's Kubernetes service account.

<details><summary>Answer</summary>

**D.** EKS Pod Identity and IRSA deliver temporary credentials for an IAM role to only the pods that use the associated service account.

- A — Node roles are shared by every pod on the node, violating least privilege.
- B — Long-term keys in Secrets must be rotated and can leak.
- C — Kubernetes RBAC controls access to the Kubernetes API, not to AWS services.
</details>

---

### Q49. A serverless application uses Amazon API Gateway regional endpoints, AWS Lambda, and Amazon DynamoDB global tables in `us-east-1`, with a deployed copy of the stack in `us-west-2`. The company wants traffic to fail over automatically to `us-west-2` if the primary Region becomes unhealthy. What should a solutions architect configure?
<!-- domain: resilient -->
<!-- topic: 01-vpc-networking -->

- A. Enable the Lambda functions' multi-AZ setting in `us-east-1`.
- B. Raise the reserved concurrency of the Lambda functions in `us-east-1`.
- C. Configure the same API Gateway custom domain name in both Regions and create Amazon Route 53 failover records with health checks that point to each Regional endpoint.
- D. Create an Amazon CloudFront distribution with the `us-east-1` API as its only origin.

<details><summary>Answer</summary>

**C.** Route 53 failover routing with health checks automatically directs clients to the secondary Region's API when the primary endpoint becomes unhealthy.

- A — Lambda already runs across multiple Availability Zones in a Region; there is no setting that adds Regional failover.
- B — Reserved concurrency does not help when the Region is unhealthy.
- D — A single origin provides no alternative Region to fail over to.
</details>

---

### Q50. An AWS Glue ETL job runs every hour and processes all files in an Amazon S3 prefix, although only a few new files arrive each hour. Job run times keep increasing as the prefix grows. Which change improves performance with the **least effort**?
<!-- domain: performance -->
<!-- topic: 06-data-ml -->

- A. Enable AWS Glue job bookmarks so each run processes only data that was not processed previously.
- B. Double the number of DPUs allocated to the job.
- C. Schedule an AWS Glue crawler to run every 10 minutes on the prefix.
- D. Change the job to use the Flex execution class.

<details><summary>Answer</summary>

**A.** Job bookmarks track previously processed data so each run reads only new files, keeping run times short as the dataset grows.

- B — More DPUs can shorten runs temporarily but the job still reprocesses everything and costs more.
- C — Crawlers update the Data Catalog; they do not change what the job processes.
- D — Flex reduces cost for non-urgent jobs and can make start times longer, not faster.
</details>

---

### Q51. A company must give an external auditing firm read-only access to one Amazon S3 bucket. The firm uses its own AWS account and a SaaS tool that assumes roles in many customers' accounts. The company wants no long-term credentials shared and wants to prevent the confused deputy problem. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Create an IAM user with read-only access to the bucket and send the access keys to the firm.
- B. Create an IAM role with read-only access to the bucket whose trust policy allows the firm's account and requires a unique `sts:ExternalId` condition.
- C. Make the bucket publicly readable for the duration of the audit.
- D. Generate S3 presigned URLs valid for 7 days for every object and email them to the firm.

<details><summary>Answer</summary>

**B.** A cross-account role provides temporary credentials, and a customer-specific external ID ensures that the firm's tool can assume the role only on behalf of this customer.

- A — Long-term access keys violate the requirement and must be rotated and revoked manually.
- C — Public access exposes the data to everyone.
- D — Presigned URLs for every object are hard to manage, cover only existing objects, and are bearer tokens anyone can use.
</details>

---

### Q52. A company hosts a CPU-based machine learning model on an Amazon SageMaker real-time endpoint that runs 24/7 on an `ml.m5.xlarge` instance. The endpoint is idle more than 90% of the day, receives small payloads, must return a synchronous response, and clients can tolerate a few extra seconds of latency after idle periods. Which option is **MOST cost-effective**?
<!-- domain: cost -->
<!-- topic: 06-data-ml -->

- A. Deploy the model to a SageMaker Serverless Inference endpoint.
- B. Replace the endpoint with nightly SageMaker batch transform jobs.
- C. Move the endpoint to a larger instance and enable multi-AZ deployment.
- D. Keep the real-time endpoint and purchase a 3-year SageMaker Savings Plan.

<details><summary>Answer</summary>

**A.** Serverless Inference scales to zero and bills only for compute used per request, which suits CPU models with long idle periods that can tolerate cold starts.

- B — Batch transform cannot return synchronous responses to individual requests.
- C — A larger instance increases cost without addressing idle time.
- D — A Savings Plan discounts the rate but still pays for an instance that is idle most of the day.
</details>

---

### Q53. An application writes orders to an Amazon DynamoDB table and then synchronously calls a notification service. When the notification service is down, the whole request fails even though the order could be saved. The company wants order writes to succeed independently, and every order change must eventually be processed in order per item, with minimal changes to the writer. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Add a DynamoDB Accelerator (DAX) cluster and send notifications from the cache.
- B. Enable Time to Live (TTL) on the table and send notifications when items expire.
- C. Convert the table to a global table and send notifications from the replica Region.
- D. Enable DynamoDB Streams on the table and process the stream with an AWS Lambda function that calls the notification service with retries and an on-failure destination; remove the synchronous call from the writer.

<details><summary>Answer</summary>

**D.** DynamoDB Streams captures every item change in order per item, so the writer only saves the order while a Lambda consumer asynchronously handles notifications with retries.

- A — DAX is a read cache and does not emit change events.
- B — TTL deletes expired items; it does not react to new orders.
- C — Global tables replicate data across Regions but do not decouple the notification call.
</details>

---

### Q54. Producers on Amazon EC2 instances in private subnets send sensitive telemetry to an Amazon Kinesis Data Streams stream. Security requires that the data be encrypted at rest with a key the company manages and that producer traffic never traverse the internet. Which actions meet these requirements? (Choose two.)
<!-- domain: secure -->
<!-- topic: 06-data-ml -->

- A. Enable S3 Transfer Acceleration for the producers.
- B. Attach an internet gateway and send data to the public Kinesis endpoint over HTTPS.
- C. Create a gateway VPC endpoint for Kinesis Data Streams.
- D. Enable server-side encryption on the stream with an AWS KMS customer managed key.
- E. Create an interface VPC endpoint for Kinesis Data Streams in the producers' subnets.

<details><summary>Answer</summary>

**D and E.** Kinesis server-side encryption with a customer managed KMS key protects data at rest, and an interface VPC endpoint keeps producer traffic on the AWS network.

- A — Transfer Acceleration is an S3 feature and is unrelated to Kinesis.
- B — Using an internet gateway sends traffic over the internet path that is prohibited.
- C — Gateway endpoints exist only for Amazon S3 and DynamoDB.
</details>

---

### Q55. An insurance company receives thousands of scanned claim forms per day as PDFs. It needs to extract key-value pairs such as policy number and claim amount, as well as tables of damaged items, into structured data at scale without building ML models. Which solution should a solutions architect recommend?
<!-- domain: performance -->
<!-- topic: 06-data-ml -->

- A. Use Amazon Rekognition text detection on each page.
- B. Use Amazon Comprehend custom entity recognition on the PDF files.
- C. Use Amazon Textract asynchronous document analysis with the forms and tables features.
- D. Use Amazon Transcribe to convert the documents into text.

<details><summary>Answer</summary>

**C.** Textract extracts printed and handwritten text along with the structure of forms (key-value pairs) and tables, and its asynchronous APIs handle multipage PDFs at scale.

- A — Rekognition detects text in images but does not understand form or table structure.
- B — Comprehend analyzes text that has already been extracted; it does not read scanned documents' layout.
- D — Transcribe converts speech to text, not documents.
</details>

---

### Q56. A company stores irreplaceable design files in an Amazon S3 bucket in `eu-west-1`. It must be able to recover files that are accidentally deleted or overwritten, and must still be able to access the data if the entire Region becomes unavailable. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. Move the objects to S3 One Zone-IA and enable MFA delete.
- B. Enable S3 Versioning and configure S3 Cross-Region Replication to a bucket in another Region.
- C. Add a lifecycle rule that transitions objects to S3 Glacier Flexible Retrieval after 30 days.
- D. Enable MFA delete on the bucket without enabling replication.

<details><summary>Answer</summary>

**B.** Versioning keeps prior versions so deleted or overwritten files can be recovered, and Cross-Region Replication keeps a copy available in another Region.

- A — One Zone-IA reduces resilience by storing data in a single Availability Zone.
- C — Transitioning to Glacier does not protect against deletion or provide a copy in another Region.
- D — MFA delete makes deletion harder but provides no Regional redundancy.
</details>

---

### Q57. Amazon EC2 instances in private subnets download and upload several hundred terabytes per month to Amazon S3 buckets in the same Region through a NAT gateway. The NAT gateway data processing charges are a large part of the bill. Which change is **MOST cost-effective**?
<!-- domain: cost -->
<!-- topic: 01-vpc-networking -->

- A. Replace the NAT gateway with a larger NAT gateway in another Availability Zone.
- B. Create an interface VPC endpoint for Amazon S3 and update the application to use it.
- C. Create a gateway VPC endpoint for Amazon S3 and add it to the private subnets' route tables.
- D. Replace the NAT gateway with a NAT instance on a large EC2 instance.

<details><summary>Answer</summary>

**C.** A gateway endpoint routes S3 traffic privately with no hourly or data processing charges, eliminating the NAT gateway charges for that traffic.

- A — NAT gateways have no sizes, and moving it does not remove per-GB processing charges.
- B — Interface endpoints remove NAT charges but add hourly and per-GB fees, so they cost more than a free gateway endpoint for in-Region access.
- D — A NAT instance adds management and still routes S3 traffic through an instance that must be sized for the throughput.
</details>

---

### Q58. A security team wants to be alerted when an Amazon EC2 instance communicates with known cryptocurrency-mining or command-and-control IP addresses, or when credentials are used from unusual locations. The team wants a managed service that requires no agents or log pipelines to build. Which service should they enable?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Amazon GuardDuty
- B. Amazon Inspector
- C. Amazon Macie
- D. AWS Trusted Advisor

<details><summary>Answer</summary>

**A.** GuardDuty continuously analyzes VPC Flow Logs, DNS logs, and CloudTrail events with threat intelligence and anomaly detection to find compromised instances and credentials.

- B — Inspector finds software vulnerabilities and unintended network exposure, not active threats.
- C — Macie discovers sensitive data in Amazon S3.
- D — Trusted Advisor checks for best-practice issues, not real-time threats.
</details>

---

### Q59. A team is building a new JSON API backed by AWS Lambda. Clients authenticate with JWTs issued by an OpenID Connect provider. The API does not need API keys, usage plans, request validation, or caching, and the team wants the lowest latency and lowest per-request cost from the API layer. Which solution should a solutions architect choose?
<!-- domain: performance -->
<!-- topic: 05-application-integration -->

- A. An Amazon API Gateway REST API with an edge-optimized endpoint and a Lambda authorizer.
- B. An Amazon API Gateway HTTP API with a built-in JWT authorizer.
- C. An AWS AppSync GraphQL API with OpenID Connect authorization.
- D. A Network Load Balancer with the Lambda function registered as a target.

<details><summary>Answer</summary>

**B.** HTTP APIs are designed for low-latency, lower-cost Lambda and HTTP proxy integrations and validate JWTs natively without custom authorizer code.

- A — REST APIs offer more features but cost more per request, and a Lambda authorizer adds latency and code.
- C — AppSync provides GraphQL, not the JSON REST-style API the team is building.
- D — Network Load Balancers cannot use Lambda functions as targets.
</details>

---

### Q60. An order fulfillment process must wait for a warehouse manager's approval, which can take up to 30 days, before continuing with shipping steps. The process must resume reliably after failures and each step must run exactly once. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 05-application-integration -->

- A. An AWS Step Functions Express workflow that waits in a `Wait` state for the approval.
- B. A single AWS Lambda function that polls a database until the approval is recorded.
- C. An Amazon SQS delay queue that holds each order until the approval arrives.
- D. An AWS Step Functions Standard workflow that uses a task token (`.waitForTaskToken`) and resumes when the approval system calls `SendTaskSuccess`.

<details><summary>Answer</summary>

**D.** Standard workflows run for up to one year with exactly-once step execution, and the callback pattern pauses the workflow until the approval returns the task token.

- A — Express workflows run for at most 5 minutes and provide at-least-once execution.
- B — Lambda functions time out after 15 minutes.
- C — SQS delay queues can delay messages for at most 15 minutes.
</details>

---

### Q61. A healthcare application stores protected health information in an Amazon DynamoDB table and an Amazon S3 bucket. Auditors require that the DynamoDB table be encrypted at rest with a key the company controls, and that every request to the S3 bucket use encryption in transit. Which actions meet these requirements? (Choose two.)
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Configure the DynamoDB table to use an AWS KMS customer managed key for encryption at rest.
- B. Enable DynamoDB Streams on the table.
- C. Attach a security group to the S3 bucket that allows only port 443.
- D. Enable S3 Transfer Acceleration on the bucket.
- E. Add an S3 bucket policy that denies all actions when `aws:SecureTransport` is `false`.

<details><summary>Answer</summary>

**A and E.** DynamoDB supports encryption at rest with a customer managed KMS key, and a bucket policy denying requests that do not use TLS enforces encryption in transit for S3.

- B — Streams capture item changes and do not affect encryption.
- C — Security groups cannot be attached to S3 buckets.
- D — Transfer Acceleration speeds transfers but does not enforce TLS.
</details>

---

### Q62. A company runs steady compute usage across Amazon EC2 instances in several Regions and instance families, plus AWS Fargate tasks and AWS Lambda functions. Over the next 3 years it plans to move EC2 workloads to newer Graviton-based instance families. Which purchasing option provides significant savings with the MOST flexibility?
<!-- domain: cost -->
<!-- topic: 02-compute -->

- A. Standard Reserved Instances for the current instance types in each Region.
- B. EC2 Instance Savings Plans for each current instance family.
- C. Spot Instances for all EC2, Fargate, and Lambda workloads.
- D. Compute Savings Plans.

<details><summary>Answer</summary>

**D.** Compute Savings Plans apply automatically across instance families, sizes, Regions, and operating systems, and also cover Fargate and Lambda usage.

- A — Standard Reserved Instances are tied to specific instance attributes and do not cover Fargate or Lambda.
- B — EC2 Instance Savings Plans are locked to one instance family in one Region and do not cover Fargate or Lambda.
- C — Spot is unsuitable for steady workloads that cannot be interrupted, and Lambda has no Spot option.
</details>

---

### Q63. Business users want interactive dashboards on sales data stored in Amazon Redshift and Amazon S3. Hundreds of users will open the dashboards each morning, and dashboard interactions must respond in under a second without adding load to the warehouse for every click. The company wants a fully managed, serverless BI service. What should a solutions architect recommend?
<!-- domain: performance -->
<!-- topic: 06-data-ml -->

- A. Run a third-party BI server on a large Amazon EC2 instance that queries Redshift directly.
- B. Amazon QuickSight dashboards with datasets imported into SPICE and refreshed on a schedule.
- C. The Amazon Redshift query editor shared with all business users.
- D. OpenSearch Dashboards connected to an Amazon OpenSearch Service domain loaded with the sales data.

<details><summary>Answer</summary>

**B.** QuickSight is a serverless BI service, and its in-memory SPICE engine serves fast interactive dashboards without querying the warehouse on every interaction.

- A — A self-managed BI server adds operations and still sends each interaction to Redshift.
- C — The query editor is a SQL tool for analysts, not an interactive dashboard service for business users.
- D — Loading sales data into OpenSearch adds a pipeline and is designed for search and log analytics rather than BI dashboards.
</details>

---

### Q64. A deployment bug ran a script that overwrote thousands of items in a production Amazon DynamoDB table with incorrect values. The company wants to be able to restore a table to its exact state at any second within the past several weeks in the future. What should a solutions architect enable?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. DynamoDB point-in-time recovery (PITR) with a recovery period of up to 35 days.
- B. Daily on-demand backups scheduled with AWS Backup.
- C. DynamoDB Streams with a Lambda function that writes every change to Amazon S3.
- D. DynamoDB global tables with a replica in another Region.

<details><summary>Answer</summary>

**A.** PITR continuously backs up the table and can restore it to any second within the configured recovery period of up to 35 days.

- B — Daily backups can restore only to the backup times, not to any second.
- C — A custom change log requires building and testing restore logic and is not a managed restore capability.
- D — Global tables replicate bad writes to every replica immediately.
</details>

---

### Q65. A company stores container images in Amazon ECR and deploys them to Amazon ECS. The security team requires that images be scanned for vulnerabilities in both operating system packages and programming language packages, and automatically rescanned when new CVEs are published, with the **LEAST operational overhead**. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Enable ECR basic scanning with scan on push for every repository.
- B. Enable Amazon GuardDuty Runtime Monitoring for the ECS clusters.
- C. Enable Amazon Inspector enhanced scanning for Amazon ECR with continuous scanning.
- D. Enable Amazon Macie on the S3 buckets that back the ECR repositories.

<details><summary>Answer</summary>

**C.** Amazon Inspector enhanced scanning finds OS and programming language package vulnerabilities and continuously rescans images when new vulnerabilities are published.

- A — Basic scanning covers OS packages and scans only on push or on demand, not continuously.
- B — GuardDuty Runtime Monitoring detects runtime threats, not image vulnerabilities.
- D — Macie finds sensitive data in S3, and ECR storage is not exposed as customer S3 buckets.
</details>

---
