# 07 — Migration & Transfer: practice questions

> Format: question → options → correct answer with why the others are wrong.
> Try to answer first, then expand the answer.

---

### Q1. A company must exit its data center in three months. Its 200 VMs run commercial apps that cannot be changed. Which migration strategy fits best?

- A. Refactor
- B. Repurchase
- C. Rehost
- D. Retain

<details><summary>Answer</summary>

**C.** **Rehost** (lift and shift) moves servers to EC2 without code changes — the fastest path under a tight deadline.

- A — re-architecting takes far longer and needs code changes.
- B — replacing apps with SaaS products is a business project, not a quick move.
- D — keeping the VMs on-prem does not meet the data-center exit.
</details>

---

### Q2. A company runs hundreds of workloads on VMware vSphere. It wants to move them to AWS without buying new hardware, converting VMs, or changing operations tools. Which strategy is this?

- A. Relocate
- B. Rehost
- C. Replatform
- D. Retire

<details><summary>Answer</summary>

**A.** **Relocate** moves the hypervisor platform as-is, for example to **VMware Cloud on AWS**.

- B — rehost converts each server to an EC2 instance.
- C — replatform makes small optimizations such as moving to a managed service.
- D — retire means decommissioning.
</details>

---

### Q3. A team moves a self-managed MySQL database from an on-prem VM to Amazon RDS for MySQL to reduce admin work, with no application code changes. Which of the 7 Rs is this?

- A. Rehost
- B. Refactor
- C. Repurchase
- D. Replatform

<details><summary>Answer</summary>

**D.** **Replatform** ("lift, tinker, and shift") swaps in a managed service while keeping the core architecture.

- A — rehost would move the VM to EC2 unchanged.
- B — refactor re-architects the application.
- C — repurchase moves to a different product, usually SaaS.
</details>

---

### Q4. Before migrating, an architect must map which processes on each server talk to which other servers. The estate is a mix of physical servers and Hyper-V VMs. What should be used?

- A. Application Discovery Service Agentless Collector
- B. Application Discovery Service Discovery Agent on each server
- C. AWS Migration Hub Orchestrator
- D. AWS Application Migration Service

<details><summary>Answer</summary>

**B.** The **Discovery Agent** runs on physical servers and any VM and collects **running processes and network connections**, which enables dependency mapping.

- A — the Agentless Collector works through VMware vCenter only and does not collect process data.
- C — Orchestrator automates migration workflows; it does not collect inventory.
- D — MGN replicates servers; it is not a discovery tool.
</details>

---

### Q5. A company's estate is entirely VMware. Security does not allow installing new software on each VM. The team needs inventory and CPU/memory utilization for right-sizing. What should it use?

- A. Application Discovery Service Agentless Collector deployed in vCenter
- B. Application Discovery Service Discovery Agent
- C. AWS DataSync agent
- D. CloudWatch agent on each VM

<details><summary>Answer</summary>

**A.** The **Agentless Collector** is an OVA appliance in vCenter that gathers VM inventory and utilization without touching each VM.

- B — requires installing software on every server.
- C — DataSync moves data; it does not inventory servers.
- D — requires an agent on each VM and is not a migration-discovery tool.
</details>

---

### Q6. Several teams migrate servers with MGN and databases with DMS across multiple accounts. Leadership wants one place to see the status of every application's migration. What should be used?

- A. AWS Application Discovery Service
- B. AWS Config aggregator
- C. AWS Migration Hub
- D. AWS Systems Manager Inventory

<details><summary>Answer</summary>

**C.** **Migration Hub** tracks migration progress across tools and accounts, grouped by application.

- A — discovery collects server data; it does not track migration status.
- B — Config tracks resource configuration compliance, not migrations.
- D — inventories managed instances, not migration progress.
</details>

---

### Q7. A company must move 150 physical and virtual Linux and Windows servers to EC2 with only minutes of downtime and no application changes. What should it use?

- A. AWS DataSync
- B. Create AMIs on-prem with EC2 Image Builder
- C. AWS Database Migration Service
- D. AWS Application Migration Service (MGN)

<details><summary>Answer</summary>

**D.** **MGN** continuously replicates server disks at block level, so the cutover only needs a short final switch.

- A — copies files, not bootable servers.
- B — Image Builder builds AMIs for EC2; it does not migrate running on-prem servers.
- C — migrates databases, not whole servers.
</details>

---

### Q8. A team uses AWS Application Migration Service. Which two statements are correct? (Choose two.)

- A. Replicated data lands in a staging area subnet using lightweight replication servers and low-cost EBS volumes.
- B. Source servers must be shut down while initial replication runs.
- C. MGN converts the application code to run on Lambda.
- D. You can run test launches before the final cutover launch.
- E. MGN can only migrate VMware VMs.

<details><summary>Answer</summary>

**A, D.** MGN replicates into a **staging area** and supports **test launches** before **cutover**.

- B — sources keep running during replication; that is why downtime is minimal.
- C — MGN is lift-and-shift; it does not change code.
- E — it supports physical, virtual (any hypervisor), and cloud servers.
</details>

---

### Q9. An on-prem 2 TB PostgreSQL database must move to Amazon RDS for PostgreSQL. The application must keep writing during the migration, and downtime at cutover must be minimal. Which DMS configuration should be used?

- A. Full load only, during a maintenance window
- B. Full load + change data capture (CDC)
- C. CDC only, starting from an empty target
- D. A Multi-AZ replication instance with full load only

<details><summary>Answer</summary>

**B.** **Full load + CDC** copies existing data and then applies ongoing changes until you switch the application.

- A — writes during the load would be missed or require downtime.
- C — existing data would never be copied.
- D — Multi-AZ adds resilience but full load alone still misses changes.
</details>

---

### Q10. A company migrates an on-prem Oracle database with many stored procedures to Amazon Aurora PostgreSQL. What should it use?

- A. DMS only, with full load + CDC
- B. Native Oracle Data Pump export and import
- C. AWS SCT or DMS Schema Conversion to convert the schema and code, then DMS to migrate the data
- D. AWS DataSync to copy the database files

<details><summary>Answer</summary>

**C.** A **heterogeneous** migration needs schema/code conversion (**SCT** or **DMS Schema Conversion**) plus **DMS** for data.

- A — DMS does not convert stored procedures between engines.
- B — Data Pump works Oracle to Oracle only.
- D — copying database files does not convert engines or keep data consistent.
</details>

---

### Q11. A long-running DMS full load + CDC task must keep running if the Availability Zone of the replication instance fails. What should be done?

- A. Use a Multi-AZ replication instance
- B. Enable Multi-AZ on the source database only
- C. Create a read replica of the target
- D. Increase the replication instance size

<details><summary>Answer</summary>

**A.** A **Multi-AZ replication instance** keeps a synchronous standby in another AZ and fails over automatically.

- B — protects the source, not the replication instance.
- C — does not protect the running task.
- D — more capacity, not more availability.
</details>

---

### Q12. A company wants every insert and update from its on-prem SQL Server database to be streamed to AWS for near-real-time analytics, without changing the application. What should it use?

- A. AWS DataSync scheduled hourly
- B. AWS Transfer Family
- C. Nightly database dumps uploaded to S3
- D. AWS DMS with CDC and Amazon Kinesis Data Streams as the target

<details><summary>Answer</summary>

**D.** **DMS CDC** captures changes from the source logs and can write them to **Kinesis Data Streams**.

- A — copies files, not database change events.
- B — file transfer protocols, not database replication.
- C — nightly batches are not near real time.
</details>

---

### Q13. A 60 TB data warehouse must move from an on-prem Oracle server to Amazon Redshift. The internet link is 100 Mbps and already busy. What is the most practical approach?

- A. DMS full load over the internet link
- B. SCT data extraction agents write to a Snowball Edge device, data loads into S3, then into Redshift, with DMS CDC for ongoing changes
- C. S3 Transfer Acceleration
- D. AWS Transfer Family SFTP uploads

<details><summary>Answer</summary>

**B.** At ~100 Mbps, 60 TB would take ~2 months. **SCT + Snowball Edge** moves bulk data offline, and **DMS** catches up changes.

- A — far too slow over the busy link.
- C — speeds up long-distance uploads but cannot fix a low-bandwidth link.
- D — still limited by the same link and does not handle DB extraction.
</details>

---

### Q14. A company has finished its migration. It now needs its critical on-prem servers to fail over to AWS within minutes with seconds of data loss, and must run regular drills without impacting production. What should it use?

- A. AWS Application Migration Service
- B. AWS Backup with daily backups
- C. AWS Elastic Disaster Recovery
- D. AWS DMS with CDC

<details><summary>Answer</summary>

**C.** **DRS** provides ongoing block-level replication for **disaster recovery**, RPO in seconds, RTO in minutes, and non-disruptive drills.

- A — MGN is for one-time migration and cutover, not ongoing DR.
- B — daily backups give an RPO of up to 24 hours.
- D — replicates databases only, not whole servers.
</details>

---

### Q15. A bank wants to automatically convert its COBOL mainframe applications to Java and run them on AWS. Which option fits?

- A. AWS Mainframe Modernization with AWS Blu Age refactoring
- B. AWS Mainframe Modernization with the Rocket Software (Micro Focus) runtime
- C. AWS Application Migration Service
- D. AWS Lambda with a COBOL custom runtime

<details><summary>Answer</summary>

**A.** **Blu Age** automatically **refactors** COBOL into Java.

- B — Rocket replatforming keeps the COBOL code.
- C — MGN rehosts x86 servers; it cannot move mainframes.
- D — not a migration service and does not convert code.
</details>

---

### Q16. A company must copy 40 TB from an on-prem NFS server to Amazon EFS over its 10 Gbps Direct Connect, keep POSIX permissions and timestamps, verify integrity, and run nightly incremental syncs until cutover. What should it use?

- A. Snowball Edge
- B. AWS DataSync
- C. S3 File Gateway
- D. rsync scripts on an EC2 instance

<details><summary>Answer</summary>

**B.** **DataSync** copies NFS to EFS, preserves metadata, verifies integrity, and supports scheduled incremental tasks.

- A — offline shipping is unnecessary with 10 Gbps (~9 hours for 40 TB at full speed) and cannot do nightly syncs.
- C — File Gateway writes to S3, not EFS, and is for ongoing access.
- D — works but needs custom scripting, monitoring, and verification.
</details>

---

### Q17. A DataSync agent on-prem must transfer data to S3 only over the company's Direct Connect private connection, never over the public internet. What should be configured?

- A. A public service endpoint on the agent
- B. S3 Transfer Acceleration
- C. A NAT gateway in the VPC
- D. Activate the agent with a DataSync VPC (interface) endpoint reached over Direct Connect

<details><summary>Answer</summary>

**D.** Activating the agent against a **VPC endpoint** keeps DataSync traffic on private networking such as **Direct Connect** or VPN.

- A — uses public endpoints.
- B — routes over the internet via edge locations.
- C — provides outbound internet for private subnets; not relevant.
</details>

---

### Q18. Hundreds of external partners send files with SFTP clients today. The company wants the files to land directly in S3 with no servers to manage and no change for partners. What should it use?

- A. AWS DataSync
- B. An EC2 instance running an SFTP server with an S3 mount
- C. AWS Transfer Family SFTP server with S3 as storage
- D. S3 pre-signed URLs

<details><summary>Answer</summary>

**C.** **Transfer Family** provides managed SFTP (and FTPS, FTP, AS2) endpoints backed by S3 or EFS.

- A — DataSync is not an SFTP endpoint for external users.
- B — works but you manage the servers.
- D — requires partners to change to HTTPS uploads.
</details>

---

### Q19. Partners connecting to a Transfer Family SFTP server must allowlist fixed IP addresses in their firewalls. The company also wants to restrict source IPs with security groups. Which endpoint type should be used?

- A. Public endpoint
- B. VPC endpoint, internet-facing, with Elastic IP addresses
- C. VPC endpoint, internal only
- D. CloudFront distribution in front of a public endpoint

<details><summary>Answer</summary>

**B.** An **internet-facing VPC endpoint** uses **Elastic IPs** (static) and supports **security groups**.

- A — public endpoints have no security groups and no customer-owned static IPs.
- C — not reachable from the internet.
- D — CloudFront does not proxy SFTP.
</details>

---

### Q20. A company wants Transfer Family users to authenticate against its existing third-party identity provider, which is not Microsoft AD. What should be configured?

- A. Service-managed users with SSH keys
- B. AWS Directory Service for Microsoft AD
- C. IAM users with access keys
- D. A custom identity provider using AWS Lambda or API Gateway

<details><summary>Answer</summary>

**D.** A **custom identity provider** calls Lambda or API Gateway to authenticate against any IdP.

- A — users are stored in the service, not the existing IdP.
- B — only for Microsoft AD.
- C — Transfer Family users are not IAM users; IAM roles only scope access.
</details>

---

### Q21. A company must move 100 TB of archives to S3 within two weeks. Its 1 Gbps internet link is shared, and only about half of it can be used. What should it do?

- A. Use Snowball Edge Storage Optimized devices
- B. Use DataSync over the internet link
- C. Use S3 Transfer Acceleration
- D. Set up a new 10 Gbps Direct Connect connection

<details><summary>Answer</summary>

**A.** 100 TB at 1 Gbps is ~9.3 days at full speed; at ~500 Mbps it is ~18–19 days, beyond the deadline. Ship **Snowball Edge**.

- B — limited by the same link.
- C — does not add bandwidth.
- D — new Direct Connect connections often take weeks to provision.
</details>

---

### Q22. Data copied to a Snowball Edge device must end up in S3 Glacier Deep Archive at the lowest cost. Which two steps achieve this? (Choose two.)

- A. Select Glacier Deep Archive as the import target in the Snowball job
- B. Import the data into an S3 bucket
- C. Use DataSync to move objects from Snowball to Glacier after delivery
- D. Enable S3 Transfer Acceleration on the bucket
- E. Add an S3 Lifecycle rule that transitions the objects to Glacier Deep Archive

<details><summary>Answer</summary>

**B, E.** Snowball imports into **S3**; a **lifecycle rule** then transitions objects to **Glacier Deep Archive**.

- A — Snowball cannot import directly into Glacier.
- C — unnecessary extra step and cost.
- D — only affects internet uploads.
</details>

---

### Q23. Users on several continents upload multi-GB video files to a single S3 bucket in us-east-1 and complain about slow uploads. What is the simplest improvement?

- A. AWS DataSync agents in each office
- B. Snowball Edge devices
- C. S3 Transfer Acceleration
- D. AWS Transfer Family

<details><summary>Answer</summary>

**C.** **Transfer Acceleration** routes uploads through the nearest edge location and the AWS backbone to the bucket.

- A — for storage system migrations, not end-user uploads.
- B — offline shipping for bulk data, not ongoing user uploads.
- D — adds SFTP/FTP endpoints but does not speed long-distance transfers.
</details>

---

### Q24. A company migrates a 30 TB Windows SMB file share to AWS over a 10 Gbps Direct Connect. After the migration, on-prem applications must still access part of the data through an SMB share with low-latency local caching, while the data is stored in S3. Which two services should it use? (Choose two.)

- A. Snowball Edge for the initial copy
- B. AWS Transfer Family
- C. AWS DataSync for the initial migration
- D. AWS Application Migration Service
- E. Amazon S3 File Gateway for ongoing on-prem access

<details><summary>Answer</summary>

**C, E.** **DataSync** handles the one-time bulk copy over Direct Connect; **S3 File Gateway** provides an SMB share with a local cache backed by S3.

- A — 30 TB over 10 Gbps takes well under a day; no need to ship devices.
- B — for external SFTP/FTP users, not internal SMB shares.
- D — migrates servers, not file shares into S3.
</details>

---

### Q25. During migration planning, a team reviews a payroll system that was moved to new on-prem hardware last year. A contract with a regulator requires it to stay in the current data center for two more years, after which it will be reassessed. Which migration strategy should be recorded for it?

- A. Rehost
- B. Retire
- C. Relocate
- D. Retain

<details><summary>Answer</summary>

**D.** **Retain** means keeping the workload on-prem for now and revisiting it later, which fits a recently upgraded, compliance-bound system.

- A — Rehost moves the server to EC2, which the regulator contract forbids for now.
- B — Retire decommissions the system, but payroll is still needed.
- C — Relocate moves a hypervisor platform (for example to VMware Cloud on AWS), which still leaves the data center.
</details>

---

### Q26. A company runs a self-hosted customer support ticketing application on on-prem servers. Leadership decides to stop maintaining it and move all users to a commercial SaaS help-desk product. Which migration strategy is this?

- A. Replatform
- B. Repurchase
- C. Refactor
- D. Rehost

<details><summary>Answer</summary>

**B.** **Repurchase** ("drop and shop") replaces an existing application with a different product, usually SaaS.

- A — Replatform keeps the same application and applies small optimizations, such as moving its database to RDS.
- C — Refactor re-architects the same application with cloud-native services.
- D — Rehost lifts the same servers to EC2 unchanged.
</details>

---

### Q27. A company has already collected server inventory and utilization data for 400 applications with AWS Application Discovery Service. Architects want an automated analysis that suggests, per application, whether to rehost, replatform, or refactor and which target AWS services to use. What should they use?

- A. AWS Migration Hub Orchestrator
- B. AWS Compute Optimizer
- C. AWS Migration Hub Strategy Recommendations
- D. AWS Trusted Advisor

<details><summary>Answer</summary>

**C.** **Migration Hub Strategy Recommendations** analyzes discovered applications and recommends a migration strategy and target services.

- A — Orchestrator automates migration workflow steps; it does not choose the strategy.
- B — Compute Optimizer right-sizes resources already running in AWS.
- D — Trusted Advisor checks existing AWS accounts against best practices, not on-prem apps.
</details>

---

### Q28. A company wants to break a large on-prem monolith into microservices on AWS gradually. Each new microservice should take over specific API paths while all remaining requests continue to reach the legacy application, with routing managed across several AWS accounts. What should be used?

- A. AWS Migration Hub Refactor Spaces
- B. AWS Application Migration Service
- C. AWS Elastic Disaster Recovery
- D. AWS Database Migration Service

<details><summary>Answer</summary>

**A.** **Refactor Spaces** sets up the infrastructure for the **strangler fig** pattern, using API Gateway to route selected paths to new services and the rest to the legacy app across accounts.

- B — MGN rehosts whole servers; it does not split traffic between old and new components.
- C — DRS provides disaster recovery for servers, not incremental refactoring.
- D — DMS migrates database data, not application traffic.
</details>

---

### Q29. A company uses the Application Discovery Service Discovery Agent on its servers. The migration team wants to run ad hoc SQL queries over the collected network connection and process data to find hidden dependencies between applications. What is the most direct approach?

- A. Export the data to CSV and import it into Amazon RDS
- B. Query the data with Amazon CloudWatch Logs Insights
- C. Load the data into Amazon Redshift with AWS Glue jobs
- D. Turn on data exploration and query the data with Amazon Athena

<details><summary>Answer</summary>

**D.** With **data exploration** enabled, agent data streams to S3 and can be queried directly with **Amazon Athena** (and visualized with QuickSight).

- A — Manual CSV exports plus a database add effort and are not continuously updated.
- B — Discovery data is not delivered to CloudWatch Logs.
- C — Building ETL into Redshift is far more work than the built-in Athena option.
</details>

---

### Q30. A team is replicating 50 servers to AWS with AWS Application Migration Service (MGN). Before the planned cutover weekend, it must confirm that the servers boot in AWS and the application works, without stopping replication or affecting the source servers. What should it do?

- A. Perform the cutover launch, then roll back if tests fail
- B. Create AMIs from the staging area EBS volumes and launch them manually
- C. Launch test instances from MGN and validate them, then mark them ready for cutover
- D. Pause replication, take snapshots, and restore them to a separate VPC

<details><summary>Answer</summary>

**C.** MGN **test launches** start instances from the replicated data while replication continues, so the team can validate before the final **cutover launch**.

- A — Cutover is the final step and stops treating the source as primary; it is not a test.
- B — Manual AMIs bypass MGN's launch templates and tracking and add needless work.
- D — Pausing replication increases data lag and is unnecessary for testing.
</details>

---

### Q31. A company plans dozens of DMS migrations whose data volumes and change rates are hard to predict. The team does not want to choose, size, or scale replication instances for each task. What should it use?

- A. AWS DMS Serverless
- B. A Multi-AZ DMS replication instance
- C. DMS replication instances in an EC2 Auto Scaling group
- D. AWS Schema Conversion Tool

<details><summary>Answer</summary>

**A.** **DMS Serverless** automatically provisions and scales replication capacity, so no instance sizing is required.

- B — Multi-AZ adds resilience, but the team must still pick and size the instance.
- C — DMS replication instances are managed by DMS and cannot be placed in Auto Scaling groups.
- D — SCT converts schemas and code; it does not run or scale data replication.
</details>

---

### Q32. A company is migrating an on-prem Microsoft SQL Server database that contains stored procedures and views to Amazon Aurora MySQL. The application must stay online during migration, with only a short outage at cutover. Which **two** actions should the architect take? (Choose two.)

- A. Use AWS Application Migration Service to replicate the database server
- B. Convert the schema and code objects with AWS SCT or DMS Schema Conversion
- C. Take a native SQL Server backup and restore it into Aurora MySQL
- D. Run a DMS full load task and stop writes to the source until it finishes
- E. Run a DMS full load + CDC task until cutover

<details><summary>Answer</summary>

**B and E.** A heterogeneous migration needs **schema conversion** first (**SCT** or **DMS Schema Conversion**), then **DMS full load + CDC** keeps the target in sync so cutover downtime is minimal.

- A — MGN copies the whole server to EC2; the engine would still be SQL Server.
- C — SQL Server native backups cannot be restored into Aurora MySQL.
- D — A full load alone requires pausing writes, causing long downtime.
</details>

---

### Q33. A company protects its on-prem servers with AWS Elastic Disaster Recovery. After a site outage it failed over to AWS. The data center is now repaired, and the company wants to return production to on-prem with changes made in AWS during the outage. What should it do?

- A. Use AWS Application Migration Service to migrate the EC2 instances back
- B. Export the EC2 instances as VM images with VM Import/Export
- C. Copy the EBS snapshots to the data center with AWS DataSync
- D. Perform a failback with Elastic Disaster Recovery to the original source servers

<details><summary>Answer</summary>

**D.** **DRS failback** replicates the recovered EC2 instances back to on-prem servers, including changes made during the outage, then switches production back.

- A — MGN migrates into AWS; it is not used to return servers on-prem.
- B — VM export is a manual one-off copy without continuous replication of changes.
- C — DataSync moves files and objects, not bootable server volumes.
</details>

---

### Q34. An insurance company wants to move its COBOL batch and CICS applications off its mainframe quickly. It wants to keep the existing COBOL source code, recompile it, and run it on a managed runtime in AWS. Which approach fits?

- A. AWS Mainframe Modernization with AWS Blu Age refactoring
- B. AWS Mainframe Modernization replatforming with the Rocket Software runtime
- C. AWS Application Migration Service to rehost the mainframe
- D. AWS Lambda with a custom COBOL runtime

<details><summary>Answer</summary>

**B.** The **replatform** pattern of **Mainframe Modernization** keeps COBOL code and runs it on the **Rocket Software** (formerly Micro Focus) managed runtime.

- A — Blu Age converts COBOL to Java, which is a refactor, not keeping the code.
- C — MGN replicates x86 servers; it cannot rehost a mainframe.
- D — A custom Lambda runtime does not provide CICS or batch mainframe services.
</details>

---

### Q35. A company is consolidating from Microsoft Azure to AWS. It must copy several hundred TB from Azure Blob Storage to Amazon S3, then run scheduled incremental copies until cutover, with integrity verification and minimal custom code. What should it use?

- A. AWS DataSync
- B. AWS Transfer Family
- C. S3 Cross-Region Replication
- D. AWS Snowball Edge

<details><summary>Answer</summary>

**A.** **DataSync** supports other clouds (such as Azure Blob Storage) as sources and provides scheduling, incremental transfers, and integrity verification.

- B — Transfer Family offers SFTP/FTPS/FTP/AS2 endpoints; it does not pull data from Azure.
- C — S3 replication only works between S3 buckets.
- D — Snowball Edge cannot be attached to another cloud provider's storage.
</details>

---

### Q36. A company stores processed datasets in an S3 bucket. A Linux application in the same account now needs a nightly copy of one prefix on an Amazon EFS file system. The team wants a managed, scheduled transfer without deploying any servers or agents. What should it use?

- A. S3 Same-Region Replication with EFS as the destination
- B. AWS Storage Gateway S3 File Gateway mounted on the application
- C. An AWS DataSync task between the S3 and EFS locations, without an agent
- D. AWS Backup with a copy job from S3 to EFS

<details><summary>Answer</summary>

**C.** **DataSync** transfers between AWS storage services (S3, EFS, FSx) **without an agent** and supports schedules and filters.

- A — S3 replication can only target other S3 buckets.
- B — File Gateway is for on-prem access to S3, not for copying data into EFS.
- D — AWS Backup cannot restore S3 backups into an EFS file system.
</details>

---

### Q37. A DataSync task copies data from an on-prem NAS to Amazon S3 over the company's only internet link. During business hours, users complain that other applications slow down. Transfers must continue but use less bandwidth during the day. What is the simplest fix?

- A. Move the transfer to AWS Snowball Edge
- B. Enable S3 Transfer Acceleration on the bucket
- C. Deploy a second DataSync agent on the same network
- D. Configure a bandwidth limit on the DataSync task and schedule heavier runs at night

<details><summary>Answer</summary>

**D.** DataSync supports **bandwidth throttling** and **scheduling**, so the task can use less of the link during business hours.

- A — Shipping devices is unnecessary when the network transfer works and only needs throttling.
- B — Transfer Acceleration speeds up uploads; it would not reduce link usage.
- C — More agents would consume more bandwidth, not less.
</details>

---

### Q38. A retailer exchanges purchase orders and invoices with trading partners using EDI over the AS2 protocol. It wants a fully managed AS2 endpoint that stores received messages in Amazon S3, with no servers to run. What should it use?

- A. Amazon MQ with an AS2 plugin
- B. Amazon API Gateway with a Lambda backend
- C. AWS Transfer Family with an AS2 server
- D. AWS DataSync with an S3 location

<details><summary>Answer</summary>

**C.** **Transfer Family** supports **AS2** for B2B/EDI exchanges and stores messages in S3 as a managed service.

- A — Amazon MQ is a message broker for ActiveMQ/RabbitMQ, not an AS2 endpoint.
- B — Building AS2 signing, encryption, and receipts in Lambda is custom work.
- D — DataSync moves storage data; partners cannot send AS2 messages to it.
</details>

---

### Q39. An architect is designing an AWS Transfer Family solution. Which **two** statements are correct? (Choose two.)

- A. The FTP protocol is supported only on a VPC-hosted endpoint
- B. A public endpoint supports SFTP, FTPS, and FTP, and can use security groups
- C. Service-managed identities can authenticate FTPS users with passwords
- D. Files can be stored in Amazon S3 or Amazon EFS
- E. Files can be stored directly in Amazon FSx for Windows File Server

<details><summary>Answer</summary>

**A and D.** Unencrypted **FTP** is allowed only on **VPC endpoints**, and Transfer Family stores data in **S3** or **EFS**.

- B — Public endpoints support SFTP only and do not use security groups.
- C — Service-managed identities support SFTP with SSH keys only; FTPS needs AD or a custom IdP.
- E — FSx is not a Transfer Family storage backend.
</details>

---

### Q40. A company must move 20 TB of project files from an on-prem NFS server to Amazon S3 within one month. It has a dedicated, mostly idle 1 Gbps Direct Connect link, and the files must keep being updated until the final sync. What is the best approach?

- A. Order AWS Snowball Edge devices and ship the data
- B. Use AWS DataSync over Direct Connect with incremental syncs before cutover
- C. Use AWS Transfer Family and have users upload files via SFTP
- D. Use AWS Application Migration Service to replicate the NFS server

<details><summary>Answer</summary>

**B.** 20 TB over 1 Gbps takes about two days, well within a month, and **DataSync** handles incremental syncs of changing files until cutover.

- A — Offline devices add shipping time and cannot track ongoing changes.
- C — Manual SFTP uploads of 20 TB are slow and error-prone.
- D — MGN migrates servers to EC2, not files into S3.
</details>
