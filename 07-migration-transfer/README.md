# 07 — Migration & Transfer

> The exam gives you a migration scenario (servers, databases, files, mainframes, or
> petabytes of data) and asks for the right tool: plan with the 7 Rs, discover with
> Application Discovery Service, rehost with MGN, move databases with DMS, move files
> with DataSync or Transfer Family, and ship data offline when the network is too slow.

> Status note (2025): Migration Hub, Application Discovery Service, Refactor Spaces, Mainframe Modernization,
> and Snowball Edge are **closed to new customers** (successors: **AWS Transform**, **Data Transfer Terminal**). SAA-C03 still names them.

---

## 1. Migration strategy: the 7 Rs and phases

| R | What it means | Example |
|---|---|---|
| **Retire** | Decommission; nobody needs it | Old reporting app with no users |
| **Retain** | Keep on-prem for now (revisit later) | Recently upgraded or compliance-bound system |
| **Rehost** | **Lift and shift** to EC2, no code changes | VMs → EC2 with **MGN** |
| **Relocate** | Move the hypervisor platform as-is, no new hardware or app changes | vSphere → **VMware Cloud on AWS** |
| **Replatform** | **Lift, tinker, and shift** — small optimizations, same core architecture | Self-managed MySQL → **RDS**; app → Elastic Beanstalk |
| **Repurchase** | **Drop and shop** — move to a different product, usually SaaS | Self-hosted CRM → Salesforce |
| **Refactor** | Re-architect using cloud-native features | Monolith → Lambda/containers + DynamoDB |

- Effort and benefit grow from Rehost toward Refactor. Rehost is fastest; Refactor gives the most cloud benefit.
- **Phases**: **Assess** (business case, readiness, TCO) → **Mobilize** (discovery, landing zone, skills, detailed plan) → **Migrate and modernize** (move in waves, then optimize).

> Exam trigger: "migrate quickly with no code changes" → **Rehost**. "Move to managed DB with minimal changes" → **Replatform**.

---

## 2. AWS Migration Hub

- **Single place to track** migration progress across tools (MGN, DMS, partner tools) and accounts. You pick a **home region** for the data.
- Stores **discovery data** (from Application Discovery Service or CSV import); group servers into **applications**.
- **Strategy Recommendations** — analyzes discovered apps and suggests a strategy (rehost, replatform, refactor) and target services.
- **Orchestrator** — workflow templates that automate migration steps (for example rehost with MGN, SAP, SQL Server).
- **Refactor Spaces** — sets up infrastructure for incremental refactoring (**strangler fig** pattern): API Gateway routes traffic between the legacy app and new microservices across accounts.

> Gotcha: Migration Hub **tracks and plans**; it does not move servers or data itself.

---

## 3. AWS Application Discovery Service

Collects data about on-prem servers to plan the migration (sizing, dependencies, grouping).

| | Agentless Collector | Discovery Agent |
|---|---|---|
| Deployed as | OVA appliance in **VMware vCenter** | Software installed **on each server** (Linux/Windows) |
| Works for | VMware VMs only | **Physical servers and any VM** (any hypervisor, other clouds) |
| Collects | VM inventory, CPU/memory/disk utilization | Config, utilization, **running processes, network connections** |
| Dependency mapping | No | **Yes** |

- Data lands in the Migration Hub home region; view servers and dependencies there, or export to CSV.
- **Data exploration**: agent data streams to S3 and you query it with **Amazon Athena** (and visualize with QuickSight).

> Exam trigger: "need process and network dependency data" or "physical servers" → **Discovery Agent**. "VMware, no software on each VM" → **Agentless Collector**.

---

## 4. AWS Application Migration Service (MGN)

The primary **rehost (lift-and-shift)** service for physical, virtual, and cloud servers → EC2.

- Install the **AWS Replication Agent** on source servers (agentless replication is also available for vCenter).
- **Continuous block-level replication** of disks into a **staging area subnet** in your account (lightweight replication servers + low-cost EBS volumes).
- **Test launch** → verify → **cutover launch** when ready. Source keeps running, so **downtime is minutes** (the final cutover only).
- Launch templates control instance type, subnet, security groups; post-launch actions can modernize (e.g., install agents, convert OS licensing).
- Successor to **AWS Server Migration Service (SMS)** and **CloudEndure Migration** (both retired).

> Exam trigger: "migrate hundreds of VMs to EC2 with minimal downtime and no code changes" → **MGN**.

---

## 5. AWS Database Migration Service (DMS)

Migrates data between databases while **the source stays online**.

- Components: **replication instance** (managed EC2 that runs tasks) or **DMS Serverless** (auto-scales capacity), **source endpoint**, **target endpoint**, **replication task**.
- Task types: **Full load** (one-time copy, OK if writes can pause), **CDC only** (ongoing changes),
  **Full load + CDC** (copy, then keep in sync until cutover → **minimal downtime**).
- **Multi-AZ replication instance** — synchronous standby in another AZ for task resilience.
- **Homogeneous** (Oracle → RDS Oracle, MySQL → Aurora MySQL): DMS alone; schema comes over as-is.
- **Heterogeneous** (Oracle → Aurora PostgreSQL, SQL Server → MySQL): convert schema and code first with **AWS Schema Conversion Tool (SCT)** (desktop app) or **DMS Schema Conversion** (managed, in the console), then DMS moves the data.
- Sources: on-prem/EC2 databases, RDS/Aurora, Azure SQL, S3, MongoDB, and others.
- Targets: RDS, Aurora, **Redshift**, **DynamoDB**, **S3**, **Kinesis Data Streams**, **OpenSearch**, DocumentDB, Neptune, Kafka/MSK, and others.
- **Very large DBs + slow network**: SCT data extraction agents write to **Snowball Edge**, AWS loads it into S3, DMS loads the target and applies CDC.

> Gotcha: DMS moves **data**, not schema logic between different engines. "Different engine" → **SCT / DMS Schema Conversion + DMS**.

---

## 6. Elastic Disaster Recovery (DRS) — short

Continuous block-level replication of whole servers for **DR** (RPO seconds, RTO minutes, non-disruptive drills).
Full notes: [Storage → Elastic Disaster Recovery](../03-storage/README.md#7-elastic-disaster-recovery-drs).

### MGN vs DRS vs DMS

| | MGN | DRS | DMS |
|---|---|---|---|
| Goal | **One-time migration** (rehost) | **Ongoing DR** standby | **Database** migration/replication |
| Unit | Whole server (block-level) | Whole server (block-level) | Tables / rows (logical) |
| Ends with | Cutover, then stop replicating | Keeps replicating; failover/failback on demand | Cutover, or ongoing CDC |
| Engine change | No | No | Yes (with SCT / Schema Conversion) |

> Gotcha: MGN and DRS share the same replication technology. **Migrate** → MGN. **Recover** → DRS.

---

## 7. AWS Mainframe Modernization

Move mainframe (COBOL, PL/I, JCL, CICS, DB2/VSAM) workloads to AWS.

| Pattern | How | Result |
|---|---|---|
| **Refactor** | **AWS Blu Age** converts COBOL → **Java** automatically | Modern Java app on AWS |
| **Replatform** | Keep COBOL, run on **Rocket Software** runtime (formerly **Micro Focus**) | Same code, recompiled for AWS |

- **Managed runtime environment** — AWS runs the Blu Age or Rocket runtime for you (HA, scaling, monitoring).
- Blu Age refactoring now continues in **AWS Transform for mainframe**.

> Exam trigger: "mainframe COBOL application, modernize to AWS" → **Mainframe Modernization** (Blu Age to refactor, Rocket to replatform).

---

## 8. AWS DataSync

**Online** transfer service for files and objects — migrations, recurring syncs, data protection copies.

- **Sources**: **NFS, SMB, HDFS**, self-managed **object storage**, **other clouds** (e.g., Azure Blob, Google Cloud Storage), AWS storage.
- **Destinations**: **S3** (any class, including Glacier), **EFS**, **FSx** (Windows, Lustre, OpenZFS, NetApp ONTAP). Works in both directions.
- **Agent**: a VM (VMware, Hyper-V, KVM) or EC2 instance near the source storage. **No agent** for transfers between AWS storage services.
- Features: **scheduling**, **bandwidth throttling**, **incremental** transfers (only changed data), filters, **integrity verification**, CloudWatch logging.
- **Preserves metadata**: POSIX permissions, timestamps, SMB/NTFS ACLs.
- **Encrypted in transit** (TLS). Connect over the **internet**, or privately over **Direct Connect / VPN** using a **VPC (interface) endpoint**.

> Gotcha: DataSync is a **transfer/sync job**, not a mount point. For ongoing on-prem access to cloud storage use **Storage Gateway** ([Storage → Storage Gateway](../03-storage/README.md#8-storage-gateway)).

### Demo: move a file server to EFS with DataSync

1. Create an **EFS** file system with mount targets; its security group allows **NFS (TCP 2049)** from DataSync.
2. Deploy the **DataSync agent** VM next to the file server and **activate** it (choose public, FIPS, or VPC endpoint).
3. Create the **source location**: NFS (server hostname + export path) using the agent.
4. Create the **destination location**: EFS (file system, subnet, security group).
5. Create a **task**: verify data, preserve metadata, overwrite/delete options, bandwidth limit, schedule, logging.
6. **Start** the task; re-run for incremental syncs. Cutover: stop writes, run a final sync, mount EFS on clients.

---

## 9. AWS Transfer Family

Fully managed **SFTP, FTPS, FTP, and AS2** endpoints backed by **S3** or **EFS** — partners keep their file-transfer clients.

- **Protocols**: SFTP (SSH), FTPS (TLS), FTP (unencrypted — **VPC endpoint only**), AS2 (B2B/EDI).
- **Identity providers**: **service-managed** (users + SSH keys in the service, SFTP only),
  **AWS Directory Service** for Microsoft AD, or **custom** (your IdP via **Lambda** or **API Gateway**).
- **Endpoint types**:

| Endpoint | Access | Notes |
|---|---|---|
| **Public** | Internet | SFTP only; AWS-managed IPs, no security groups |
| **VPC (internal)** | VPC, DX/VPN | Security groups; all protocols |
| **VPC internet-facing** | Internet via **Elastic IPs** | **Static IPs** partners can allowlist; security groups |

- IAM role per user scopes access to bucket/prefix or EFS path. **Managed workflows** run post-upload steps (copy, tag, decrypt, delete, custom Lambda).

> Exam trigger: "partners upload via SFTP, data must land in S3, no servers to manage" → **Transfer Family**. "Static IP to allowlist" → VPC internet-facing endpoint with Elastic IPs.

---

## 10. Snow Family — offline transfer

Snowcone and Snowmobile are **retired**; **Snowball Edge** remains for existing customers ([Compute → Hybrid and edge](../02-compute/README.md#9-hybrid-and-edge-compute)).

- **Snowball Edge Storage Optimized** — data migration device (**210 TB**); Compute Optimized for edge processing.
- Flow: order a job → device ships → copy data (S3 adapter, NFS, or **AWS OpsHub** GUI) → ship back → AWS imports into **S3**.
- **Encryption** enforced with keys from **KMS**; **tamper-evident**, rugged enclosure; device is wiped after import.
- You **cannot import straight into Glacier** — import to S3, then a **lifecycle rule** moves objects to Glacier. **Rule of thumb**: if a network transfer would take **more than about a week**, ship a device.

### Online vs offline transfer time

Days ≈ TB × 8 ÷ (Gbps × 86.4) at 100% link use (real throughput is lower).

| Data | 100 Mbps | 1 Gbps | 10 Gbps |
|---|---|---|---|
| 10 TB | ~9 days | ~22 hours | ~2 hours |
| 100 TB | ~93 days | **~9–10 days** | ~22 hours |
| 1 PB | ~2.5 years | ~93 days | ~9–10 days |

> Example: 100 TB over 1 Gbps = 800,000,000 Mb ÷ 1,000 Mb/s = 800,000 s ≈ **9.3 days** (more with shared links) → ship a Snowball Edge.

---

## 11. Choosing a data transfer service

| Service | Online/offline | Best for | Not for |
|---|---|---|---|
| **DataSync** | Online | One-time or scheduled bulk copy of files/objects to S3/EFS/FSx | Ongoing local file access |
| **Transfer Family** | Online | External users/partners using SFTP/FTPS/FTP/AS2 into S3/EFS | Bulk migration of internal shares |
| **Storage Gateway** | Online (hybrid) | On-prem apps keep using NFS/SMB/iSCSI/tape backed by AWS | One-time migration |
| **Snowball Edge** | **Offline** | Tens of TB to PB with slow/no network | Fast, frequent syncs |
| **S3 Transfer Acceleration** | Online | Faster uploads to **one S3 bucket** from far-away clients via edge locations | EFS/FSx targets, on-prem shares |

---

## 12. Quick picker

| Need | Choose |
|---|---|
| Decide what to do with each app | 7 Rs (Migration Hub Strategy Recommendations) |
| Track migration status across tools | Migration Hub |
| Server inventory + dependencies (physical or any VM) | Application Discovery Service — Discovery Agent |
| Inventory VMware VMs without installing agents | Application Discovery Service — Agentless Collector |
| Lift-and-shift servers to EC2, minimal downtime | MGN |
| Continuous DR for servers | Elastic Disaster Recovery |
| Same-engine DB migration, source stays online | DMS (full load + CDC) |
| Different-engine DB migration | SCT / DMS Schema Conversion + DMS |
| Stream DB changes to Kinesis/S3/Redshift | DMS CDC |
| COBOL mainframe to Java | Mainframe Modernization (Blu Age) |
| Copy NFS/SMB/HDFS to S3/EFS/FSx online | DataSync |
| Partners need SFTP into S3 | Transfer Family |
| On-prem apps need a file share backed by S3 | Storage Gateway (S3 File Gateway) |
| 100s of TB, slow link, weeks to transfer | Snowball Edge |
| Global users upload large files to one bucket | S3 Transfer Acceleration |

## 13. Quick recap

- 7 Rs: Retire, Retain, Rehost, Relocate, Replatform, Repurchase, Refactor. Phases: assess → mobilize → migrate.
- Migration Hub tracks; Discovery Service collects (agent = processes + dependencies, agentless = VMware only).
- MGN = rehost with continuous block replication, test then cutover. DRS = same tech for DR.
- DMS: source stays online, full load + CDC, Multi-AZ instance; SCT for heterogeneous.
- DataSync = online bulk/scheduled copy, agent on-prem, verifies integrity, keeps metadata.
- Transfer Family = managed SFTP/FTPS/FTP/AS2 into S3/EFS; FTP only inside a VPC; EIPs for static IPs.
- Snowball Edge = offline, KMS-encrypted; import to S3, lifecycle to Glacier; use when the network takes > ~1 week.

## 14. Questions

See [`questions.md`](questions.md)
