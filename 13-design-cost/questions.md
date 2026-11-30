# 13 — Designing for Cost Optimization: practice questions

> Format: question → options → correct answer with why the others are wrong.
> Try to answer first, then expand the answer.

---

### Q1. A company runs a steady 24/7 EC2 workload. Over the next three years it plans to change instance families, move some services to another Region, and migrate parts to Fargate and Lambda. Which purchase option gives the largest savings while keeping that flexibility?

- A. Standard Reserved Instances for 3 years
- B. EC2 Instance Savings Plan for 3 years
- C. Compute Savings Plan for 3 years
- D. Spot Instances

<details><summary>Answer</summary>

**C.** A **Compute Savings Plan** applies across instance families, sizes, Regions, OS, and also to **Fargate and Lambda**.

- A — locked to an instance family and Region; doesn't cover Fargate/Lambda.
- B — locked to one family in one Region; EC2 only.
- D — interruptible; not for a steady production workload.
</details>

---

### Q2. A media company runs nightly video transcoding jobs. Jobs checkpoint progress, can be restarted, and only need to finish by the next morning. What is the most cost-effective compute choice?

- A. Spot Instances via an EC2 Fleet with the price-capacity-optimized allocation strategy across several instance types
- B. On-Demand Instances in an Auto Scaling group
- C. A 3-year Standard Reserved Instance
- D. Dedicated Hosts

<details><summary>Answer</summary>

**A.** Fault-tolerant, time-flexible batch work is the classic **Spot** use case (up to 90% off). Diversifying instance types with **price-capacity-optimized** lowers interruption risk.

- B — works, but costs far more.
- C — a commitment for a job that runs only a few hours a day.
- D — most expensive; only for licensing/compliance.
</details>

---

### Q3. Finance added a `CostCenter` tag to all resources two weeks ago, but cannot group costs by it in Cost Explorer. What must be done?

- A. Enable AWS Config to record the tag
- B. Create a tag policy in AWS Organizations
- C. Enable the Cost and Usage Report
- D. Activate `CostCenter` as a user-defined cost allocation tag in the Billing console of the management account

<details><summary>Answer</summary>

**D.** User-defined tags appear in billing tools only after they are **activated as cost allocation tags**. Data is not retroactive.

- A — Config tracks configuration, not billing dimensions.
- B — standardizes tag values but doesn't activate them for billing.
- C — CUR also needs the tag activated to include it as a column.
</details>

---

### Q4. A team wants an email alert when **forecasted** monthly spend for a dev account exceeds $5,000, and to automatically attach a restrictive IAM policy that blocks new EC2 launches when actual spend hits the limit. What should they use?

- A. Cost Anomaly Detection
- B. AWS Budgets with an alert on forecasted cost and a budget action
- C. A CloudWatch billing alarm only
- D. Trusted Advisor cost checks

<details><summary>Answer</summary>

**B.** **AWS Budgets** alerts on actual or forecasted spend and **budget actions** can apply an IAM policy or SCP, or stop EC2/RDS instances.

- A — ML-based spike detection; no fixed-threshold restriction actions.
- C — alarms on actual estimated charges; cannot apply IAM policies by itself.
- D — recommends idle-resource cleanup; no budget enforcement.
</details>

---

### Q5. EC2 instances in private subnets upload several TB per day to S3 in the same Region through a NAT Gateway. The NAT Gateway data processing charges are high. What is the cheapest fix?

- A. Replace the NAT Gateway with a NAT instance
- B. Add an S3 gateway VPC endpoint and update the private route tables
- C. Move the instances to public subnets with Elastic IPs
- D. Add an S3 interface endpoint in every AZ

<details><summary>Answer</summary>

**B.** **Gateway endpoints** for S3 and DynamoDB are **free** and keep traffic off the NAT Gateway.

- A — avoids the per-GB processing fee but adds instance cost, patching, and HA burden; the gateway endpoint is free and managed.
- C — exposes instances and adds public IPv4 charges.
- D — works but has hourly and per-GB charges; gateway endpoint is free.
</details>

---

### Q6. Application logs in S3 are read often for 30 days, rarely until day 90, then must be kept for 7 years for compliance with retrieval within 48 hours being acceptable. What is the most cost-effective lifecycle?

- A. Keep everything in S3 Standard and delete after 7 years
- B. Store directly in S3 One Zone-IA and delete after 7 years
- C. Standard → Standard-IA at 30 days → Glacier Deep Archive at 90 days → expire at 7 years
- D. Standard → Glacier Instant Retrieval at 1 day → expire at 7 years

<details><summary>Answer</summary>

**C.** Match the class to the access pattern: Standard while hot, **Standard-IA** for rare access, **Deep Archive** (12–48 h retrieval, cheapest) for long-term retention, then **expire**.

- A — paying Standard prices for 7 years.
- B — frequent reads in the first 30 days incur retrieval fees; one AZ for compliance data is risky.
- D — Glacier IR costs more than Deep Archive for 7-year cold data, and frequent early reads pay retrieval fees.
</details>

---

### Q7. A data lake bucket holds millions of large objects with unpredictable access: some go cold for months, then become hot again. The team wants to cut storage cost without retrieval fees or lifecycle tuning. What should they use?

- A. S3 Intelligent-Tiering
- B. S3 Standard-IA
- C. S3 Glacier Flexible Retrieval
- D. A lifecycle rule to One Zone-IA after 30 days

<details><summary>Answer</summary>

**A.** **Intelligent-Tiering** moves objects between access tiers automatically based on access, with **no retrieval fees** (small per-object monitoring fee).

- B — retrieval fees when data turns hot again.
- C — retrieval takes minutes to hours and costs per GB.
- D — fixed rule ignores real access; retrieval fees; single AZ.
</details>

---

### Q8. A company has hundreds of gp2 EBS volumes. They want lower storage cost without changing performance and without downtime. What should they do?

- A. Convert them to io2
- B. Snapshot each volume and restore as sc1
- C. Move the data to EFS
- D. Modify the volumes to gp3 using Elastic Volumes

<details><summary>Answer</summary>

**D.** **gp3** is up to ~20% cheaper per GB than gp2, has a 3,000 IOPS / 125 MB/s baseline independent of size, and the change is done **in place, online**.

- A — Provisioned IOPS is more expensive.
- B — sc1 is cold HDD; performance drops and needs restore/cutover.
- C — EFS costs more per GB than EBS and requires app changes.
</details>

---

### Q9. A development RDS PostgreSQL instance and five EC2 instances are used only 8 hours on weekdays. What is the most cost-effective approach with minimal operational effort?

- A. Buy Reserved Instances for all of them
- B. Enable Multi-AZ so the standby can be used for development
- C. Use Instance Scheduler on AWS (or EventBridge + Lambda) to stop them outside business hours
- D. Take a snapshot every evening, delete the DB and instances, and rebuild each morning by hand

<details><summary>Answer</summary>

**C.** Stopping resources ~75% of the week removes compute charges (storage still billed). RDS can stay stopped up to **7 days**, and a schedule handles restarts.

- A — RIs bill 24/7 whether used or not.
- B — doubles DB cost; the standby isn't readable.
- D — saves money but adds heavy manual effort and risk.
</details>

---

### Q10. A DynamoDB table in on-demand mode has had steady, predictable traffic with a gentle daily curve for a year. How can the team reduce cost?

- A. Switch to provisioned capacity with auto scaling and buy reserved capacity for the baseline
- B. Add DAX in front of the table
- C. Enable DynamoDB Global Tables
- D. Switch to the Standard-IA table class

<details><summary>Answer</summary>

**A.** For predictable traffic, **provisioned + auto scaling** is cheaper than on-demand, and **reserved capacity** discounts the steady baseline.

- B — adds cost; only helps read-heavy hot-key workloads.
- C — multi-Region replication increases cost.
- D — lowers storage price but raises request price; this table is throughput-driven.
</details>

---

### Q11. A DynamoDB table stores years of order history. Storage is 80% of the table's cost, and old items are read rarely. What is the simplest cost reduction?

- A. Switch to on-demand capacity mode
- B. Add a GSI on the order date
- C. Enable DynamoDB Streams and archive items with Lambda
- D. Change the table class to DynamoDB Standard-IA

<details><summary>Answer</summary>

**D.** The **Standard-IA table class** has a much lower storage price with higher request prices — ideal for storage-dominated, rarely read tables. No code changes.

- A — affects throughput pricing, not storage.
- B — adds storage and write cost.
- C — works, but adds code and operations; D is simpler.
</details>

---

### Q12. A company with 40 accounts wants to be notified automatically when any service's spend deviates from its normal pattern, without defining fixed thresholds per service. What should they use?

- A. AWS Budgets per service per account
- B. AWS Cost Anomaly Detection with monitors and SNS alerts
- C. Cost Explorer daily reports
- D. Trusted Advisor

<details><summary>Answer</summary>

**B.** **Cost Anomaly Detection** uses ML to learn spend patterns and alert on anomalies — no thresholds to maintain.

- A — needs fixed thresholds and many budgets.
- C — manual analysis, no automatic detection.
- D — finds idle resources, not spend anomalies.
</details>

---

### Q13. A global audience downloads large static files directly from an S3 bucket in us-east-1. Data transfer out is the largest line on the bill and users far away see slow downloads. What should the architect do?

- A. Enable S3 Transfer Acceleration
- B. Replicate the bucket to every Region with CRR
- C. Put Amazon CloudFront in front of the bucket with origin access control
- D. Use AWS Global Accelerator in front of S3

<details><summary>Answer</summary>

**C.** **CloudFront** caches at edge locations; S3 → CloudFront transfer is **free** and edge delivery is typically cheaper than S3 internet egress, while improving latency.

- A — speeds up long-distance **uploads**, at extra cost.
- B — multiplies storage and replication transfer costs.
- D — adds fixed and per-GB premium fees; no caching.
</details>

---

### Q14. Analysts query 50 TB of CSV logs in S3 with Athena. Most queries filter by date and use a few columns, but costs are high. What reduces cost the most?

- A. Convert the data to compressed Parquet and partition it by date
- B. Load the data into an RDS instance
- C. Increase the Athena workgroup query timeout
- D. Move the data to S3 Glacier Instant Retrieval

<details><summary>Answer</summary>

**A.** Athena bills **per data scanned**. **Columnar Parquet** reads only needed columns, **compression** shrinks bytes, and **partitions** skip irrelevant dates.

- B — expensive and not designed for 50 TB analytics.
- C — doesn't reduce data scanned.
- D — adds retrieval fees; doesn't reduce scanned bytes.
</details>

---

### Q15. An Amazon EMR cluster runs on On-Demand Instances for a daily Spark job that can tolerate losing some workers. How can the team cut cost without risking HDFS data loss?

- A. Run the primary, core, and task nodes all on Spot
- B. Move the job to a larger single On-Demand instance
- C. Buy Dedicated Hosts for the cluster
- D. Keep primary and core nodes On-Demand and add task nodes on Spot

<details><summary>Answer</summary>

**D.** **Task nodes** hold no HDFS data, so Spot interruptions only lose compute. Primary and core nodes stay On-Demand (or covered by RIs/SP).

- A — losing the primary or core nodes can kill the cluster or lose HDFS data.
- B — loses parallelism and still pays On-Demand.
- C — most expensive option; no benefit here.
</details>

---

### Q16. Which TWO tools provide EC2 rightsizing recommendations based on utilization? (Choose two.)

- A. AWS Budgets
- B. AWS Compute Optimizer
- C. AWS Pricing Calculator
- D. AWS Cost and Usage Report
- E. Cost Explorer rightsizing recommendations

<details><summary>Answer</summary>

**B and E.** **Compute Optimizer** (ML over CloudWatch metrics) and **Cost Explorer rightsizing recommendations** both suggest downsizing or terminating underutilized instances.

- A — tracks spend against thresholds.
- C — estimates cost for planned architectures.
- D — raw billing data, no recommendations.
</details>

---

### Q17. A company uses AWS Organizations. Developers in sandbox accounts keep launching very large GPU instances. Management wants to prevent this across all sandbox accounts, regardless of IAM permissions inside them. What should they do?

- A. Tag all sandbox instances and review them weekly in Cost Explorer
- B. Attach an SCP to the sandbox OU that denies `ec2:RunInstances` unless `ec2:InstanceType` is in an approved list
- C. Enable Trusted Advisor in each account
- D. Create a Cost Anomaly Detection monitor

<details><summary>Answer</summary>

**B.** **SCPs** set the maximum permissions for every principal in member accounts, so a deny with an `ec2:InstanceType` condition is a preventive guardrail.

- A — detective and manual; doesn't prevent launches.
- C — recommendations only.
- D — alerts after money is spent.
</details>

---

### Q18. An internal API receives a few thousand requests per day in short bursts. It runs on two m5.large EC2 instances behind an ALB, averaging 3% CPU. What is the most cost-effective redesign?

- A. Buy a Compute Savings Plan for the two instances
- B. Replace the instances with Spot Instances
- C. Move the API to AWS Lambda behind Amazon API Gateway
- D. Move the instances to Dedicated Instances

<details><summary>Answer</summary>

**C.** **Lambda** bills per request and compute duration with **no idle cost** — ideal for low, bursty traffic. Also removes server management.

- A — discounts but still pays for mostly idle instances 24/7 (plus the ALB).
- B — cheaper per hour but still idle, and interruptions hurt an API.
- D — more expensive.
</details>

---

### Q19. A web application needs 6 instances 24/7 and up to 20 during unpredictable daytime peaks. Requests are stateless. What is the most cost-effective design?

- A. Cover the 6-instance baseline with a Savings Plan or RIs and let an Auto Scaling group add On-Demand and Spot instances for peaks
- B. Buy RIs for 20 instances
- C. Run all 20 instances on Spot
- D. Run 20 On-Demand instances at all times

<details><summary>Answer</summary>

**A.** Commit only to the **steady baseline**; scale the variable part with **Auto Scaling** using a mix of On-Demand and Spot.

- B — pays for 14 mostly idle instances.
- C — a Spot reclamation could take down the whole baseline.
- D — pays peak capacity 24/7 at full price.
</details>

---

### Q20. A Redshift provisioned cluster is used only by analysts during business hours on weekdays, with unpredictable query volume. How can costs be reduced with minimal changes?

- A. Add more compute nodes
- B. Buy a 3-year Redshift reserved node
- C. Migrate the warehouse to RDS MySQL
- D. Pause the cluster outside business hours, or move to Redshift Serverless

<details><summary>Answer</summary>

**D.** **Pause/resume** stops compute billing (storage still billed); **Redshift Serverless** charges only while queries run.

- A — increases cost.
- B — commits to 24/7 pricing for a part-time workload.
- C — wrong engine for analytics, major migration.
</details>

---

### Q21. A company is migrating Windows Server and SQL Server workloads and wants to reuse existing per-socket and per-core licenses (BYOL). What is the most cost-effective EC2 option that supports this?

- A. Dedicated Hosts
- B. Dedicated Instances
- C. Spot Instances
- D. On-Demand shared-tenancy instances with license-included AMIs

<details><summary>Answer</summary>

**A.** **Dedicated Hosts** give visibility into sockets and physical cores, needed for per-socket/per-core **BYOL**.

- B — single-tenant hardware but no socket/core visibility.
- C — interruptible; licensing issue remains.
- D — pays for licenses again instead of reusing them.
</details>

---

### Q22. A research institute publishes a 200 TB dataset in S3 for external partners. Data transfer costs from partner downloads are high, and partners have agreed to pay for their own access. What should the institute configure?

- A. Move the data to S3 Glacier Deep Archive
- B. Enable S3 Requester Pays on the bucket
- C. Put CloudFront in front of the bucket
- D. Create presigned URLs for each partner

<details><summary>Answer</summary>

**B.** With **Requester Pays**, the requester's account pays request and data transfer costs; the owner pays storage only.

- A — partners cannot download instantly, and retrieval fees go to the owner.
- C — lowers egress price but the institute still pays.
- D — controls access, not who pays.
</details>

---

### Q23. The finance team needs hourly, line-item billing data for all accounts, including resource IDs and cost allocation tags, and wants to query it with SQL and build dashboards. What should be set up?

- A. Cost Explorer monthly reports exported as CSV
- B. Cost and Usage Report (Data Exports) delivered to S3, queried with Athena and visualized in QuickSight
- C. AWS Budgets reports
- D. CloudTrail logs in S3 queried with Athena

<details><summary>Answer</summary>

**B.** The **CUR / Data Exports** is the most granular billing dataset (hourly, resource-level, tags) and integrates with **Athena** and **QuickSight**.

- A — aggregated, not line-item.
- C — tracks budget status only.
- D — API activity, not costs.
</details>

---

### Q24. An S3 bucket with versioning enabled keeps growing in cost. Storage Lens shows large amounts of noncurrent versions and incomplete multipart uploads. Which TWO lifecycle actions reduce cost? (Choose two.)

- A. Abort incomplete multipart uploads after 7 days
- B. Enable S3 Transfer Acceleration
- C. Suspend versioning to delete existing old versions
- D. Expire noncurrent versions after 30 days
- E. Enable S3 Object Lock in compliance mode

<details><summary>Answer</summary>

**A and D.** Incomplete multipart upload parts and noncurrent versions are billed as storage. Lifecycle rules **abort MPUs** and **expire noncurrent versions**.

- B — speeds uploads at extra cost.
- C — suspending versioning does not delete existing versions.
- E — prevents deletion, increasing retained storage.
</details>

---

### Q25. An order-processing fleet of 30 EC2 instances is sized for a peak that lasts 1 hour per day; the rest of the day it is mostly idle. Orders can be processed a few minutes late. What redesign lowers cost?

- A. Buy Reserved Instances for 30 instances
- B. Use bigger instances so fewer are needed
- C. Put orders on an SQS queue and scale a smaller worker Auto Scaling group on queue backlog per instance
- D. Add an ElastiCache cluster in front of the workers

<details><summary>Answer</summary>

**C.** **SQS buffering** smooths the peak (manage demand), and **scaling on backlog** (dynamic supply) means far fewer instances most of the day.

- A — locks in payment for peak capacity 24/7.
- B — still sized for peak.
- D — caching doesn't help a write/processing workload.
</details>

---

### Q26. Compliance requires keeping monthly EBS snapshots for 1 year. They are almost never restored, and a restore that takes a day or more is acceptable. Which option is most cost-effective?

- A. Keep them in the standard EBS snapshot tier
- B. Copy them to another Region
- C. Create AMIs from each snapshot
- D. Move them to the EBS Snapshots Archive tier, automated with Data Lifecycle Manager

<details><summary>Answer</summary>

**D.** **EBS Snapshots Archive** is up to 75% cheaper (90-day minimum, 24–72 h restore). **DLM** can create, archive, and delete snapshots on a schedule.

- A — standard tier costs more for rarely used snapshots.
- B — doubles storage and adds transfer cost.
- C — AMIs still reference standard-tier snapshots; no savings.
</details>

---

### Q27. A company runs a steady baseline of compute across EC2, AWS Fargate, and AWS Lambda, and often moves workloads between them and between Regions. It wants the largest commitment-based discount that covers all three. What should it buy?

- A. EC2 Instance Savings Plans
- B. Compute Savings Plans
- C. Standard Reserved Instances
- D. Convertible Reserved Instances

<details><summary>Answer</summary>

**B.** **Compute Savings Plans** apply automatically to EC2 (any family, size, OS, or Region), Fargate, and Lambda in exchange for a $/hour commitment.

- A — EC2 only, and limited to one instance family in one Region.
- C, D — EC2 only; they do not cover Fargate or Lambda.
</details>

---

### Q28. A stateless batch workload runs on Spot Instances and is interrupted too often because it requests only `c5.2xlarge` in one AZ. What change best reduces interruptions while keeping Spot savings?

- A. Switch all instances to On-Demand
- B. Use the lowest-price allocation strategy with a single instance type
- C. Diversify across several instance types and AZs and use the price-capacity-optimized allocation strategy
- D. Set a maximum Spot price equal to the On-Demand price

<details><summary>Answer</summary>

**C.** **Diversifying** across instance types and AZs gives access to more Spot capacity pools, and **price-capacity-optimized** chooses pools with low interruption risk at low prices.

- A — removes the savings.
- B — concentrates on one pool, which increases interruptions.
- D — the max price does not affect capacity-driven interruptions.
</details>

---

### Q29. An ECS application runs worker tasks that process jobs from a queue. Tasks are stateless, can be interrupted and retried, and run on AWS Fargate. How can the company cut their compute cost the most?

- A. Move the tasks to Dedicated Hosts
- B. Increase task CPU and memory
- C. Buy EC2 Reserved Instances
- D. Run the worker tasks on Fargate Spot via a capacity provider strategy

<details><summary>Answer</summary>

**D.** **Fargate Spot** runs interruption-tolerant tasks on spare capacity at a large discount, and **capacity provider strategies** can mix it with regular Fargate.

- A — more expensive.
- B — increases cost.
- C — RIs do not apply to Fargate.
</details>

---

### Q30. Medical images are accessed only a few times per year, but when a doctor opens one, it must load within milliseconds. The company wants the lowest storage cost that meets this requirement. Which S3 storage class should be used?

- A. S3 Glacier Instant Retrieval
- B. S3 Glacier Flexible Retrieval
- C. S3 Standard
- D. S3 Glacier Deep Archive

<details><summary>Answer</summary>

**A.** **Glacier Instant Retrieval** gives millisecond access for rarely accessed data (about once per quarter) at a much lower storage price than Standard-IA or Standard.

- B — retrieval takes minutes to hours.
- C — higher storage cost for rarely accessed data.
- D — retrieval takes hours.
</details>

---

### Q31. A company runs hundreds of Python Lambda functions on the x86_64 architecture. The code has no native x86 dependencies. Which change lowers the Lambda bill with minimal effort?

- A. Increase the timeout for all functions
- B. Switch the functions to the arm64 (Graviton) architecture
- C. Enable provisioned concurrency for all functions
- D. Move the functions into a VPC

<details><summary>Answer</summary>

**B.** **arm64** Lambda functions have a lower price per GB-second and often better performance; pure-Python code usually needs no changes.

- A — does not reduce cost.
- C — adds cost for always-warm capacity.
- D — no cost benefit.
</details>

---

### Q32. CloudWatch Logs is now one of the largest items on the bill. Log groups keep data forever, and debug logging is enabled in production. Which **two** actions reduce cost? (Choose two.)

- A. Set retention policies on log groups and export older logs to S3 if they must be kept
- B. Create more metric filters on every log group
- C. Enable detailed monitoring on all EC2 instances
- D. Increase the number of log streams
- E. Lower the application log level in production and stop logging verbose debug data

<details><summary>Answer</summary>

**A and E.** **Retention policies** stop paying for logs forever (S3 or Glacier is cheaper for archives), and **less verbose logging** reduces ingestion, which is usually the largest CloudWatch Logs charge.

- B — no cost reduction.
- C — adds metric charges.
- D — the number of streams does not reduce ingested volume.
</details>

---

### Q33. A production RDS for PostgreSQL instance will run 24/7 for at least the next 3 years with the same instance class. What is the MOST cost-effective pricing option?

- A. On-Demand pricing
- B. Compute Savings Plans
- C. Spot Instances
- D. RDS Reserved Instances with a 3-year term

<details><summary>Answer</summary>

**D.** **RDS Reserved Instances** give a large discount for a 1- or 3-year commitment on steady database usage.

- A — highest price for steady usage.
- B — Compute Savings Plans do not cover RDS.
- C — RDS does not offer Spot.
</details>

---

### Q34. A bucket's storage bill is higher than the total size of its visible objects. Investigation shows many uploads from a backup tool failed midway over the past year. What should be configured?

- A. S3 Transfer Acceleration
- B. S3 Intelligent-Tiering
- C. A lifecycle rule to abort incomplete multipart uploads after a few days
- D. Versioning on the bucket

<details><summary>Answer</summary>

**C.** Parts of **incomplete multipart uploads** are stored and billed but are not listed as objects. A lifecycle rule (**AbortIncompleteMultipartUpload**) deletes them automatically.

- A — speeds up uploads; it does not clean up parts.
- B — does not remove orphaned parts.
- D — increases storage.
</details>

---

### Q35. An Aurora PostgreSQL cluster runs an I/O-heavy workload. The Cost and Usage Report shows that I/O charges account for about 40% of the cluster's total cost. What is the simplest way to reduce cost?

- A. Switch the cluster to the Aurora I/O-Optimized storage configuration
- B. Add more Aurora Replicas
- C. Move to a larger instance class
- D. Enable Performance Insights

<details><summary>Answer</summary>

**A.** **Aurora I/O-Optimized** has no per-request I/O charges, in exchange for higher instance and storage prices. AWS recommends it when I/O exceeds about **25%** of Aurora spend.

- B — more instances add cost.
- C — does not remove I/O charges.
- D — a diagnostic tool.
</details>

---

### Q36. A stateless web tier must always have at least 4 instances for baseline traffic, and scales up to 30 during peaks. The company wants to cut cost while keeping the baseline reliable. What should the Auto Scaling group use?

- A. Only Spot Instances of a single type
- B. A mixed instances policy with an On-Demand base capacity of 4 and Spot above that, diversified across instance types
- C. Only On-Demand instances with scheduled scaling
- D. Dedicated Instances for all capacity

<details><summary>Answer</summary>

**B.** A **mixed instances policy** keeps **On-Demand base capacity** for the baseline (which can be covered by Savings Plans), and uses diversified **Spot** for burst capacity at a large discount.

- A — the baseline could disappear on interruption.
- C — no Spot savings.
- D — more expensive.
</details>
