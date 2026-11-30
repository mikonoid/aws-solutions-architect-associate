# 10 — Designing for Security

> "Design Secure Architectures" is the largest exam domain (30%). This cross-cutting topic does
> not re-teach each service — it lists the **security controls to turn up** per service category
> (identity, network, data, detection, response) and the exam patterns that trigger them.
> Service details live in the linked topics.

---

## 1. Design principles (Well-Architected Security pillar)

### 7 design principles

| Principle | What it means in practice |
|---|---|
| **Implement a strong identity foundation** | Least privilege, separation of duties, centralized identity (IAM Identity Center), **no long-term credentials** — use roles |
| **Maintain traceability** | Log and monitor everything: CloudTrail, Config, VPC Flow Logs, CloudWatch; alert and act automatically |
| **Apply security at all layers** | Defense in depth: edge (CloudFront/WAF/Shield) → VPC → subnet (NACL) → instance (SG) → OS → app → data |
| **Automate security best practices** | Security as code: CloudFormation templates, Config rules with remediation, SCPs, golden AMIs |
| **Protect data in transit and at rest** | Classify data; encrypt with KMS, TLS everywhere, tokenization, access control |
| **Keep people away from data** | No direct access or manual processing; Session Manager instead of SSH, dashboards instead of DB consoles |
| **Prepare for security events** | Incident-response runbooks, game days, automated detection and response |

### Focus areas (best-practice areas)

1. **Security foundations** — shared responsibility, multi-account governance (Organizations, Control Tower).
2. **Identity and access management** — human vs machine identities, permissions management.
3. **Detection** — logging, findings (GuardDuty, Security Hub, Config).
4. **Infrastructure protection** — network and compute protection.
5. **Data protection** — classification, encryption at rest and in transit.
6. **Incident response** — prepare, simulate, automate response.
7. **Application security** — secure SDLC, scanning (Inspector, CodeGuru), supply-chain integrity.

> Gotcha: "Grant only the permissions required" = **least privilege**; "different people approve vs
> execute" = **separation of duties**. Both sit under "strong identity foundation".

---

## 2. Shared Responsibility Model

- **AWS — security OF the cloud**: physical data centers, hardware, global network, hypervisor, managed-service software.
- **Customer — security IN the cloud**: data, IAM, encryption choices, network config (SG/NACL), guest OS and apps (where you manage them).

| Responsibility | EC2 (IaaS) | RDS (managed) | Lambda / S3 / DynamoDB (serverless/abstract) |
|---|---|---|---|
| Physical, hardware, hypervisor | AWS | AWS | AWS |
| Guest OS patching | **Customer** | AWS | AWS |
| DB engine / runtime patching | **Customer** | AWS (you pick the maintenance window / version) | AWS |
| Network config (SG, NACL, subnets) | Customer | Customer (SG, subnets, public access flag) | Customer for VPC-attached Lambda; endpoint/bucket policies |
| IAM, access policies | Customer | Customer | Customer (roles, bucket/resource policies) |
| Encryption choice, key management | Customer | Customer (enable at creation) | Customer (key type, default encryption) |
| Your data and code | Customer | Customer | Customer |

**Shared controls** (both parties, in their own context):

- **Patch management** — AWS patches the infrastructure; you patch guest OS and apps.
- **Configuration management** — AWS configures infrastructure; you configure your OS, DBs, apps.
- **Awareness and training** — AWS trains its staff; you train yours.

> Gotcha: the more managed the service, the more shifts to AWS — but **data, IAM, and encryption
> settings are always the customer's**.

---

## 3. Network services

Details: [VPC & Networking](../01-vpc-networking/README.md),
[SG vs NACL](../01-vpc-networking/README.md#3-security-groups-vs-network-acl),
[Security services](../09-security/README.md).

| Layer | Controls to turn up |
|---|---|
| **Edge** | **CloudFront** + **WAF** web ACL (SQLi/XSS, rate-based rules, managed rules) + **Shield** (Standard free; **Advanced** for L3/4/7 DDoS, SRT, cost protection) |
| **Edge → origin** | **CloudFront OAC** so S3 is reachable only via CloudFront; **geo restriction**; **signed URLs** (one file) / **signed cookies** (many files) for private content |
| **Load balancer** | TLS listener with an **ACM** certificate, modern TLS security policy; WAF on **ALB**; ALB built-in auth (Cognito/OIDC) |
| **VPC perimeter** | Private subnets for app/DB tiers, **NAT gateway** for outbound only, **Network Firewall** for stateful/IPS/domain filtering |
| **Subnet / instance** | **NACL** (stateless, can deny IPs) + **SGs** (stateful, SG-to-SG references) |
| **AWS service access** | **VPC endpoints** (gateway: S3/DynamoDB; interface: most others) + **endpoint policies**; **PrivateLink** to expose a service to other VPCs without peering |
| **DNS** | **Route 53 Resolver DNS Firewall** — block/allow outbound DNS queries to domain lists (data exfiltration, malware domains) |
| **Hybrid** | **Site-to-Site VPN** (IPsec); **Direct Connect is not encrypted by default** → **MACsec** (supported dedicated connections) or **VPN over DX** |
| **Visibility** | **VPC Flow Logs** (metadata only — no payload) to CloudWatch Logs / S3 / Firehose; Traffic Mirroring for packet content |

- CloudFront custom certificates must be in ACM **us-east-1**; ALB/NLB certificates in the load balancer's Region.
- **End-to-end encryption**: terminate TLS at ALB and **re-encrypt** to targets, or use NLB TCP pass-through.
- **Firewall Manager** applies WAF, Shield Advanced, SGs, Network Firewall, and DNS Firewall policies across an Organization.

> Gotcha: "Block a specific malicious IP" → **NACL deny** or **WAF IP set**, not a security group.
> "Users bypass CloudFront and hit the S3 URL directly" → **OAC** + bucket policy allowing only the distribution.

---

## 4. Storage

Details: [Storage](../03-storage/README.md).

### S3

| Control | What it does |
|---|---|
| **Block Public Access** | Account/bucket-level override that stops public ACLs/policies. **On by default for new buckets** |
| **Object Ownership = Bucket owner enforced** | **Disables ACLs**; access only via policies. Default for new buckets |
| **Bucket policy conditions** | Deny if `aws:SecureTransport` = `false` (force HTTPS); allow only from `aws:SourceVpce` (a VPC endpoint); allow only `aws:PrincipalOrgID` (your Organization) |
| **Default encryption** | **SSE-S3** applied to all new objects by default; can set SSE-KMS / DSSE-KMS as default |
| **SSE-KMS** | KMS key, CloudTrail-auditable key use, key-policy control; **S3 Bucket Keys** cut KMS request costs |
| **DSSE-KMS** | Dual-layer server-side encryption (compliance requiring two layers) |
| **SSE-C** | You supply the key with each request (HTTPS required); AWS does not store it |
| **Versioning + MFA Delete** | Recover from overwrite/delete; MFA Delete is enabled by the **root user** via CLI/API |
| **Object Lock** | WORM: **Governance** (privileged users can override) vs **Compliance** (no one, incl. root, until retention ends); **legal hold**; requires versioning |
| **Access Points** | Per-application policies on a shared bucket; can be **VPC-only** |
| **Pre-signed URLs** | Time-limited GET/PUT with the signer's permissions — no IAM user needed for the client |
| **Logging / discovery** | Server access logs, **CloudTrail data events** (object-level API), **Macie** for PII discovery |

**Lab theme — "Enable encryption and versioning for S3"**: Properties → *Default encryption*
(SSE-S3 or SSE-KMS, enable Bucket Key) → *Bucket Versioning: Enable* → verify a re-uploaded object
gets a new version ID and shows the encryption type; add a bucket policy denying non-TLS requests.

> Gotcha: default encryption only applies to **new** objects. Encrypt existing objects with
> **S3 Batch Operations** (copy in place) or a re-upload.

### EBS, EFS, FSx, Backup

- **EBS**: enable **encryption by default** (per account, per Region). Snapshots of encrypted volumes are encrypted.
  Encrypt an unencrypted volume: snapshot → **copy with encryption** → create volume.
  To **share** an encrypted snapshot cross-account, use a **customer managed key** and share the key (the AWS managed `aws/ebs` key cannot be shared). Encrypted snapshots cannot be made public.
- **EFS**: encryption at rest chosen **at creation**; in transit via the mount helper (`-o tls`); **IAM authorization** + file system policy (can require TLS); **access points** enforce POSIX user and root directory per app.
- **FSx**: data encrypted at rest (KMS); FSx for Windows integrates with **Active Directory** and supports SMB encryption in transit.
- **AWS Backup Vault Lock**: WORM for backups. **Compliance mode** becomes immutable after a grace period — no one can delete backups or change retention; **governance mode** allows privileged users to manage it.

---

## 5. Compute

Details: [Compute](../02-compute/README.md).

### EC2

- **IAM role via instance profile** — never store access keys on instances.
- **IMDSv2** (session token, `HttpTokens=required`) — mitigates SSRF credential theft; can be the account default.
- **SSM Session Manager** instead of SSH/bastions: no inbound ports, no keys, IAM-controlled, session logs to S3/CloudWatch.
- **Inspector** — continuous CVE and network-reachability scanning; **Patch Manager** — patch baselines and maintenance windows.
- **Golden AMIs** built and hardened with **EC2 Image Builder**; EBS **encryption by default**.
- **Nitro Enclaves** — isolated environment with no persistent storage, no interactive access, no external networking; attestation integrates with KMS (process PII/keys).

### Containers

| Control | ECS | EKS |
|---|---|---|
| App permissions | **Task role** (your code's AWS calls) | **IRSA** (IAM roles for service accounts) or **EKS Pod Identity** |
| Platform permissions | **Task execution role** (pull ECR image, write logs, fetch secrets) | Node IAM role |
| Secrets | Inject from **Secrets Manager / Parameter Store** in the task definition | Secrets Manager / External Secrets, KMS envelope encryption of K8s secrets |

- **ECR image scanning**: basic (on push) or **enhanced** (continuous, via Inspector); immutable tags; KMS encryption.

> Gotcha: "Container can't pull image / can't read secret at startup" → **execution role**.
> "App code gets AccessDenied on S3/DynamoDB" → **task role**.

### Lambda, Elastic Beanstalk, Lightsail

- **Execution role** = what the function can do; **resource-based policy** = who can invoke it (S3, SNS, other accounts).
- **VPC access** to reach private resources; then use NAT or **VPC endpoints** for AWS APIs.
- Environment variables are encrypted at rest with KMS; use a **customer managed key** for control, and prefer Secrets Manager for secrets.
- **Code signing** (AWS Signer) — only trusted, unaltered code can be deployed.
- **Elastic Beanstalk**: service role + EC2 instance profile, HTTPS on the load balancer, managed platform updates.
- **Lightsail**: simple per-instance firewall, managed SSL for its load balancer/CDN — limited controls; outgrow to EC2/VPC.

---

## 6. Databases

Details: [Databases](../04-databases/README.md).

- **Network isolation**: DB subnet group in **private subnets**, SG allowing only the app SG, "publicly accessible" = No.
- **Encryption at rest** (KMS) only **at creation** for RDS/Aurora/DocumentDB/Neptune — existing DB: snapshot → copy encrypted → restore.
- **TLS in transit**; enforce it (`rds.force_ssl` for PostgreSQL/SQL Server, `require_secure_transport` for MySQL/MariaDB).
- **IAM database authentication** (MySQL, MariaDB, PostgreSQL, Aurora) — short-lived tokens, no passwords.
- **Secrets Manager** with **automatic rotation** (managed rotation for RDS master passwords).
- **RDS Proxy** can **enforce IAM auth** and reads DB credentials from Secrets Manager.
- **Database Activity Streams** (Aurora, RDS for Oracle/SQL Server) — near-real-time activity to Kinesis, protected from DBAs (separation of duties).
- Audit/error logs → **CloudWatch Logs**.

| Engine | Controls |
|---|---|
| **DynamoDB** | Always encrypted at rest: **AWS owned** (default), **AWS managed**, or **customer managed** key; fine-grained IAM with `dynamodb:LeadingKeys` (row-level per user) and `dynamodb:Attributes`; **gateway endpoint** |
| **ElastiCache (Redis OSS/Valkey)** | **AUTH** token or **RBAC** users (IAM auth on newer versions), **TLS** in transit, encryption at rest, private subnets |
| **Redshift** | KMS encryption, **enhanced VPC routing** (COPY/UNLOAD traffic stays in the VPC), audit logging, private cluster |
| **DocumentDB / Neptune** | VPC-only, encryption at creation, TLS (DocumentDB on by default); Neptune supports IAM auth |

> Gotcha: "Each mobile user may read/write only their own items" → Cognito identity + IAM policy with
> **`dynamodb:LeadingKeys`** = `${cognito-identity.amazonaws.com:sub}`.

---

## 7. Application integration

Details: [Application integration](../05-application-integration/README.md).

- **SQS / SNS**: **SSE-KMS** (SQS also has SSE-SQS); **access policies** for cross-account and service principals (scope with `aws:SourceArn`); **interface VPC endpoints**.
- Service publishing to a KMS-encrypted queue/topic (S3 events, SNS, EventBridge) needs a **customer managed key** whose key policy allows that service principal.
- **API Gateway**:
  - Auth: **IAM (SigV4)**, **Cognito user pool authorizer**, **Lambda authorizer** (custom tokens); HTTP APIs also have **JWT authorizers**.
  - **Resource policies** — restrict by account, source IP, or VPC endpoint; **private APIs** (REST) reachable only via an `execute-api` interface endpoint.
  - **WAF** on REST APIs; **throttling** and usage plans (API keys are for metering, **not** authentication).
  - **mTLS** on custom domain names for client-certificate authentication.
- **EventBridge**: event bus **resource policies** for cross-account events; IAM roles for targets.
- **Step Functions**: state machine **execution role** with least privilege per task.

---

## 8. Data and analytics services

Details: [Data & ML](../06-data-ml/README.md).

| Service | Controls |
|---|---|
| **Kinesis Data Streams** | Server-side encryption with KMS, interface endpoint, IAM per stream |
| **Data Firehose** | SSE with KMS for the stream; encryption at destination (S3 SSE-KMS) |
| **Glue** | **Data Catalog encryption** (metadata + connection passwords); **security configurations** for job S3/CloudWatch/bookmark encryption; connections in your VPC with SSL |
| **Lake Formation** | Central fine-grained permissions: database/table/**column/row/cell**, **LF-tags** — instead of complex S3 bucket policies |
| **Athena** | **Workgroups** enforce query-result encryption and location, per-team limits; Lake Formation permissions apply |
| **EMR** | **Security configurations**: at rest (EMRFS S3, local disks), in transit (TLS), **Kerberos** auth, Lake Formation integration; private subnets |
| **QuickSight** | **Row-level security** and column-level security (Enterprise); VPC connection to private sources |
| **SageMaker** | Run in **VPC**, **disable direct internet access** for notebooks, network isolation for training jobs, KMS for volumes/outputs |

---

## 9. Migration and transfer

Details: [Migration & Transfer](../07-migration-transfer/README.md).

- **DataSync**: data encrypted in transit with **TLS**; agent can talk through a **VPC (PrivateLink) endpoint**; destination encryption (S3 SSE, EFS/FSx at rest).
- **Transfer Family**: prefer **SFTP/FTPS**; plain **FTP only with a VPC (internal) endpoint**, never public; S3/EFS backend encrypted.
- **Snowball**: data encrypted with **KMS-managed 256-bit keys** (keys never stored on the device); tamper-resistant enclosure, TPM, E Ink label; device erased after import.
- **DMS**: **SSL** on source/target endpoints; **KMS** encrypts replication storage and endpoint connection info.
- **MGN**: replication encrypted in transit (TLS); staging EBS volumes encrypted with KMS.

---

## 10. Management and governance services

Details: [Management & Governance](../08-management-governance/README.md).

- **CloudTrail**: **organization trail** (all accounts, all Regions), **log file integrity validation** (digest files), SSE-KMS, delivered to an S3 bucket with **Object Lock** in a dedicated **log-archive account**; enable **data events** where needed (off by default).
- **Config**: managed/custom rules, **conformance packs**, **automatic remediation** via SSM Automation, aggregator across accounts.
- **Organizations**: **SCPs** cap what principals in member accounts can do; **RCPs** cap what can be done to resources (data perimeter). Neither grants permissions; neither applies to the management account.
- **Control Tower**: landing zone with log-archive and audit accounts; controls (guardrails) — **preventive** (SCP/RCP), **detective** (Config), **proactive** (CloudFormation hooks).
- **Systems Manager Parameter Store**: **SecureString** encrypted with KMS (no built-in rotation — use Secrets Manager for rotation).
- **CloudFormation**: **stack policies** (block updates to critical resources), **termination protection**, **service role** (users need only `iam:PassRole`), `DeletionPolicy: Retain`/`Snapshot`, dynamic references for secrets.
- **Service Catalog**: **launch constraints** — products launch with a specified IAM role, so end users need no direct permissions.

---

## 11. Security services (meta view)

Details: [Security](../09-security/README.md).

- **Enable org-wide via delegated administrator**: GuardDuty, Security Hub, Inspector, Macie, Detective — auto-enable for new accounts.
- **Security Hub** aggregates findings and runs standards (AWS Foundational Security Best Practices, CIS, PCI DSS).
- **Detective** — investigate root cause using a behavior graph from CloudTrail, VPC Flow Logs, and GuardDuty findings.
- **Automated response**: finding → **EventBridge rule** → **Lambda** or **SSM Automation** (e.g., swap to an isolation SG, snapshot the volume, revoke keys, notify via SNS).
- **Incident response**: prepare runbooks, isolated forensics account, pre-provisioned access; practice with game days.
- **KMS**: **key policy** is the primary control; separate **key administrators** from **key users**; automatic rotation for customer managed keys; grants for temporary delegation; multi-Region keys.
- **CloudHSM**: single-tenant, FIPS-validated HSMs where **you** manage users and keys (AWS cannot access them); can back a KMS custom key store.

### Data protection: in transit vs at rest per service

| Service | In transit | At rest |
|---|---|---|
| S3 | HTTPS; enforce with `aws:SecureTransport` deny | SSE-S3 (default), SSE-KMS, DSSE-KMS, SSE-C, client-side |
| EBS | Encrypted between instance and volume when the volume is encrypted | KMS; encryption by default per Region |
| EFS | TLS via mount helper | KMS, chosen at creation |
| RDS / Aurora | TLS, enforce via parameter | KMS, chosen at creation |
| DynamoDB | HTTPS endpoints | Always on: AWS owned / AWS managed / customer managed key |
| ElastiCache | TLS (always on for serverless; opt-in for node-based clusters) | Same: always on for serverless; opt-in for node-based |
| SQS / SNS | HTTPS | SSE-SQS / SSE-KMS |
| Kinesis Data Streams | HTTPS | SSE with KMS |
| ELB / CloudFront | TLS with ACM certificates | n/a |
| Direct Connect | **Not encrypted** — MACsec or VPN over DX | n/a |
| Lambda | HTTPS | Env vars encrypted with KMS |

---

## 12. Quick picker

| Requirement | Control |
|---|---|
| No access keys on EC2 / containers | IAM role (instance profile, task role, IRSA/Pod Identity) |
| Admin shell without SSH/bastion/open ports | SSM Session Manager |
| Mitigate SSRF stealing instance credentials | Enforce IMDSv2 |
| Force HTTPS to S3 | Bucket policy deny on `aws:SecureTransport` = false |
| S3 only via a specific VPC endpoint | Bucket policy condition `aws:SourceVpce` |
| S3 only via CloudFront | OAC + bucket policy for the distribution |
| Immutable logs/records (WORM) | S3 Object Lock (Compliance) / Backup Vault Lock |
| Protect against accidental deletion in S3 | Versioning + MFA Delete |
| Encrypt existing unencrypted RDS | Snapshot → encrypted copy → restore |
| DB passwords rotated automatically | Secrets Manager rotation |
| Per-user item access in DynamoDB | IAM condition `dynamodb:LeadingKeys` |
| Column/row-level access to data lake | Lake Formation |
| Block SQLi/XSS, rate limiting | WAF on CloudFront/ALB/API Gateway |
| Large DDoS protection + response team | Shield Advanced |
| Filter outbound domains / IPS in VPC | Network Firewall (DNS-level: Route 53 Resolver DNS Firewall) |
| Encrypt Direct Connect traffic | MACsec or Site-to-Site VPN over DX |
| Stop member accounts leaving a Region / disabling CloudTrail | SCP |
| Tamper-evident audit logs | CloudTrail log file validation + Object Lock bucket |
| Detect noncompliant resources and auto-fix | Config rules + SSM Automation remediation |
| Single-tenant HSM, customer-controlled keys | CloudHSM |
| Automated response to findings | GuardDuty → EventBridge → Lambda/SSM |

## 13. Quick recap

- 7 principles: identity, traceability, all layers, automate, data in transit/at rest, keep people away, prepare.
- AWS = security **of** the cloud; you = security **in** the cloud; more managed = less for you, never zero.
- Layer network controls: CloudFront/WAF/Shield → ALB TLS → NACL → SG → private subnets → VPC endpoints.
- S3: Block Public Access, ACLs disabled, TLS-only policy, SSE-KMS + Bucket Key, versioning, Object Lock.
- Encryption at creation: EFS, RDS/Aurora — fix via snapshot copy (RDS) or data migration (EFS); EBS via encrypted snapshot copy.
- Roles everywhere (instance profile, task role, IRSA, Lambda execution role); IMDSv2; Session Manager.
- Govern org-wide: org CloudTrail, Config, SCPs/RCPs, Control Tower, delegated admin for security services.
- Respond automatically: EventBridge + Lambda/SSM; investigate with Detective.

## 14. Questions

See [`questions.md`](questions.md)
