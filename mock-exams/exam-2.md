# Mock Exam 2 — SAA-C03 (original practice questions)

> 65 questions · 130 minutes · passing score 720/1000 (~72%).
> Domain mix: Secure 20 · Resilient 17 · High-Performing 16 · Cost-Optimized 12.
> Try it in the [exam simulator](../simulator/) or answer here and expand each answer.

---

### Q1. A company uses AWS Organizations with all features enabled and has an organization trail in AWS CloudTrail. The security team must guarantee that no member account, including its **root user**, can stop CloudTrail logging, delete trails, or remove the account from the organization. Which solution meets these requirements?
<!-- domain: secure -->
<!-- topic: 08-management-governance -->

- A. Attach an IAM policy that denies `cloudtrail:StopLogging`, `cloudtrail:DeleteTrail`, and `organizations:LeaveOrganization` to every IAM user and role in each member account.
- B. Attach a service control policy (SCP) to the organization root that denies `cloudtrail:StopLogging`, `cloudtrail:DeleteTrail`, and `organizations:LeaveOrganization`.
- C. Configure IAM permissions boundaries in every member account that exclude CloudTrail and Organizations actions.
- D. Deploy an AWS Config managed rule in every account that detects when CloudTrail is disabled and sends an Amazon SNS notification.

<details><summary>Answer</summary>

**B.** SCPs set the maximum available permissions for every principal in member accounts, including the root user, so a deny SCP at the organization root prevents these actions everywhere.

- A — IAM policies cannot be attached to the root user, and local administrators could simply detach them.
- C — Permissions boundaries do not apply to the root user and can be removed by account administrators.
- D — AWS Config is a detective control; it reports the change after it happens instead of preventing it.
</details>

---

### Q2. A company connects its data center to AWS through a single 10 Gbps AWS Direct Connect connection with a transit VIF to a transit gateway. Management wants connectivity to continue if the Direct Connect connection fails. Reduced bandwidth during an outage is acceptable, and the solution must be the MOST cost-effective. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 01-vpc-networking -->

- A. Order a second 10 Gbps Direct Connect connection at the same Direct Connect location.
- B. Create VPC peering connections between each VPC and a VPC that has internet access to the data center.
- C. Deploy AWS Global Accelerator in front of the on-premises network and configure it as a backup path.
- D. Create an AWS Site-to-Site VPN connection over the internet attached to the same transit gateway, and use BGP so that the Direct Connect routes are preferred.

<details><summary>Answer</summary>

**D.** A Site-to-Site VPN attached to the same transit gateway is an inexpensive backup path; with identical prefixes, AWS prefers Direct Connect routes and fails over to the VPN automatically through BGP.

- A — A second dedicated connection is far more expensive than a VPN, and if both connections are at the same location, that location is still a single point of failure.
- B — VPC peering does not provide connectivity to an on-premises data center.
- C — Global Accelerator improves access to AWS endpoints from users; it is not a private hybrid backup link.
</details>

---

### Q3. A company has 30 VPCs across multiple accounts in AWS Organizations, all attached to a transit gateway that has connectivity to the corporate data center. Workloads in every VPC must resolve hostnames in the on-premises domain `corp.example.internal`, which is hosted on on-premises DNS servers. The company wants a centralized solution with the LEAST operational overhead. Which combination of steps should a solutions architect take? (Choose two.)
<!-- domain: performance -->
<!-- topic: 01-vpc-networking -->

- A. Create an Amazon Route 53 Resolver inbound endpoint in each VPC.
- B. Create a Route 53 Resolver outbound endpoint in a shared-services VPC.
- C. Deploy Amazon EC2 DNS forwarders in every VPC and change each VPC's DHCP options set to use them.
- D. Create a Resolver forwarding rule for `corp.example.internal` that targets the on-premises DNS servers, share it with the other accounts by using AWS RAM, and associate it with each VPC.
- E. Create a Route 53 private hosted zone named `corp.example.internal` and copy the on-premises records into it.

<details><summary>Answer</summary>

**B and D.** An outbound endpoint forwards queries from AWS to on-premises resolvers, and a forwarding rule shared through AWS RAM lets every associated VPC use that single centralized endpoint.

- A — Inbound endpoints let on-premises resolvers query AWS; they do not forward VPC queries to on-premises.
- C — Self-managed forwarders in every VPC add significant operational overhead.
- E — Copying records creates a stale, manually maintained duplicate of the on-premises zone.
</details>

---

### Q4. A company has 12 AWS accounts with consolidated billing in AWS Organizations. Its steady-state compute usage includes Amazon EC2 instances in several instance families and Regions, AWS Fargate tasks, and AWS Lambda functions. Teams frequently change instance families as they modernize. The company wants to maximize savings on this baseline usage while keeping that flexibility. Which purchasing option should the company use?
<!-- domain: cost -->
<!-- topic: 02-compute -->

- A. Purchase Compute Savings Plans in one account and keep discount sharing enabled across the organization.
- B. Purchase Standard Reserved Instances for each current instance type in each account.
- C. Purchase EC2 Instance Savings Plans for each instance family in each Region.
- D. Move all baseline workloads to Spot Instances.

<details><summary>Answer</summary>

**A.** Compute Savings Plans apply automatically across EC2 instance families, sizes, Regions, Fargate, and Lambda, and the benefit is shared across accounts in the consolidated billing family.

- B — Standard Reserved Instances are tied to instance attributes and do not cover Fargate or Lambda.
- C — EC2 Instance Savings Plans are locked to one instance family in one Region and do not cover Fargate or Lambda.
- D — Spot Instances can be interrupted and are not appropriate for all steady-state baseline workloads.
</details>

---

### Q5. A company has 40 AWS accounts in AWS Organizations. Employee identities are stored in a self-managed Microsoft Active Directory in the corporate data center, which is connected to AWS through AWS Direct Connect. Employees must sign in to the AWS accounts with their existing AD credentials, and access must be assigned centrally by AD group. The company does not want to manage IAM users or synchronize passwords to the cloud. Which solution meets these requirements with the LEAST operational overhead?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Create IAM users with the same user names as the AD accounts in every AWS account and require MFA.
- B. Configure a separate SAML 2.0 identity provider and IAM roles in each of the 40 accounts that trust the on-premises AD FS farm.
- C. Enable AWS IAM Identity Center, use AD Connector to connect it to the on-premises AD as the identity source, and assign permission sets to AD groups for each account.
- D. Create an Amazon Cognito user pool federated with the on-premises AD and grant console access through the user pool.

<details><summary>Answer</summary>

**C.** IAM Identity Center with AD Connector uses the existing on-premises directory without storing passwords in AWS, and permission sets assigned to AD groups are provisioned centrally into all organization accounts.

- A — IAM users in 40 accounts create heavy overhead and do not use the AD credentials.
- B — Per-account SAML federation works but must be built and maintained 40 times, which is more overhead than Identity Center.
- D — Cognito user pools are for application end users, not for workforce access to the AWS Management Console across accounts.
</details>

---

### Q6. A financial trading firm uses AWS Direct Connect for latency-sensitive critical workloads. The firm's policy states that hybrid connectivity must continue to tolerate a single device failure even while an entire Direct Connect location is unavailable because of an outage or maintenance. Which connectivity design meets this requirement?
<!-- domain: resilient -->
<!-- topic: 01-vpc-networking -->

- A. Four connections in a single link aggregation group (LAG) at one Direct Connect location.
- B. Two connections at one Direct Connect location that terminate on separate AWS devices.
- C. Two connections at each of two separate Direct Connect locations, with every connection terminating on a separate AWS device.
- D. One connection at one Direct Connect location with a Site-to-Site VPN as backup.

<details><summary>Answer</summary>

**C.** This is the Direct Connect maximum resiliency model: if one location is lost, the second location still has two connections on separate devices, so a further device failure is tolerated.

- A — A LAG at a single location fails completely if that location is unavailable.
- B — Separate devices protect against a device failure, but not against the loss of the location.
- D — The VPN is a backup with no device redundancy once the single location fails, and it does not provide Direct Connect performance.
</details>

---

### Q7. A company must migrate 400 TB from an on-premises NFS NAS to Amazon EFS over an existing 10 Gbps AWS Direct Connect connection. The transfer must be encrypted in transit, verify data integrity, and run incremental syncs on a schedule until the final cutover weekend. Which solution meets these requirements with the LEAST operational overhead?
<!-- domain: performance -->
<!-- topic: 07-migration-transfer -->

- A. Deploy an AWS DataSync agent on premises and create a scheduled DataSync task from the NFS share to the EFS file system.
- B. Mount the EFS file system on an EC2 instance and run scheduled `rsync` jobs from on premises over the Direct Connect connection.
- C. Order AWS Snowball Edge devices, copy the data, and import it directly into Amazon EFS.
- D. Deploy an Amazon S3 File Gateway on premises and copy the data into it.

<details><summary>Answer</summary>

**A.** DataSync is a managed service that encrypts data in transit, verifies integrity, copies only changed data on subsequent runs, and writes directly to EFS over Direct Connect.

- B — Custom `rsync` scripts require building, tuning, and monitoring jobs and do not scale as easily.
- C — Snowball Edge imports data into Amazon S3, not EFS, and cannot provide ongoing incremental syncs.
- D — S3 File Gateway stores data in S3, not in EFS.
</details>

---

### Q8. A SaaS provider runs an analytics API in its own VPC. Hundreds of customers must consume the API privately from VPCs in their own AWS accounts, and many customer VPCs use CIDR ranges that overlap with the provider's VPC. Traffic must not traverse the internet, and customers must not gain network access to any other provider resources. What should the provider do?
<!-- domain: secure -->
<!-- topic: 01-vpc-networking -->

- A. Create a VPC peering connection with each customer VPC and restrict access with security groups.
- B. Attach every customer VPC to a shared transit gateway and use transit gateway route tables to isolate customers.
- C. Expose the API through an internet-facing Application Load Balancer protected by AWS WAF IP allow lists.
- D. Place the API behind a Network Load Balancer, create a VPC endpoint service (AWS PrivateLink), and have customers create interface VPC endpoints.

<details><summary>Answer</summary>

**D.** PrivateLink exposes only the specific service through interface endpoints in the consumer VPCs, works with overlapping CIDRs, and keeps traffic on the AWS network.

- A — VPC peering is not supported between VPCs with overlapping CIDRs and exposes more than a single service.
- B — Transit gateway routing does not work with overlapping CIDRs and creates broad network-level connectivity.
- C — An internet-facing ALB sends traffic over the internet, which violates the requirement.
</details>

---

### Q9. A company plans to rehost 250 Windows and Linux servers, running on VMware and on physical hardware, to Amazon EC2. The business requires a cutover window of minutes for each application and wants to run test instances in AWS before cutover. The migration team is small. Which service should the company use?
<!-- domain: resilient -->
<!-- topic: 07-migration-transfer -->

- A. VM Import/Export to convert exported VM images into AMIs.
- B. AWS Application Migration Service (AWS MGN) with continuous block-level replication, test launches, and cutover launches.
- C. AWS DataSync to copy each server's file system to Amazon EBS volumes.
- D. AWS Snowball Edge to ship server images to AWS and create AMIs from them.

<details><summary>Answer</summary>

**B.** AWS MGN continuously replicates source servers (virtual or physical) at the block level, supports non-disruptive test launches, and performs cutovers with minimal downtime.

- A — VM Import/Export requires exporting images while servers are offline or stale, does not support physical servers, and involves much manual work.
- C — DataSync copies files, not bootable servers, and does not target EBS volumes.
- D — Shipping images is slow, produces stale data, and requires long downtime at cutover.
</details>

---

### Q10. A data lake in Amazon S3 holds objects with unpredictable access patterns: some objects go untouched for months and then are suddenly queried heavily. Queries require millisecond access, and the company does not want to pay retrieval fees or manage lifecycle rules. Which storage class is MOST cost-effective?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. S3 Intelligent-Tiering.
- B. S3 Standard-Infrequent Access.
- C. S3 Glacier Flexible Retrieval.
- D. S3 One Zone-Infrequent Access.

<details><summary>Answer</summary>

**A.** S3 Intelligent-Tiering automatically moves objects between frequent, infrequent, and archive instant access tiers based on usage, with millisecond access and no retrieval fees.

- B — Standard-IA charges retrieval fees, which become costly when objects are suddenly queried heavily.
- C — Glacier Flexible Retrieval does not provide millisecond access.
- D — One Zone-IA charges retrieval fees and stores data in a single Availability Zone.
</details>

---

### Q11. A research institute must move 1.5 PB from an on-premises NAS to Amazon S3 within 4 weeks. Its only connection to AWS is a shared internet link, of which about 200 Mbps can be used for the transfer. Which solution meets the deadline?
<!-- domain: performance -->
<!-- topic: 07-migration-transfer -->

- A. Use AWS DataSync over the internet with bandwidth throttling disabled.
- B. Enable S3 Transfer Acceleration and upload the data with multipart uploads.
- C. Order multiple AWS Snowball Edge Storage Optimized devices, copy the data in parallel, and ship the devices back to AWS.
- D. Order a 1 Gbps AWS Direct Connect connection and use DataSync over it.

<details><summary>Answer</summary>

**C.** At 200 Mbps, the transfer would take roughly two years; several Snowball Edge devices loaded in parallel move petabytes offline within weeks.

- A — DataSync is still limited by the 200 Mbps link.
- B — Transfer Acceleration optimizes the route but cannot exceed the available link bandwidth.
- D — Even at a full 1 Gbps, 1.5 PB takes more than 4 months, and provisioning Direct Connect itself can take weeks.
</details>

---

### Q12. EC2 instances in private subnets access an Amazon S3 bucket through an S3 gateway VPC endpoint. A new security requirement states that the bucket must be accessible ONLY through that specific VPC endpoint, and all other access paths must be denied. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 01-vpc-networking -->

- A. Attach a VPC endpoint policy that allows access only to the bucket.
- B. Add a bucket policy statement that denies all S3 actions on the bucket when `aws:SourceVpce` does not equal the gateway endpoint ID.
- C. Attach a security group to the gateway endpoint that allows only the EC2 instances.
- D. Add a network ACL rule to the private subnets that denies traffic to the public S3 IP ranges.

<details><summary>Answer</summary>

**B.** A bucket policy that denies requests not arriving through the specified endpoint (`aws:SourceVpce`) blocks every other access path to the bucket.

- A — An endpoint policy controls what can be reached through the endpoint, but it does not stop access to the bucket from other networks.
- C — Gateway endpoints do not support security groups.
- D — A NACL in this VPC does not affect access from other networks, and it would also break the gateway endpoint path.
</details>

---

### Q13. A company is migrating a 3 TB on-premises Oracle database that has many stored procedures to Amazon Aurora PostgreSQL. The application can tolerate only a few minutes of downtime during cutover. Which combination of actions should a solutions architect recommend? (Choose two.)
<!-- domain: resilient -->
<!-- topic: 07-migration-transfer -->

- A. Use the AWS Schema Conversion Tool (or DMS Schema Conversion) to convert the schema and stored procedures to PostgreSQL.
- B. Use Oracle Data Pump to export the database and import the dump file directly into Aurora PostgreSQL.
- C. Use AWS Database Migration Service (AWS DMS) with a full load plus change data capture (CDC) task, and cut over when replication lag is near zero.
- D. Ship database backups to AWS on AWS Snowball Edge devices and restore them into Aurora.
- E. Use AWS Application Migration Service (AWS MGN) to replicate the Oracle server to Amazon EC2 and then switch it to Aurora.

<details><summary>Answer</summary>

**A and C.** Schema conversion handles the heterogeneous engine change, and DMS full load with ongoing CDC keeps the target synchronized so that cutover takes only minutes.

- B — Oracle Data Pump files cannot be imported into PostgreSQL.
- D — Oracle backups cannot be restored into Aurora PostgreSQL, and shipping devices adds days of data drift.
- E — MGN rehosts servers; it does not convert an Oracle database into Aurora PostgreSQL.
</details>

---

### Q14. A company connects its data center to a VPC through an AWS Site-to-Site VPN that terminates on a virtual private gateway. The VPN tunnels are saturated, and the company needs more aggregate VPN bandwidth to several VPCs while a Direct Connect order is pending. Which solution provides the additional bandwidth?
<!-- domain: performance -->
<!-- topic: 01-vpc-networking -->

- A. Add a second Site-to-Site VPN connection to the existing virtual private gateway and rely on ECMP to balance traffic.
- B. Enable acceleration on the existing VPN connection to the virtual private gateway.
- C. Replace the customer gateway device with a larger appliance and keep the single VPN connection.
- D. Create a transit gateway, attach the VPCs, and terminate multiple Site-to-Site VPN connections on it with BGP and equal-cost multi-path (ECMP) routing enabled.

<details><summary>Answer</summary>

**D.** A transit gateway supports ECMP across multiple VPN connections, so aggregate bandwidth scales with the number of tunnels, and one hub serves all attached VPCs.

- A — A virtual private gateway does not support ECMP across VPN connections.
- B — Accelerated VPN is supported only on transit gateway attachments, and it does not raise per-tunnel bandwidth.
- C — The per-tunnel limit is on the AWS side, so a larger customer gateway does not add aggregate bandwidth.
</details>

---

### Q15. A central networking team owns the VPCs, route tables, network ACLs, and gateways in a dedicated networking account. Application teams in other accounts of the same organization must launch their own resources into centrally managed subnets, and those resources must be owned and billed in the application accounts. Which solution meets these requirements with the LEAST operational overhead?
<!-- domain: secure -->
<!-- topic: 08-management-governance -->

- A. Create a VPC in every application account and peer it with the networking account VPC.
- B. Give application teams cross-account IAM roles to launch resources directly in the networking account.
- C. Attach a separate VPC in each application account to a transit gateway owned by the networking account.
- D. Share the subnets from the networking account with the application accounts by using AWS Resource Access Manager (VPC sharing).

<details><summary>Answer</summary>

**D.** VPC sharing through AWS RAM lets participant accounts launch and own resources in shared subnets while the owner account keeps control of the network configuration.

- A — Each application team would manage its own VPC, so the network is no longer centrally controlled, and peering many VPCs adds overhead.
- B — Resources would be owned and billed in the networking account.
- C — Application teams would own separate VPCs, which does not meet the central-subnet requirement.
</details>

---

### Q16. EC2 instances in private subnets upload and download about 40 TB per month to and from Amazon S3 in the same Region. All of this traffic flows through NAT gateways, and the NAT data processing charges are high. What is the MOST cost-effective way to reduce these charges?
<!-- domain: cost -->
<!-- topic: 01-vpc-networking -->

- A. Create an S3 interface VPC endpoint in each Availability Zone.
- B. Create an S3 gateway VPC endpoint and add it to the private subnets' route tables.
- C. Replace the NAT gateways with self-managed NAT instances.
- D. Enable S3 Transfer Acceleration on the buckets.

<details><summary>Answer</summary>

**B.** Gateway endpoints for S3 have no hourly or data processing charges, and they route S3 traffic from the private subnets away from the NAT gateways.

- A — Interface endpoints have hourly and per-GB charges, so they cost more than a free gateway endpoint for in-VPC traffic.
- C — NAT instances add operational overhead and a potential bottleneck while traffic still leaves through NAT.
- D — Transfer Acceleration adds charges and does not avoid the NAT gateway.
</details>

---

### Q17. A company runs 60 critical on-premises servers. It needs a disaster recovery solution in AWS with an RPO of seconds and an RTO of minutes. To control cost, the company does not want to run full-size recovery instances until a disaster occurs. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. Back up the servers nightly with AWS Backup and restore them to Amazon EC2 during a disaster.
- B. Run a warm standby copy of every server on full-size EC2 instances and synchronize data with scheduled scripts.
- C. Use AWS Elastic Disaster Recovery to continuously replicate the servers to a low-cost staging area and launch recovery instances during a disaster.
- D. Copy hourly VM snapshots to Amazon S3 with AWS DataSync and convert them to AMIs during a disaster.

<details><summary>Answer</summary>

**C.** Elastic Disaster Recovery replicates block-level changes continuously (RPO of seconds) to lightweight staging resources and launches full recovery instances within minutes only when needed.

- A — Nightly backups give an RPO of up to 24 hours and a long restore time.
- B — Running full-size instances all the time is costly, and scheduled scripts do not achieve an RPO of seconds.
- D — Hourly snapshots miss the RPO, and converting images to AMIs takes longer than minutes.
</details>

---

### Q18. A company uses a 10 Gbps dedicated AWS Direct Connect connection. A new compliance rule requires that all traffic between the data center and AWS be encrypted in transit at the network layer, because some legacy applications do not use TLS. Which two options would EACH meet this requirement? (Choose two.)
<!-- domain: secure -->
<!-- topic: 01-vpc-networking -->

- A. Enable the encryption setting on the private virtual interface.
- B. Switch to a public virtual interface because AWS encrypts public VIF traffic automatically.
- C. Enable MACsec on the dedicated Direct Connect connection with a supported partner device.
- D. Do nothing because Direct Connect is a dedicated private circuit that AWS encrypts by default.
- E. Establish an AWS Site-to-Site VPN (IPsec) over the Direct Connect connection.

<details><summary>Answer</summary>

**C and E.** MACsec provides layer 2 encryption on supported dedicated connections, and an IPsec VPN running over Direct Connect encrypts traffic at layer 3.

- A — Virtual interfaces have no encryption setting.
- B — Public VIFs are not encrypted automatically.
- D — Direct Connect traffic is private but not encrypted by default.
</details>

---

### Q19. On-premises applications write files over NFS. The company wants the files stored as objects in Amazon S3 for analytics while keeping low-latency local access to recently used files and without changing the applications. Which solution meets these requirements?
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. Deploy Amazon S3 File Gateway on premises and mount its NFS share from the applications.
- B. Deploy a Volume Gateway in cached mode and present iSCSI volumes to the applications.
- C. Create an Amazon FSx for Lustre file system linked to the bucket and mount it from on premises.
- D. Mount an Amazon EFS file system over Direct Connect and copy the data to S3 nightly with AWS DataSync.

<details><summary>Answer</summary>

**A.** S3 File Gateway presents an NFS share, stores each file as an S3 object, and keeps a local cache for low-latency access to recently used data.

- B — Volume Gateway provides block storage; the data is not available as individual S3 objects.
- C — FSx for Lustre is intended for compute in AWS and has no on-premises cache, so it would add latency.
- D — EFS has no local cache and adds a nightly copy step and delay before data reaches S3.
</details>

---

### Q20. A global application uses an Amazon Aurora MySQL cluster in us-east-1. The company needs disaster recovery in eu-west-1 with an RPO of about 1 second and an RTO of a few minutes, and it also wants low-latency reads for European users. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Copy automated snapshots to eu-west-1 every hour and restore them during a disaster.
- B. Convert the cluster to an Aurora global database with a secondary cluster in eu-west-1.
- C. Enable Multi-AZ by adding Aurora Replicas in other Availability Zones of us-east-1.
- D. Export the data to Amazon S3 daily and replicate the bucket to eu-west-1.

<details><summary>Answer</summary>

**B.** Aurora Global Database uses storage-based replication with typical lag under a second, serves local reads in the secondary Region, and supports fast cross-Region failover.

- A — Hourly snapshots give an RPO of up to an hour and a long restore time.
- C — Replicas in one Region do not protect against a Regional outage or serve European users locally.
- D — Daily exports give an RPO of a day and require a full rebuild.
</details>

---

### Q21. A media company renders images in a nightly batch job. The job checkpoints its progress, tolerates interrupted instances, and can finish at any time within an 8-hour window. The company wants to minimize compute cost. Which option is MOST cost-effective?
<!-- domain: cost -->
<!-- topic: 02-compute -->

- A. Run the jobs on Spot Instances, using AWS Batch or an Auto Scaling group with several instance types.
- B. Run the jobs on On-Demand Instances in an Auto Scaling group.
- C. Purchase 3-year Standard Reserved Instances for the peak number of render nodes.
- D. Run the jobs on Dedicated Hosts.

<details><summary>Answer</summary>

**A.** Interruption-tolerant, flexible batch work is the ideal use case for Spot Instances, which offer the largest discount; diversifying instance types improves capacity availability.

- B — On-Demand pricing is much higher than Spot for the same work.
- C — Reserved Instances bill 24 hours a day, but the job runs only part of each night.
- D — Dedicated Hosts are the most expensive option and are needed only for licensing or compliance.
</details>

---

### Q22. A company is starting its AWS adoption and needs a multi-account environment quickly. Requirements include a centralized log archive account, a security audit account, preventive and detective guardrails, and automated, standardized provisioning of new accounts. Which solution meets these requirements with the LEAST operational overhead?
<!-- domain: secure -->
<!-- topic: 08-management-governance -->

- A. Create the organization manually and deploy guardrails with custom AWS CloudFormation StackSets.
- B. Enable AWS IAM Identity Center and create permission sets for each team.
- C. Set up an AWS Control Tower landing zone, enable the needed controls, and use Account Factory to provision accounts.
- D. Publish an account template as an AWS Service Catalog product and ask teams to launch it.

<details><summary>Answer</summary>

**C.** Control Tower automatically builds a landing zone with log archive and audit accounts, applies preventive and detective controls, and provisions standardized accounts through Account Factory.

- A — Building the same result manually with StackSets requires much more design and maintenance.
- B — Identity Center handles access, not account structure, logging, or guardrails.
- D — Service Catalog alone does not create the landing zone or the guardrails.
</details>

---

### Q23. A genomics company processes a 200 TB dataset stored in Amazon S3 on a cluster of hundreds of EC2 instances. The job needs a shared POSIX file system with sub-millisecond latency and hundreds of GB/s of aggregate throughput, and the results must be written back to S3. Which storage solution should a solutions architect recommend?
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. Amazon EFS with General Purpose performance mode.
- B. Amazon FSx for Windows File Server with SSD storage.
- C. Amazon EBS io2 volumes with Multi-Attach enabled.
- D. Amazon FSx for Lustre linked to the S3 bucket through a data repository association.

<details><summary>Answer</summary>

**D.** FSx for Lustre is designed for HPC with sub-millisecond latency and very high aggregate throughput, and it can import from and export to S3 automatically.

- A — EFS cannot deliver the aggregate throughput this HPC workload requires.
- B — FSx for Windows File Server provides SMB file shares for Windows workloads, not high-throughput HPC on Linux.
- C — Multi-Attach supports at most 16 instances in one Availability Zone and is not a shared file system.
</details>

---

### Q24. A production Amazon RDS for PostgreSQL DB instance runs as a Single-AZ deployment. The business requires automatic failover to another Availability Zone with no committed data loss and no change to the application's connection string. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Modify the DB instance to be a Multi-AZ deployment.
- B. Create a read replica in another Availability Zone and promote it manually if the primary fails.
- C. Take automated snapshots every 5 minutes and restore the latest one in another Availability Zone.
- D. Migrate the database to an Aurora global database.

<details><summary>Answer</summary>

**A.** A Multi-AZ deployment replicates synchronously to a standby and fails over automatically, keeping the same DNS endpoint.

- B — Read replicas are asynchronous, so data can be lost, promotion is manual, and the endpoint changes.
- C — RDS snapshots cannot run every 5 minutes, and a restore creates a new endpoint with downtime.
- D — A global database targets cross-Region DR and requires a migration, which is more change than needed.
</details>

---

### Q25. Account A owns an Amazon S3 bucket whose objects are encrypted with SSE-KMS by using a customer managed key in account A. An IAM role in account B must read the objects. The bucket policy already allows the role `s3:GetObject`, but requests fail with access denied. Compliance requires the objects to stay encrypted with this customer managed key. Which combination of steps will grant access? (Choose two.)
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Update the key policy of the customer managed key in account A to allow the account B role to use `kms:Decrypt`.
- B. Create a grant on a KMS key in account B for the role.
- C. Re-encrypt the objects with the AWS managed key `aws/s3` and share that key with account B.
- D. Attach an IAM policy to the role in account B that allows `kms:Decrypt` on the key ARN in account A.
- E. Enable S3 Bucket Keys on the bucket.

<details><summary>Answer</summary>

**A and D.** Cross-account KMS use requires both the key policy in the owning account to allow the external principal and an IAM policy in the external account that grants the KMS action.

- B — A key in account B was not used to encrypt the objects.
- C — AWS managed keys cannot be shared across accounts, and changing keys violates the compliance rule.
- E — S3 Bucket Keys reduce KMS request costs; they do not grant access.
</details>

---

### Q26. A company plans to migrate 800 VMware VMs to AWS. Finance wants a cost estimate based on actual CPU, memory, and disk utilization so that the EC2 instances can be right-sized instead of copying the current over-provisioned allocations. Which approach requires the LEAST effort?
<!-- domain: cost -->
<!-- topic: 07-migration-transfer -->

- A. Run AWS Compute Optimizer against the on-premises VMs.
- B. Review AWS Trusted Advisor cost optimization checks.
- C. Enter the current VM sizes into AWS Pricing Calculator.
- D. Deploy the AWS Application Discovery Service Agentless Collector connected to vCenter and use the collected utilization data to produce right-sized EC2 recommendations.

<details><summary>Answer</summary>

**D.** The Agentless Collector gathers utilization and inventory from vCenter without installing agents on each VM, giving the data needed to size EC2 instances accurately.

- A — Compute Optimizer analyzes resources that already run in AWS, not on-premises VMs.
- B — Trusted Advisor checks existing AWS resources only.
- C — Copying current allocations keeps the over-provisioning that finance wants to avoid.
</details>

---

### Q27. A company is retiring an on-premises NetApp ONTAP array that serves the same data over NFS to Linux hosts and over SMB to Windows hosts. The company wants to keep using SnapMirror replication, snapshots, and cloning with minimal changes to its processes. Which AWS service should it use?
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. Amazon FSx for Windows File Server.
- B. Amazon EFS.
- C. Amazon FSx for NetApp ONTAP.
- D. Amazon FSx for OpenZFS.

<details><summary>Answer</summary>

**C.** FSx for NetApp ONTAP supports NFS and SMB on the same data plus native ONTAP features such as SnapMirror, snapshots, and FlexClone.

- A — FSx for Windows File Server does not provide ONTAP features such as SnapMirror and is designed for SMB workloads.
- B — EFS supports only NFS and has no ONTAP features.
- D — FSx for OpenZFS does not support SMB or SnapMirror.
</details>

---

### Q28. A web tier sends orders to backend processors through synchronous API calls. During traffic spikes, the backend is overwhelmed and orders are lost. The company wants to decouple the tiers, ensure no orders are lost, and isolate messages that repeatedly fail processing. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 05-application-integration -->

- A. Increase the backend instance size and add more instances.
- B. Send orders to an Amazon SQS queue with a dead-letter queue configured by a redrive policy, and scale the backend on queue depth.
- C. Store orders in Amazon ElastiCache and have the backend read them later.
- D. Publish orders to an Amazon SNS topic that invokes the backend over HTTP.

<details><summary>Answer</summary>

**B.** SQS durably buffers orders during spikes, consumers process them at their own pace, and the dead-letter queue isolates messages that exceed the maximum receive count.

- A — Bigger instances still use synchronous coupling and can be overwhelmed by a larger spike.
- C — A cache is not a durable message queue and provides no redelivery semantics.
- D — SNS pushes messages immediately, so an overloaded HTTP backend still fails and messages are not buffered for consumers to pull.
</details>

---

### Q29. Business partners send files over SFTP. The company wants a managed SFTP service that stores files in Amazon S3. Partner firewalls require fixed destination IP addresses, and the company must allow connections only from known partner IP ranges. Which solution meets these requirements?
<!-- domain: secure -->
<!-- topic: 07-migration-transfer -->

- A. Create an AWS Transfer Family SFTP server with a public endpoint and add `aws:SourceIp` conditions to the users' IAM roles.
- B. Run an SFTP server on an EC2 instance with an Elastic IP address and copy files to S3 with a cron job.
- C. Create an AWS Transfer Family SFTP server with a VPC-hosted, internet-facing endpoint that uses Elastic IP addresses, and use a security group to allow only partner IP ranges.
- D. Give partners S3 presigned URLs for uploads.

<details><summary>Answer</summary>

**C.** A VPC-hosted internet-facing Transfer Family endpoint keeps static Elastic IP addresses and supports security groups for source IP allow lists, as a fully managed service.

- A — Public endpoints do not support Elastic IP addresses or security groups, and IAM role conditions are evaluated for S3 access rather than for the client's SFTP connection IP.
- B — A self-managed SFTP server adds patching, scaling, and availability overhead.
- D — Presigned URLs do not support the SFTP protocol that partners use.
</details>

---

### Q30. A company serves static website assets from an Amazon S3 bucket in one Region. Users around the world report slow page loads. The bucket must remain private. What should a solutions architect do?
<!-- domain: performance -->
<!-- topic: 01-vpc-networking -->

- A. Enable static website hosting with public read access and enable S3 Transfer Acceleration.
- B. Create an Amazon CloudFront distribution with the bucket as the origin, use origin access control (OAC), and allow only the distribution in the bucket policy.
- C. Replicate the bucket to several Regions and use Route 53 latency-based routing to public website endpoints.
- D. Place AWS Global Accelerator in front of the S3 bucket.

<details><summary>Answer</summary>

**B.** CloudFront caches content at edge locations close to users, and OAC lets only the distribution read the private bucket.

- A — The bucket would have to be public, and Transfer Acceleration speeds up transfers but does not cache content.
- C — This makes buckets public and adds replication overhead without edge caching.
- D — Global Accelerator does not support S3 buckets as endpoints and does not cache.
</details>

---

### Q31. A company is replacing an aging physical tape library. Its backup software writes to tape over iSCSI, and the backups must be kept for 10 years with restores almost never needed. The company wants minimal changes to its backup workflow at the lowest storage cost. Which solution should it use?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. Deploy Tape Gateway and archive virtual tapes to S3 Glacier Deep Archive.
- B. Deploy S3 File Gateway and point the backup software to an S3 Standard bucket.
- C. Deploy Volume Gateway in stored mode and keep EBS snapshots for 10 years.
- D. Copy the backups to AWS Snowball Edge devices each month and ship them to AWS.

<details><summary>Answer</summary>

**A.** Tape Gateway presents a virtual tape library (VTL) to existing backup software, and archiving tapes to Glacier Deep Archive gives the lowest cost for rarely restored long-term retention.

- B — The backup workflow would change from tape to file, and S3 Standard is far more expensive for 10-year retention.
- C — Volume Gateway is not a tape interface, and long-term EBS snapshots cost more than Deep Archive.
- D — Monthly device shipping is operationally heavy and does not integrate with the backup software as a tape target.
</details>

---

### Q32. A company runs its primary application behind an Application Load Balancer in us-east-1 and a standby copy behind an ALB in us-west-2. Traffic must go to us-west-2 only when the primary becomes unhealthy. Which Route 53 configuration should be used?
<!-- domain: resilient -->
<!-- topic: 01-vpc-networking -->

- A. Weighted routing with weights of 100 and 0 and no health checks.
- B. Latency-based routing with records for both Regions.
- C. Geolocation routing that maps North America to us-east-1.
- D. Failover routing with a primary record for us-east-1 associated with a health check and a secondary record for us-west-2.

<details><summary>Answer</summary>

**D.** Failover routing sends traffic to the primary record while its health check passes and automatically answers with the secondary record when it fails.

- A — Without health checks, Route 53 keeps sending traffic to the unhealthy primary.
- B — Latency routing sends users to both Regions at all times, which is active-active.
- C — Geolocation routes by user location, not by health, and would not move traffic on failure without additional configuration.
</details>

---

### Q33. An application that was rehosted from on premises stores database credentials for Amazon RDS for MySQL in a configuration file on its EC2 instances. The application uses a third-party driver that supports only user name and password authentication. Security requires that the password be rotated automatically every 30 days and never be hard-coded. Which solution meets these requirements with the LEAST operational overhead?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Store the password as an AWS Systems Manager Parameter Store SecureString and rotate it with a custom scheduled Lambda function.
- B. Encrypt the configuration file with an AWS KMS key and redeploy it every 30 days.
- C. Switch the database to IAM database authentication.
- D. Store the credentials in AWS Secrets Manager with managed rotation every 30 days, and have the application retrieve the secret at runtime.

<details><summary>Answer</summary>

**D.** Secrets Manager provides built-in rotation for RDS credentials, and the application retrieves the current value at runtime, so nothing is hard-coded.

- A — Parameter Store has no built-in rotation, so custom rotation code must be written and maintained.
- B — Manual re-encryption and redeployment adds overhead and still stores credentials on the instances.
- C — The driver supports only user name and password authentication, so IAM authentication cannot be used.
</details>

---

### Q34. An application reads the same Amazon DynamoDB items repeatedly, and the business now requires microsecond read latency. The development team wants to make minimal code changes. What should a solutions architect recommend?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Add an Amazon ElastiCache for Redis OSS cluster and implement a cache-aside pattern in the application.
- B. Increase the table's provisioned read capacity units.
- C. Deploy DynamoDB Accelerator (DAX) and point the DynamoDB client to the DAX cluster.
- D. Convert the table to a DynamoDB global table.

<details><summary>Answer</summary>

**C.** DAX is an API-compatible, in-memory cache for DynamoDB that provides microsecond reads with only a client change.

- A — ElastiCache works but requires writing cache-aside logic, which is more code change.
- B — More capacity prevents throttling but still delivers single-digit millisecond latency.
- D — Global tables provide multi-Region replication, not microsecond latency.
</details>

---

### Q35. A company migrated Windows file shares for 2,000 users to Amazon FSx for Windows File Server. The shares must remain available if an Availability Zone fails, with the LEAST operational overhead. Which deployment should be used?
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. An FSx for Windows File Server Multi-AZ file system.
- B. A Single-AZ file system with daily automatic backups.
- C. Two Single-AZ file systems in different Availability Zones synchronized with DFS Replication.
- D. An Amazon EFS file system mounted from the Windows clients.

<details><summary>Answer</summary>

**A.** Multi-AZ FSx for Windows File Server keeps a synchronous standby in another Availability Zone and fails over automatically with the same DNS name.

- B — Restoring from backup during an AZ failure causes downtime and data loss since the last backup.
- C — DFS Replication setups are self-managed and asynchronous, which adds overhead.
- D — EFS uses NFS and is not supported for Windows SMB clients.
</details>

---

### Q36. A company is migrating Windows file servers to Amazon FSx for Windows File Server. Users authenticate against a self-managed on-premises Active Directory that is reachable over AWS Direct Connect. The company must keep existing NTFS permissions and AD identities, and it does not want to deploy AWS Managed Microsoft AD. Which approach meets these requirements?
<!-- domain: secure -->
<!-- topic: 03-storage -->

- A. Deploy AWS Managed Microsoft AD with a two-way forest trust to the on-premises AD and join FSx to it.
- B. Join the FSx file system to the self-managed on-premises AD, and migrate the data with AWS DataSync configured to copy NTFS ACLs.
- C. Create local Windows users on the FSx file system and reapply the permissions manually.
- D. Copy the files to Amazon S3 with AWS Snowball Edge and import them into FSx with a data repository association.

<details><summary>Answer</summary>

**B.** FSx for Windows File Server can join a self-managed AD directly, and DataSync preserves ownership and NTFS ACLs when copying from SMB sources.

- A — This explicitly uses AWS Managed Microsoft AD, which the company does not want.
- C — FSx for Windows File Server relies on Active Directory, and recreating permissions manually loses the existing AD identities.
- D — Data repository associations are a feature of FSx for Lustre, and copying through S3 loses NTFS ACLs.
</details>

---

### Q37. A company has 40 VPCs across many accounts, all attached to a transit gateway. Each VPC has its own NAT gateways in two Availability Zones, but outbound internet traffic volume is low. The company wants to reduce cost while keeping highly available egress. What should a solutions architect do?
<!-- domain: cost -->
<!-- topic: 01-vpc-networking -->

- A. Replace the NAT gateways in each VPC with self-managed NAT instances.
- B. Keep one NAT gateway in a single Availability Zone in each VPC.
- C. Attach an internet gateway to every VPC and assign public IP addresses to all instances.
- D. Create a centralized egress VPC with NAT gateways in two Availability Zones and route each spoke VPC's default route through the transit gateway to it.

<details><summary>Answer</summary>

**D.** Centralized egress replaces 80 NAT gateways with two, which removes most of the hourly charges when traffic volume is low, while keeping Multi-AZ availability.

- A — NAT instances in every VPC add patching and availability management and reduce resilience.
- B — A single-AZ NAT gateway in each VPC removes high availability and still leaves 40 gateways.
- C — Exposing every instance publicly breaks the security posture.
</details>

---

### Q38. A gaming company runs multiplayer servers that use UDP in three AWS Regions. Players around the world need low latency through the AWS global network, static IP addresses to allow list, and automatic failover between Regions. Which solution meets these requirements?
<!-- domain: performance -->
<!-- topic: 01-vpc-networking -->

- A. Use AWS Global Accelerator with endpoint groups in each Region that point to Network Load Balancers.
- B. Use Amazon CloudFront with the game servers as custom origins.
- C. Use Route 53 latency-based routing to each Region's servers.
- D. Use an Application Load Balancer in each Region.

<details><summary>Answer</summary>

**A.** Global Accelerator provides static anycast IP addresses, carries TCP and UDP traffic over the AWS backbone, and fails over between Regional endpoint groups based on health.

- B — CloudFront handles HTTP(S) and WebSocket traffic, not arbitrary UDP game traffic.
- C — DNS routing provides no static IP addresses, and client DNS caching slows failover.
- D — ALBs do not support UDP and are Regional only.
</details>

---

### Q39. Workload accounts use AWS Backup. Security requires that backups cannot be deleted even by a compromised administrator in a workload account and that backups remain recoverable if the primary Region becomes unavailable. Which combination of steps meets these requirements? (Choose two.)
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. Enable S3 Versioning on the backup vaults.
- B. Use AWS Backup policies in AWS Organizations to copy recovery points to a vault in a separate central backup account in another Region.
- C. Increase the backup frequency to every hour.
- D. Attach an IAM policy in each workload account that denies `backup:DeleteRecoveryPoint`.
- E. Apply AWS Backup Vault Lock in compliance mode to the destination vault.

<details><summary>Answer</summary>

**B and E.** Cross-account, cross-Region copies isolate backups from the workload account and the primary Region, and Vault Lock in compliance mode makes them immutable for the retention period.

- A — Backup vaults are not S3 buckets and have no versioning setting.
- C — More frequent backups do not prevent deletion or Regional loss.
- D — A compromised administrator can remove an IAM policy in the same account.
</details>

---

### Q40. A company wants to enable Amazon GuardDuty in all existing and future accounts of its organization and see all findings in a dedicated security account, with the LEAST operational overhead. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Enable GuardDuty in each account manually and send invitations from the security account.
- B. From the management account, designate the security account as the GuardDuty delegated administrator and turn on auto-enable for all organization members.
- C. Deploy GuardDuty to each account with AWS CloudFormation StackSets and forward findings with Amazon EventBridge rules.
- D. Enable GuardDuty only in the management account, because it covers all member accounts.

<details><summary>Answer</summary>

**B.** A delegated administrator with organization auto-enable turns on GuardDuty for current and new accounts and aggregates their findings automatically.

- A — Manual enablement and invitations do not cover new accounts automatically.
- C — StackSets and custom forwarding add work that the native Organizations integration already provides.
- D — Enabling GuardDuty in the management account does not monitor member accounts.
</details>

---

### Q41. An S3 bucket stores application logs averaging 5 MB per object. The logs are read often for 30 days and occasionally until day 90, when millisecond access is required. After that, they must be retained for 7 years for audits, retrievals within 48 hours are acceptable, and they must then be deleted. Data must survive the loss of an Availability Zone. Which combination of lifecycle actions is MOST cost-effective? (Choose two.)
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. Transition objects to S3 Standard-IA 30 days after creation.
- B. Transition objects to S3 One Zone-IA 30 days after creation.
- C. Transition objects to S3 Glacier Flexible Retrieval 90 days after creation.
- D. Store all objects in S3 Intelligent-Tiering from creation and never expire them.
- E. Transition objects to S3 Glacier Deep Archive 90 days after creation and expire them after 7 years.

<details><summary>Answer</summary>

**A and E.** Standard-IA is cheaper for occasional millisecond access across multiple AZs, and Deep Archive is the cheapest class that meets the 48-hour retrieval window, with expiration deleting data after 7 years.

- B — One Zone-IA does not survive the loss of an Availability Zone.
- C — Glacier Flexible Retrieval works but costs more than Deep Archive when 48-hour retrieval is acceptable.
- D — The access pattern is predictable, so lifecycle rules are cheaper than per-object monitoring fees, and data would never be deleted.
</details>

---

### Q42. A company ingests telemetry from 50,000 IoT devices. Several independent applications must process the stream in real time, records must stay in order per device, and the company must be able to replay data from the last 7 days. Which service should be used?
<!-- domain: performance -->
<!-- topic: 06-data-ml -->

- A. An Amazon SQS standard queue.
- B. An Amazon SNS standard topic with an Amazon SQS subscription for each application.
- C. Amazon Kinesis Data Streams with the device ID as the partition key and 7-day retention.
- D. An Amazon SQS FIFO queue with the device ID as the message group ID.

<details><summary>Answer</summary>

**C.** Kinesis Data Streams preserves order per shard (partition key), supports multiple independent consumers, and can retain data for replay.

- A — Standard queues do not preserve order, delete messages after they are consumed, and cannot be replayed.
- B — SNS standard topics do not guarantee ordering and provide no replay.
- D — A FIFO queue delivers each message to one consumer and deletes it after processing, so other applications cannot read it and data cannot be replayed.
</details>

---

### Q43. A web application runs on a single EC2 instance in one Availability Zone and stores user session state in memory. Users lose their sessions whenever the instance is replaced, and the application is unavailable during AZ outages. Which combination of changes will make the application highly available without losing sessions? (Choose two.)
<!-- domain: resilient -->
<!-- topic: 05-application-integration -->

- A. Move the application to a larger instance type.
- B. Enable sticky sessions on a load balancer and keep the sessions in instance memory.
- C. Run the application in an Auto Scaling group across multiple Availability Zones behind an Application Load Balancer.
- D. Store session state in Amazon ElastiCache with Multi-AZ enabled.
- E. Store session state on instance store volumes.

<details><summary>Answer</summary>

**C and D.** A Multi-AZ Auto Scaling group behind an ALB removes the single instance and single AZ as points of failure, and an external Multi-AZ session store keeps sessions when instances change.

- A — A larger instance is still a single point of failure.
- B — Sticky sessions still lose in-memory sessions when that instance fails.
- E — Instance store data is lost when the instance stops or is terminated.
</details>

---

### Q44. Developers must be able to create IAM roles for their AWS Lambda functions. Security wants to prevent privilege escalation: any role that developers create must never exceed an approved set of permissions. What should a solutions architect implement?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. An SCP that denies `iam:CreateRole` in the development accounts.
- B. A permissions boundary policy, plus a developer policy that allows `iam:CreateRole` only when the `iam:PermissionsBoundary` condition key equals that boundary.
- C. IAM Access Analyzer to review new roles weekly.
- D. A tag policy that requires a `team` tag on every role.

<details><summary>Answer</summary>

**B.** Requiring the boundary on every role that developers create caps those roles' effective permissions, even if broader policies are attached.

- A — Denying `iam:CreateRole` blocks the developers from doing their job.
- C — Access Analyzer reviews are detective, not preventive.
- D — Tag policies standardize tags; they do not limit permissions.
</details>

---

### Q45. Reporting queries are slowing down the writer instance of an Amazon Aurora MySQL cluster. Reporting traffic varies widely during the day. The company wants to offload reporting and scale it automatically. What should a solutions architect do?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Scale up the writer instance to the largest instance class.
- B. Migrate the reporting data to Amazon DynamoDB.
- C. Add Aurora Replicas with Aurora Auto Scaling and point the reporting tool to the cluster's reader endpoint.
- D. Enable an RDS Multi-AZ standby and send reporting queries to it.

<details><summary>Answer</summary>

**C.** Aurora Replicas share the cluster storage, the reader endpoint load-balances reads across them, and Aurora Auto Scaling adds or removes replicas as load changes.

- A — Scaling up does not separate the workloads and does not scale with demand.
- B — A migration to DynamoDB requires a major redesign of the SQL reports.
- D — Standby instances in Multi-AZ instance deployments do not serve reads; Aurora uses replicas for read scaling.
</details>

---

### Q46. A development team uses a MySQL-compatible database for only a few hours each day at irregular times, and the database is idle the rest of the time. The company wants to minimize both cost and database administration. Which solution meets these requirements?
<!-- domain: cost -->
<!-- topic: 04-databases -->

- A. An Amazon RDS for MySQL instance covered by a 1-year Reserved Instance.
- B. A self-managed MySQL server on an EC2 instance that a cron job stops at night.
- C. A provisioned Aurora MySQL cluster with a larger instance class.
- D. Amazon Aurora Serverless v2 with a minimum capacity of 0 ACUs so that it pauses automatically when idle.

<details><summary>Answer</summary>

**D.** Aurora Serverless v2 scales capacity with demand and, with a minimum of 0 ACUs, pauses automatically when idle, so the team pays mainly for storage during idle time.

- A — A Reserved Instance bills 24 hours a day for a database that is mostly idle.
- B — A self-managed database adds administration, and irregular usage does not fit a fixed schedule.
- C — A larger provisioned instance increases cost.
</details>

---

### Q47. A global application stores key-value data and must accept writes in multiple Regions at the same time, provide low-latency local reads and writes, and continue operating if a Region fails. Which database solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 04-databases -->

- A. Amazon DynamoDB global tables.
- B. An Amazon Aurora global database.
- C. Amazon RDS for MySQL with cross-Region read replicas.
- D. An Amazon ElastiCache global datastore.

<details><summary>Answer</summary>

**A.** DynamoDB global tables provide multi-active replication, so every replica Region accepts reads and writes locally and the others continue if one Region fails.

- B — An Aurora global database has a single primary writer Region; secondary Regions do not process writes locally.
- C — Read replicas are read-only and require promotion.
- D — A global datastore has one primary cluster for writes and is a cache, not the system of record.
</details>

---

### Q48. On-premises applications connect to AWS through AWS Direct Connect with a private virtual interface. They must access Amazon S3 by using private IP addresses only. Security policy forbids traffic over the public internet and forbids public virtual interfaces. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 01-vpc-networking -->

- A. Create an S3 interface VPC endpoint (AWS PrivateLink) in a connected VPC and have the on-premises applications use the endpoint's DNS names.
- B. Create an S3 gateway VPC endpoint and advertise its prefix list to the data center.
- C. Create a public virtual interface for S3 traffic.
- D. Route the traffic through a NAT gateway in the VPC.

<details><summary>Answer</summary>

**A.** Interface endpoints for S3 have private IP addresses in the VPC that on-premises networks can reach over Direct Connect or VPN.

- B — Gateway endpoints are reachable only from inside the VPC, not from on premises.
- C — Public virtual interfaces are forbidden by the policy.
- D — A NAT gateway sends traffic to S3 public endpoints and cannot be used as a target by on-premises clients this way.
</details>

---

### Q49. A self-managed database on Amazon EC2 needs a single EBS volume that delivers 100,000 sustained IOPS with sub-millisecond latency and 99.999% durability. Which volume type should be used?
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. General Purpose SSD (gp3) provisioned with its maximum IOPS.
- B. Throughput Optimized HDD (st1).
- C. Instance store NVMe volumes.
- D. Provisioned IOPS SSD (io2 Block Express).

<details><summary>Answer</summary>

**D.** io2 Block Express supports far more than 100,000 IOPS per volume with sub-millisecond latency and is the EBS type designed for 99.999% durability.

- A — gp3 cannot reach 100,000 IOPS per volume and has lower durability.
- B — st1 is HDD storage for sequential throughput, not high IOPS.
- C — Instance store is ephemeral and is not a durable EBS volume.
</details>

---

### Q50. A compliance rule states that objects written to an S3 bucket in one Region must be replicated to another Region, with 99.99% of objects replicated within 15 minutes, and that replication progress must be monitorable through metrics. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. Enable S3 Cross-Region Replication with default settings.
- B. Run S3 Batch Replication every 15 minutes.
- C. Enable S3 Cross-Region Replication with S3 Replication Time Control (S3 RTC).
- D. Use an S3 event notification that invokes a Lambda function to copy each new object.

<details><summary>Answer</summary>

**C.** S3 RTC is backed by an SLA to replicate 99.99% of new objects within 15 minutes and includes replication metrics and notifications.

- A — Standard replication is usually fast but has no time-based SLA.
- B — Batch Replication is intended for existing objects, not continuous replication within an SLA.
- D — Custom copy code has no SLA and adds operational overhead.
</details>

---

### Q51. A compliance team needs a single view of AWS Config rule compliance for all accounts and all Regions in the company's organization, including accounts created in the future, with the LEAST operational overhead. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Export AWS Config snapshots from each account to Amazon S3 and query them with Amazon Athena.
- B. Create an AWS Config aggregator in a delegated administrator account that aggregates data from the entire organization.
- C. Use AWS CloudTrail Lake to query configuration changes.
- D. Review AWS Trusted Advisor checks in each account.

<details><summary>Answer</summary>

**B.** An organization-wide Config aggregator automatically collects compliance data from all accounts and Regions, including new accounts, into one view.

- A — Per-account exports and custom queries add overhead.
- C — CloudTrail Lake records API activity, not Config rule compliance status.
- D — Trusted Advisor does not report Config rule compliance and would require checking each account.
</details>

---

### Q52. A company stores 20 TB in Amazon EFS. Most files are not accessed after 30 days, but they must stay immediately accessible through the same file system path, and the data must stay redundant across Availability Zones. Which change is MOST cost-effective?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. Move files older than 30 days to S3 Glacier Flexible Retrieval with a script.
- B. Switch the file system to EFS One Zone storage.
- C. Enable EFS lifecycle management to transition files to the Infrequent Access storage class after 30 days of no access.
- D. Lower the file system's provisioned throughput.

<details><summary>Answer</summary>

**C.** EFS lifecycle management moves cold files to a much cheaper storage class while keeping them in the same file system path, and it can move them back when they are accessed.

- A — Files in Glacier are no longer accessible through the file system path or immediately.
- B — One Zone storage does not keep data redundant across Availability Zones.
- D — Throughput settings do not address storage cost for cold data.
</details>

---

### Q53. Users around the world upload 2–5 GB video files to a single Amazon S3 bucket in us-east-1. Uploads are slow, and some fail partway through. Which combination of actions will improve upload performance and reliability? (Choose two.)
<!-- domain: performance -->
<!-- topic: 03-storage -->

- A. Enable S3 Versioning on the bucket.
- B. Enable S3 Transfer Acceleration and use the accelerate endpoint.
- C. Use multipart uploads with parts uploaded in parallel.
- D. Change the storage class to S3 One Zone-IA.
- E. Add random prefixes to object keys.

<details><summary>Answer</summary>

**B and C.** Transfer Acceleration routes uploads through edge locations over the AWS backbone, and multipart uploads parallelize transfers and allow only failed parts to be retried.

- A — Versioning keeps object versions but does not speed up uploads.
- D — Storage classes do not affect upload speed.
- E — S3 scales request rates per prefix automatically, and the problem is distance and large files, not request rate.
</details>

---

### Q54. On-premises DNS servers must resolve records in an Amazon Route 53 private hosted zone that is associated with a VPC. The solution must keep working if an Availability Zone fails. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 01-vpc-networking -->

- A. Create a Route 53 Resolver inbound endpoint with IP addresses in subnets in two Availability Zones, and configure on-premises conditional forwarders to both IP addresses.
- B. Create a Route 53 Resolver outbound endpoint and point on-premises servers to it.
- C. Run a single EC2 BIND forwarder in the VPC and point on-premises servers to it.
- D. Convert the private hosted zone to a public hosted zone.

<details><summary>Answer</summary>

**A.** Inbound endpoints accept queries from on-premises resolvers, and placing endpoint IP addresses in multiple Availability Zones keeps resolution available during an AZ failure.

- B — Outbound endpoints forward queries from VPCs to external resolvers; they do not accept on-premises queries.
- C — A single self-managed instance is a single point of failure.
- D — Making internal records public exposes them and changes the design.
</details>

---

### Q55. A public web application behind an Application Load Balancer is receiving SQL injection attempts and an HTTP request flood from a changing set of IP addresses. Which combination of AWS WAF configurations should a solutions architect apply to the ALB? (Choose two.)
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Add security group rules that deny the attacking IP addresses.
- B. Add network ACL deny rules for each attacking IP address.
- C. Subscribe to AWS Shield Advanced instead of using AWS WAF.
- D. Add the AWS managed rule group for SQL database attacks to the web ACL.
- E. Add a rate-based rule to the web ACL that blocks IP addresses exceeding a request threshold.

<details><summary>Answer</summary>

**D and E.** The managed SQL database rule group inspects requests for SQL injection patterns, and a rate-based rule automatically blocks any source IP address that exceeds the threshold, even as the IP addresses change.

- A — Security groups support only allow rules.
- B — NACLs have a small rule limit and cannot keep up with changing IP addresses or inspect HTTP content.
- C — Shield Advanced focuses on DDoS protection and does not replace WAF SQL injection rules.
</details>

---

### Q56. A company uses a 50 TB Multi-AZ Amazon FSx for Windows File Server file system for user home folders and department shares. Many files are duplicates, and performance requirements are moderate. The file system must remain Multi-AZ. How can the company reduce storage cost the MOST?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. Increase the throughput capacity and keep SSD storage.
- B. Use HDD storage and enable data deduplication.
- C. Move the shares to S3 Glacier Flexible Retrieval.
- D. Convert the file system to Single-AZ.

<details><summary>Answer</summary>

**B.** HDD storage costs much less per GB than SSD for general-purpose shares, and data deduplication greatly reduces the storage consumed by duplicate files.

- A — Higher throughput capacity increases cost.
- C — Glacier is not a file share and provides no immediate SMB access.
- D — The file system must remain Multi-AZ.
</details>

---

### Q57. AWS Lambda functions connect to an Amazon RDS for MySQL database. During traffic spikes, the database returns "too many connections" errors. Which solution resolves the issue with the LEAST code changes?
<!-- domain: performance -->
<!-- topic: 04-databases -->

- A. Increase the `max_connections` parameter and the DB instance size.
- B. Set a low reserved concurrency on the functions.
- C. Migrate the data to Amazon DynamoDB.
- D. Place Amazon RDS Proxy between the functions and the database and point the functions to the proxy endpoint.

<details><summary>Answer</summary>

**D.** RDS Proxy pools and reuses database connections across many concurrent Lambda invocations; the only change is the endpoint.

- A — Raising limits postpones the problem and increases cost.
- B — Low concurrency throttles the functions and hurts availability during spikes.
- C — A migration to DynamoDB requires a major rewrite.
</details>

---

### Q58. An on-premises application uses iSCSI block storage. It needs low-latency access to its entire dataset locally, plus asynchronous point-in-time backups to AWS that can be restored as Amazon EBS volumes for disaster recovery. Which solution meets these requirements?
<!-- domain: resilient -->
<!-- topic: 03-storage -->

- A. Volume Gateway in cached mode.
- B. Amazon S3 File Gateway.
- C. Tape Gateway.
- D. Volume Gateway in stored mode with scheduled snapshots.

<details><summary>Answer</summary>

**D.** Stored volumes keep the full dataset on premises and asynchronously back it up to AWS as EBS snapshots that can be restored to EBS volumes.

- A — Cached mode keeps only frequently accessed data locally, with the primary data in AWS.
- B — File Gateway provides NFS/SMB file shares, not iSCSI block storage.
- C — Tape Gateway emulates tapes for backup software, not primary block storage.
</details>

---

### Q59. A mobile app needs user sign-up and sign-in with social identity providers and MFA. Signed-in users must receive temporary AWS credentials that allow uploads only to their own prefix in an S3 bucket. Which solution meets these requirements?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Create an IAM user for each customer and embed the access keys in the app.
- B. Use an Amazon Cognito user pool for authentication and a Cognito identity pool that maps users to an IAM role whose policy uses the `${cognito-identity.amazonaws.com:sub}` variable in the S3 resource path.
- C. Use AWS IAM Identity Center to manage the mobile app users.
- D. Embed a single access key in the app and enforce per-user prefixes in the app code.

<details><summary>Answer</summary>

**B.** User pools handle sign-up, social federation, and MFA; identity pools exchange tokens for temporary credentials, and the policy variable limits each user to their own prefix.

- A — IAM users do not scale to app customers, and embedded long-term keys are insecure.
- C — Identity Center is for workforce access, not for consumer mobile app users.
- D — A shared embedded key can be extracted and lets anyone access every prefix.
</details>

---

### Q60. A company must archive 3 PB of regulatory records that will probably be accessed about once a year. Retrieval within 48 hours is acceptable. Which storage option has the LOWEST cost?
<!-- domain: cost -->
<!-- topic: 03-storage -->

- A. S3 Glacier Deep Archive.
- B. S3 Glacier Instant Retrieval.
- C. S3 Glacier Flexible Retrieval.
- D. S3 Standard-Infrequent Access.

<details><summary>Answer</summary>

**A.** Deep Archive is the lowest-cost S3 storage class, and its standard and bulk retrievals complete within 12 and 48 hours.

- B — Instant Retrieval costs more and provides millisecond access that is not needed.
- C — Flexible Retrieval costs more per GB than Deep Archive.
- D — Standard-IA is much more expensive for rarely accessed archives.
</details>

---

### Q61. A company has dozens of VPCs connected through a transit gateway. It needs centralized, managed, stateful inspection with intrusion prevention and domain-based filtering for both east-west traffic between VPCs and egress traffic to the internet. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Tighten security groups in every VPC to allow only required ports.
- B. Add network ACL rules in each VPC to block known malicious IP ranges.
- C. Deploy AWS Network Firewall in a central inspection VPC, route traffic through it with transit gateway route tables, and enable appliance mode on the inspection VPC attachment.
- D. Attach AWS WAF web ACLs to every Application Load Balancer.

<details><summary>Answer</summary>

**C.** Network Firewall provides managed stateful inspection, IPS, and domain filtering, and a central inspection VPC with appliance mode keeps symmetric routing for all transit gateway traffic.

- A — Security groups have no IPS or domain filtering and are not centralized.
- B — NACLs are stateless IP and port filters without IPS or domain filtering.
- D — WAF protects HTTP applications behind ALBs; it does not inspect east-west or general egress traffic.
</details>

---

### Q62. A legacy application runs on a single EBS-backed EC2 instance and cannot be clustered. If the underlying host hardware fails, the instance must recover automatically while keeping its instance ID, private IP address, Elastic IP address, and EBS volumes. What should a solutions architect do?
<!-- domain: resilient -->
<!-- topic: 02-compute -->

- A. Create an Amazon CloudWatch alarm on the `StatusCheckFailed_System` metric with the EC2 recover action, or rely on simplified automatic recovery for a supported instance type.
- B. Put the instance in an Auto Scaling group with minimum and maximum capacity of 1.
- C. Create a daily AMI and launch a new instance from it if the host fails.
- D. Enable hibernation on the instance.

<details><summary>Answer</summary>

**A.** EC2 instance recovery moves the instance to healthy hardware and keeps its instance ID, private IP addresses, Elastic IP addresses, and EBS volumes.

- B — Auto Scaling launches a new instance with a new ID and usually a new private IP address.
- C — A new instance from an AMI has a new ID and loses data since the last AMI.
- D — Hibernation saves memory to disk when the instance stops; it does not respond to hardware failure.
</details>

---

### Q63. A third-party SaaS monitoring vendor needs read-only access to resources in a company's AWS account. The company wants to follow best practices and prevent the confused deputy problem. What should a solutions architect do?
<!-- domain: secure -->
<!-- topic: 09-security -->

- A. Create an IAM user with read-only permissions and give its access keys to the vendor.
- B. Share the root user credentials with the vendor and enable MFA.
- C. Create an IAM role with read-only permissions whose trust policy allows the vendor's AWS account and requires a unique `sts:ExternalId` value.
- D. Create an IAM role with read-only permissions that trusts the vendor's AWS account without any conditions.

<details><summary>Answer</summary>

**C.** A cross-account role gives the vendor temporary credentials, and the external ID condition ensures that the vendor assumes the role only on this customer's behalf.

- A — Long-term access keys shared with a third party are a security risk.
- B — Root credentials must never be shared.
- D — Without an external ID, the role is vulnerable to the confused deputy problem.
</details>

---

### Q64. A computational fluid dynamics application is tightly coupled and requires the lowest possible network latency and the highest packet-per-second performance between its nodes. Which solution should a solutions architect recommend?
<!-- domain: performance -->
<!-- topic: 02-compute -->

- A. Launch the instances in a spread placement group.
- B. Launch EFA-enabled instances in a cluster placement group in one Availability Zone.
- C. Launch the instances in a partition placement group across several Availability Zones.
- D. Distribute the instances across three Availability Zones for high availability.

<details><summary>Answer</summary>

**B.** A cluster placement group packs instances close together in one Availability Zone, and Elastic Fabric Adapter (EFA) provides low-latency, high-throughput networking for tightly coupled HPC.

- A — Spread placement groups put instances on distinct hardware for fault isolation, not low latency.
- C — Partition placement groups isolate failures for large distributed systems; spanning AZs adds latency.
- D — Spreading across AZs increases latency between nodes.
</details>

---

### Q65. A financial company must store transaction records in Amazon S3 in a write-once-read-many (WORM) model for 7 years. No user, including the account root user, can be able to delete the records or shorten the retention period. Which solution meets these requirements?
<!-- domain: secure -->
<!-- topic: 03-storage -->

- A. Enable S3 Object Lock in governance mode with a 7-year default retention period.
- B. Enable S3 Versioning and MFA delete on the bucket.
- C. Add a bucket policy that denies `s3:DeleteObject` for all principals.
- D. Enable S3 Object Lock in compliance mode with a 7-year default retention period.

<details><summary>Answer</summary>

**D.** In compliance mode, no user, including the root user, can overwrite or delete a protected object version or shorten its retention until the period ends.

- A — Users with `s3:BypassGovernanceRetention` permission can override governance mode.
- B — The root user can still delete versions with MFA and can disable MFA delete.
- C — An administrator or the root user can edit or remove the bucket policy.
</details>

---
