# 09 — Security Services

> **Design Secure Architectures is 30% of the exam** — the largest domain. Expect questions
> on IAM least privilege and cross-account access, workforce vs customer identity, picking the
> right detection service, encryption with KMS/CloudHSM, secrets handling, and layered
> network/application protection (WAF, Shield, Network Firewall, Firewall Manager).

---

## 1. IAM — users, groups, roles, root

IAM is **global** (not regional) and free. Everything is **denied by default**.

| Identity | What it is | Credentials |
|---|---|---|
| **User** | A person or workload with long-term credentials | Password (console) and/or **access keys** (CLI/API) |
| **Group** | Collection of users; attach policies once | None (groups can't be nested, can't be a principal) |
| **Role** | Identity assumed by users, services, or other accounts | **Temporary** credentials from **STS** |

- **Root user**: full, unrestricted access. Best practice: enable **MFA**, **no access keys**, don't use it
  day to day, use it only for root-only tasks (e.g., close the account, change account settings/support plan).
  With Organizations you can **centrally manage root access** and remove root credentials from member accounts.
- **MFA**: virtual authenticator apps, **FIDO2 security keys / passkeys**, hardware TOTP tokens. Enforce with
  the `aws:MultiFactorAuthPresent` condition.
- **Access keys**: access key ID + secret. Rotate, never embed in code or AMIs. Prefer roles everywhere.
- **Least privilege**: grant only what is needed; start from AWS managed policies, then tighten.

### Roles for EC2 and other services

- EC2 gets a role through an **instance profile** (a container for one role). The app reads temporary,
  **auto-rotated** credentials from the **instance metadata service** (prefer IMDSv2).
- Lambda uses an **execution role**, ECS tasks a **task role**; services act for you via **service-linked roles**.

> Gotcha: "Application on EC2 needs to access S3/DynamoDB" → **IAM role via instance profile**, never access keys on the instance.

---

## 2. IAM policies and evaluation logic

| Policy type | Attached to | Grants? | Purpose |
|---|---|---|---|
| **Identity-based** (AWS managed, customer managed, inline) | User, group, role | Yes | What this identity can do |
| **Resource-based** (bucket policy, key policy, SQS, SNS, Lambda, role trust policy) | Resource | Yes, has a **`Principal`** | Who can access this resource, incl. **cross-account** |
| **Permissions boundary** | User or role | **No** — sets the **maximum** | Safe delegation (devs create roles but can't escalate) |
| **SCP** (Organizations) | OU / account | **No** — maximum | Guardrails for all identities in member accounts, **incl. their root user** |
| **RCP** (Organizations) | OU / account | **No** — maximum | Guardrails on **resources** (e.g., S3, KMS, STS) in member accounts |
| **Session policy** | Passed with `AssumeRole` / federation | **No** — maximum | Narrow one session further |

- **Effective permissions = intersection** of identity policy, boundary, SCPs/RCPs, and session policy.
- SCPs **do not affect the management account** and do not affect service-linked roles.

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Deny",
    "Action": "*",
    "Resource": "*",
    "Condition": { "StringNotEquals": { "aws:RequestedRegion": ["eu-west-1", "eu-central-1"] } }
  }]
}
```

- Elements: **Effect** (Allow/Deny), **Action**, **Resource** (ARNs), **Condition**, **Principal** (only in resource-based/trust policies).
- Policy variables such as `${aws:username}` allow per-user paths (e.g., S3 home folders).

| Condition key | Typical use |
|---|---|
| `aws:SourceIp` | Allow only from corporate public IPs (doesn't apply to requests via VPC endpoints) |
| `aws:SourceVpce` / `aws:SourceVpc` | S3 bucket reachable only via a specific VPC endpoint / VPC |
| `aws:PrincipalOrgID` | Resource policy: allow any principal from **my organization** without listing accounts |
| `aws:RequestedRegion` | Deny actions outside approved regions (usually in an SCP) |
| `aws:MultiFactorAuthPresent` | Require MFA for sensitive actions |
| `aws:SecureTransport` | Deny requests not using **HTTPS/TLS** (e.g., S3 bucket policy) |
| `aws:PrincipalTag` / `aws:ResourceTag` | **ABAC** — match tags on principal and resource |

**Evaluation logic**

1. **Explicit Deny** in any policy → **denied** (always wins).
2. An SCP/RCP, permissions boundary, or session policy doesn't allow → **denied**.
3. An **Allow** in an identity-based or resource-based policy → **allowed**.
4. Otherwise → **implicit deny**.

- **Same account**: an Allow in **either** the identity or the resource policy is enough.
- **Cross-account**: **both** must allow — identity policy in the caller's account **and** resource policy
  (or role trust policy) in the target account.

> Gotcha: SCPs and boundaries **never grant** anything. An Allow in an SCP doesn't help if the IAM policy is missing.

---

## 3. STS, cross-account access, and IAM auditing tools

- **`sts:AssumeRole`** returns temporary credentials for a role. The role's **trust policy** says who can assume
  it; its **permissions policy** says what it can do.
- **Cross-account role**: account B creates a role trusting account A; principals in A need `sts:AssumeRole` on that role ARN.
- **External ID** (`sts:ExternalId` condition in the trust policy) for **third-party** access — prevents the **confused deputy** problem.
- Federation: `AssumeRoleWithSAML` (corporate IdP), `AssumeRoleWithWebIdentity` (OIDC; prefer Cognito for apps).
- **IAM Access Analyzer**: **external access** findings (S3, KMS keys, roles, Lambda, SQS, secrets… shared outside
  your account/organization), **unused access** findings, **policy validation**, and **policy generation** from CloudTrail activity.
- **Credential report**: account-wide CSV of all users and status of passwords, access keys, MFA.
- **Last accessed information** (access advisor): which services an identity actually used → remove unused permissions.

---

## 4. IAM Identity Center (successor to AWS SSO)

- **Workforce** single sign-on to **many AWS accounts in AWS Organizations** and to SAML business apps.
  Renamed from **AWS Single Sign-On** in 2022.
- **Permission sets** (collections of policies) are assigned to users/groups per account → Identity Center creates
  matching **IAM roles** in each account; users get short-term credentials via the access portal or CLI.
- **Identity source** (one at a time):
  - **Identity Center directory** (built-in users/groups).
  - **Active Directory** — AWS Managed Microsoft AD, or self-managed AD via **AD Connector**.
  - **External IdP** — **SAML 2.0** sign-in + **SCIM** provisioning (Okta, Microsoft Entra ID, Google Workspace…).

> Gotcha: "Employees sign in once with corporate identities to many AWS accounts" → **IAM Identity Center**, not Cognito.

---

## 5. Amazon Cognito

**Customer identity** for your web and mobile apps — scales to millions of end users.

- **User pools (authentication)**: user directory with **sign-up / sign-in**, MFA, verification, account recovery.
  Returns **JWT tokens** (ID, access, refresh). **Federation** with social IdPs (Google, Facebook, Apple, Amazon),
  **SAML** and **OIDC**. **Hosted UI / managed login** pages; **Lambda triggers** to customize flows.
  Integrates with **ALB** (`authenticate-cognito` action) and **API Gateway** (Cognito authorizer).
- **Identity pools (AWS authorization)**: exchange a token for **temporary AWS credentials** mapped to IAM roles.
  Supports **unauthenticated (guest)** identities. Fine-grained access with policy variables (per-user S3 prefix,
  DynamoDB `dynamodb:LeadingKeys`).

| | Cognito user pool | Cognito identity pool | IAM Identity Center |
|---|---|---|---|
| Who | App end users (customers) | App end users, incl. guests | **Employees / workforce** |
| Gives you | Sign-up/sign-in, **JWTs** | **Temporary AWS credentials** | SSO to AWS accounts + SAML apps |
| Typical target | Your app, ALB, API Gateway | Direct calls to S3, DynamoDB… | AWS console/CLI across Organizations |
| Federation | Social, SAML, OIDC | User pool, social, SAML, OIDC | AD, SAML 2.0 + SCIM IdPs |

> Gotcha: "Mobile app users upload directly to their own S3 prefix" → user pool for sign-in + **identity pool** for AWS credentials.

---

## 6. AWS Directory Service

| Option | What it is | Choose when |
|---|---|---|
| **AWS Managed Microsoft AD** | Real Microsoft AD managed by AWS, DCs in **2 AZs** | AD in AWS (domain join, Kerberos, GPO, FSx for Windows, RDS SQL Server); **trusts** with on-prem AD |
| **AD Connector** | **Proxy** to your **on-prem AD**; stores no directory data in AWS | Use existing on-prem users for AWS (Identity Center, WorkSpaces); needs VPN/Direct Connect |
| **Simple AD** | Samba-based, AD-compatible, low cost | Small, basic AD needs; **no trusts** |

> Gotcha: "Keep users only on-premises, no directory data in the cloud" → **AD Connector**.
> "Trust relationship with on-prem AD" → **AWS Managed Microsoft AD**.

---

## 7. Amazon Verified Permissions

- Managed **fine-grained authorization** for **your own applications** (who can do what inside the app).
- Policies written in **Cedar**, stored in a **policy store**; the app calls `IsAuthorized`. RBAC + ABAC.
- Identity source can be Cognito user pools or OIDC IdPs. Not for AWS API permissions (that's IAM).

---

## 8. AWS CloudTrail

Records **API calls** (who, what, when, from where) — the audit log of your account.

| Event type | Logged by default? | Examples |
|---|---|---|
| **Management events** (control plane) | **Yes** | `CreateBucket`, `RunInstances`, `AttachRolePolicy`, console sign-in |
| **Data events** (high volume, extra cost) | **No** — enable on a trail | S3 `GetObject`/`PutObject`, Lambda `Invoke`, DynamoDB item-level |
| **Insights events** | **No** | Unusual API call rate or error rate |

- **Event history**: last **90 days** of management events, free, per region, no setup.
- **Trail** → log files in **S3** (optionally **CloudWatch Logs** for metric filters/alarms). Make it **multi-region**.
  An **organization trail** (management or delegated admin account) logs all member accounts.
- Encrypted with SSE-S3 by default; choose **SSE-KMS** for extra control.
- **Log file integrity validation**: hourly digest files (SHA-256, signed) prove logs weren't modified or deleted.
  Also protect the bucket (restrictive policy, **S3 Object Lock**, separate log-archive account).
- **CloudTrail Lake**: managed event data store, query with **SQL**, longer retention.
- **EventBridge** receives API call events → react in near real time (e.g., alert on `StopLogging` or root sign-in).
- Delivery to S3 is not instant (typically within minutes).

> Gotcha: "Who deleted this resource?" → **CloudTrail**. "What did the resource look like last Tuesday?" → **Config**.

---

## 9. AWS Config

- Records **resource configuration** and changes over time (configuration items, timeline, relationships).
  Regional — enable the **configuration recorder** in each region.
- **Rules**: **AWS managed** (e.g., `s3-bucket-public-read-prohibited`, `encrypted-volumes`, `restricted-ssh`) or
  **custom** (Lambda or Guard). Triggered **on change** or **periodically**.
- **Conformance packs**: rules + remediations deployed as one unit (also org-wide).
- **Aggregators**: multi-account, multi-region compliance view.
- **Remediation** with **SSM Automation** documents (manual or automatic).
- **Detective, not preventive** — flags non-compliance after the change. Prevent with SCPs/IAM.
- Paid per configuration item recorded and per rule evaluation.

---

## 10. AWS Artifact

- Self-service portal for **AWS compliance reports** (SOC, **PCI DSS**, **ISO**…) and **agreements**
  (e.g., **BAA** for HIPAA). Free. Proves **AWS's** side of shared responsibility — it doesn't assess your resources.

---

## 11. Amazon GuardDuty

**Intelligent threat detection** using ML, anomaly detection, and threat intelligence.

- **Foundational sources** (no agents, no need to enable these logs yourself): **CloudTrail management events**,
  **VPC Flow Logs**, **Route 53 Resolver DNS query logs**.
- **Protection plans**: **S3 Protection**, **EKS Protection** (audit logs), **Runtime Monitoring** (EKS, ECS incl. Fargate,
  EC2 — uses a security agent), **Malware Protection** for EC2 (agentless EBS scan) and for **S3** uploads,
  **RDS Protection** (suspicious logins), **Lambda Protection** (network activity).
- Detects crypto-mining, compromised credentials, calls from malicious IPs, port scans, exfiltration.
- **Findings → EventBridge** → Lambda/SNS/Step Functions for automated response; also to Security Hub.
- Multi-account via Organizations **delegated administrator**. Trusted IP lists, threat lists, suppression rules.

---

## 12. Amazon Inspector

**Automated, continuous vulnerability management.**

- **EC2**: software **CVEs** and **network reachability** — via the **SSM Agent** or **agentless** (EBS snapshot scan).
- **ECR container images**: on push and continuously as new CVEs are published.
- **Lambda**: vulnerable dependencies, plus **code scanning**.
- Risk score per finding; findings to **Security Hub** and **EventBridge**. Org-wide with delegated admin.
- Replaced **Inspector Classic** (own agent, manual assessment runs).

---

## 13. Amazon Macie

- Discovers **sensitive data (PII, financial data, credentials) in S3** using ML and pattern matching.
- Managed + **custom data identifiers** (regex); **automated sensitive data discovery** or targeted jobs.
- Also reports bucket posture (public, unencrypted, shared). Findings → **EventBridge** / Security Hub.

> Gotcha: Macie = **S3 only**. "Find PII in S3" → Macie.

---

## 14. Security Hub, Detective, Security Lake

- **Security Hub**: **aggregates findings** (GuardDuty, Inspector, Macie, Access Analyzer, Firewall Manager, partners)
  in **ASFF** format and runs **security standards**: **AWS Foundational Security Best Practices (FSBP)**,
  **CIS AWS Foundations Benchmark**, PCI DSS, NIST SP 800-53. Needs **AWS Config** for its controls.
  Cross-region aggregation, multi-account, findings → EventBridge. In 2025 the posture-check capability was
  renamed **Security Hub CSPM**; the new Security Hub correlates findings across these services.
- **Detective**: **investigation / root cause** — behavior graph from CloudTrail, VPC Flow Logs, GuardDuty findings, EKS audit logs.
- **Security Lake**: centralizes security logs (CloudTrail, VPC Flow Logs, Route 53, Security Hub, EKS audit, WAF,
  third-party) from all accounts/regions into an **S3 data lake in your account**, normalized to **OCSF**.
  Query with Athena or feed a SIEM.

| Service | Answers the question | Input / scope |
|---|---|---|
| **CloudTrail** | **Who** made which API call, when, from where? | API activity |
| **Config** | **What** is/was the configuration; is it **compliant**? | Resource configurations |
| **GuardDuty** | Is there an **active threat** / malicious behavior? | CloudTrail, Flow Logs, DNS + plans |
| **Inspector** | Which workloads have **software vulnerabilities** / exposure? | EC2, ECR images, Lambda |
| **Macie** | Where is **sensitive data** in S3? | S3 objects |
| **Security Hub** | Single pane: **aggregated findings + best-practice score** | Findings from other services |
| **Detective** | **Why/how** did this incident happen? | Graph of logs + findings |
| **Security Lake** | Where do I store/normalize all security logs? | Many sources → S3 (OCSF) |

---

## 15. AWS KMS — Key Management Service

Managed encryption keys integrated with almost every AWS service. Keys **never leave KMS unencrypted**
(FIPS-validated HSMs). **Regional**. Every key use is logged in **CloudTrail**. The old term "CMK" is now "**KMS key**".

| Key type | Who manages | Key policy | Rotation | Cost |
|---|---|---|---|---|
| **Customer managed** | You (create, policy, enable/disable, delete) | **You control** | Optional automatic (default **yearly**, configurable) + on-demand | Monthly fee + requests |
| **AWS managed** (`aws/s3`, `aws/ebs`…) | AWS, in your account | Can't change | Automatic, **yearly** | Requests only |
| **AWS owned** | AWS, shared across accounts | Not visible | AWS decides | Free |

- **Symmetric** (AES-256, default, used by AWS services) vs **asymmetric** (RSA/ECC — encrypt or **sign/verify**;
  public key downloadable for use outside AWS). Also HMAC keys.
- **Envelope encryption**: `Encrypt` handles only up to **4 KB**. For real data call **`GenerateDataKey`** → encrypt
  locally with the plaintext data key, store the **encrypted data key** next to the data.
- **Access**: every key has **exactly one key policy** (primary control); IAM policies work only if the key policy
  allows it. **Grants** give temporary, programmatic permissions (used by EBS, RDS…).
- **Rotation** keeps the same key ID/ARN; old key material is kept to decrypt old data.
- **Imported key material (BYOK)**: you own its durability; no automatic rotation (rotate manually: new key + **alias** switch).
- **Multi-Region keys**: same key ID and material in several regions → encrypt in one region, decrypt in another.
- Regular keys stay in their region → copying encrypted snapshots/AMIs cross-region re-encrypts with a destination-region key.
- **Cross-account**: key policy allows the other account **and** that account's IAM policy allows the key.
  Sharing encrypted snapshots/AMIs needs a **customer managed key** (AWS managed keys can't be shared).
- **Deletion**: scheduled with a **7–30 day** waiting period; disable first if unsure.
- Heavy S3 SSE-KMS traffic throttled → enable **S3 Bucket Keys**.

---

## 16. AWS CloudHSM

- **Single-tenant** HSMs in **your VPC**; current HSM type is **FIPS 140-3 Level 3** validated.
- **You manage** keys and HSM users. **AWS cannot access or recover your keys** — lose credentials, lose keys.
- **Cluster** of HSMs across **multiple AZs** for HA (keys sync); AWS manages hardware and backups.
- Standard APIs: **PKCS#11, JCE, OpenSSL, Microsoft CNG/KSP** — SSL/TLS offload, Oracle TDE, code signing.
- Can back a **KMS custom key store** → AWS service integrations with keys in your own HSMs.

| | KMS | CloudHSM |
|---|---|---|
| Tenancy | Multi-tenant managed service | **Single-tenant** dedicated HSMs |
| Key control | AWS operates HSMs; you control access via policies | **You alone** manage keys and users |
| APIs | KMS API, deep AWS service integration | PKCS#11, JCE, CNG, OpenSSL |
| HA / scaling | Built in | You size the cluster (HSMs across AZs) |
| Cost | Per key + per request | Per HSM per hour (much higher) |

> Gotcha: "Dedicated HSM, customer-exclusive key control, AWS must not have access" → **CloudHSM**.

---

## 17. Certificate Manager (ACM) and AWS Private CA

- **ACM**: **free public TLS certificates** for **ELB (ALB/NLB), CloudFront, API Gateway**, App Runner, etc.
  - **Automatic renewal** of ACM-issued certs — seamless with **DNS validation** (email validation needs action).
  - **Imported certificates** are **not auto-renewed** → monitor expiry (ACM events in EventBridge, Config rule).
  - **Regional**: cert must be in the ALB/API region. **CloudFront requires the cert in `us-east-1`**.
  - Classic model: public ACM certs **can't be exported** to EC2/on-prem servers. Since 2025 ACM also offers
    **exportable public certificates** for a fee.
- **AWS Private CA** (formerly ACM Private CA): managed **private** root/subordinate CAs for **internal** services —
  internal domains, **mTLS**, **IoT** device identity. Private certs via ACM can be exported and auto-renewed. Paid per CA.

---

## 18. Secrets Manager vs Systems Manager Parameter Store

- **Secrets Manager**: secrets encrypted with **KMS**, **automatic rotation** — managed for **RDS, Aurora, Redshift,
  DocumentDB**, custom via a **Lambda** rotation function. **Cross-region replication**; resource-based policies for
  cross-account. Integrates with RDS, ECS, EKS, Lambda, CloudFormation. Cost per secret per month + API calls.
- **Lab — RDS master password in Secrets Manager**: choose **"Manage master credentials in AWS Secrets Manager"**
  when creating/modifying the DB. RDS creates the KMS-encrypted secret and **rotates it automatically**
  (managed rotation, default **every 7 days**, no Lambda to write). Apps read it at runtime with IAM permission.

| | Secrets Manager | SSM Parameter Store |
|---|---|---|
| Purpose | **Secrets** with lifecycle | Config data + secrets (`SecureString` via KMS) |
| Rotation | **Built-in automatic rotation** | **None built in** |
| Cross-region replication | **Yes** | No |
| Organization | Versions with staging labels | Path **hierarchies**, versions |
| Size / count | Up to 64 KB per secret | Standard: 10,000 params, 4 KB; Advanced: 100,000, 8 KB, parameter policies |
| Cost | Per secret + API calls | **Standard tier free**; Advanced paid |

> Gotcha: "Rotate DB credentials automatically with least operational effort" → **Secrets Manager**.
> "Store config values / simple secrets cheaply, no rotation" → **Parameter Store**.

---

## 19. Security groups and NACLs (recap)

Covered in depth in [01 — VPC & Networking, section 3](../01-vpc-networking/README.md#3-security-groups-vs-network-acl).

- **Security group**: ENI level, **stateful**, **allow only**, can reference other SGs. Primary control.
- **NACL**: subnet level, **stateless** (allow return **ephemeral ports**), **allow + deny**, ordered rules.
- Block a specific IP → **NACL deny** (or a WAF IP set for HTTP traffic at CloudFront/ALB).

---

## 20. AWS WAF

**Layer 7** web application firewall.

- Attach a **web ACL** to **CloudFront, ALB, API Gateway (REST), AppSync, Cognito user pools, App Runner,
  Verified Access** (and Amplify). **Not NLB, not EC2 directly.**
- Rules: **IP sets**, **geo match**, string/regex, size constraints, **rate-based rules** (limit requests per IP or
  other key → HTTP floods, brute force), **SQL injection** and **XSS** statements.
- **Managed rule groups**: AWS Managed Rules (core rule set, known bad inputs, IP reputation…), **Bot Control**,
  account takeover/creation fraud prevention, AWS Marketplace sellers.
- Actions: **Allow, Block, Count, CAPTCHA, Challenge**; rules evaluated in priority order.
- Logs to CloudWatch Logs, S3, or Firehose. CloudFront web ACLs are global (managed in `us-east-1`); others regional.

---

## 21. AWS Shield

| | Shield Standard | Shield Advanced |
|---|---|---|
| Cost | **Free**, automatic for all customers | **Paid** — monthly fee per organization, 1-year commitment |
| Protection | Common **L3/L4** DDoS (SYN/UDP floods, reflection) | Larger L3/L4 + **L7** (with WAF, automatic app-layer mitigation) |
| Resources | All AWS customers | **CloudFront, Route 53, Global Accelerator, ELB, EC2 Elastic IPs** |
| Response team | No | **24x7 Shield Response Team (SRT, formerly DRT)**; needs Business/Enterprise support |
| Cost protection | No | **Credits for scaling charges** caused by DDoS |
| Visibility | Basic | Real-time metrics, attack reports, health-based detection |

> Gotcha: "DDoS experts during an attack + protection from DDoS-related bill spikes" → **Shield Advanced**.

---

## 22. AWS Network Firewall

- Managed **stateful and stateless** network firewall + **IPS** for VPC traffic.
- **Firewall endpoints in dedicated firewall subnets** (one per AZ); you **change route tables**
  (incl. IGW ingress routing) so traffic flows through them.
- **Suricata-compatible** IPS rules, **domain allow/deny lists** (egress filtering by SNI/Host header), 5-tuple rules, TLS inspection.
- Centralized inspection VPC with **Transit Gateway** for egress and east-west traffic of many VPCs.
- Related: **Route 53 Resolver DNS Firewall** blocks DNS queries for malicious domains from your VPCs.

---

## 23. AWS Firewall Manager

- **Central management** of firewall rules across all accounts in **AWS Organizations**; new accounts and
  resources are covered automatically.
- Policy types: **WAF**, **Shield Advanced**, **security groups**, **Network Firewall**, **Route 53 Resolver DNS Firewall**,
  NACLs, third-party firewalls.
- Prerequisites: **Organizations**, a Firewall Manager **administrator account**, and **AWS Config** enabled.

| Service | Layer / scope | Use for |
|---|---|---|
| **Security group** | L3/L4, ENI, stateful, allow only | Instance/resource access control |
| **NACL** | L3/L4, subnet, stateless, allow + deny | Subnet guardrail, block IPs |
| **WAF** | **L7** HTTP(S), CloudFront/ALB/API GW… | SQLi, XSS, bots, rate limiting, geo/IP blocking |
| **Shield Standard / Advanced** | DDoS, L3/L4 (+ L7 with WAF) | DDoS protection; Advanced adds SRT + cost protection |
| **Network Firewall** | L3–L7, VPC traffic | Stateful inspection, IPS, domain filtering, egress control |
| **Firewall Manager** | Organization-wide management | Enforce all of the above consistently across accounts |

---

## 24. Quick picker

| Need | Choose |
|---|---|
| EC2 app needs AWS API access | IAM role (instance profile) |
| Third party needs access to your account | Cross-account role + **external ID** |
| Cap permissions of roles developers create | Permissions boundary |
| Org-wide guardrail (deny regions, protect CloudTrail) | SCP |
| Bucket open only to my organization | `aws:PrincipalOrgID` in bucket policy |
| Find resources shared outside the account/org | IAM Access Analyzer |
| Employee SSO to many AWS accounts | IAM Identity Center |
| Sign-up/sign-in for app customers, social login | Cognito user pool |
| App users (incl. guests) need AWS credentials | Cognito identity pool |
| On-prem AD users, no directory data in AWS | AD Connector |
| Managed AD in AWS with trust to on-prem | AWS Managed Microsoft AD |
| Fine-grained authorization inside your app | Verified Permissions (Cedar) |
| Who made an API call | CloudTrail |
| Configuration history / compliance rules | AWS Config |
| AWS SOC/PCI reports, BAA | AWS Artifact |
| Compromised instances, crypto-mining, malicious IPs | GuardDuty |
| CVE scanning of EC2, ECR, Lambda | Inspector |
| PII in S3 | Macie |
| Central findings + CIS/FSBP checks | Security Hub |
| Root-cause investigation | Detective |
| Central security data lake (OCSF) | Security Lake |
| Managed keys with AWS integration | KMS customer managed key |
| Single-tenant HSM, exclusive key control | CloudHSM |
| Same key in two regions | KMS multi-Region key |
| Free public TLS for ALB/CloudFront | ACM (CloudFront → `us-east-1`) |
| Private certs / mTLS | AWS Private CA |
| Auto-rotate DB credentials | Secrets Manager |
| Cheap config parameters | SSM Parameter Store |
| SQLi/XSS/bots/rate limiting | WAF |
| DDoS response team + cost protection | Shield Advanced |
| VPC stateful inspection / IPS / domain egress filtering | Network Firewall |
| Same WAF/SG/Shield rules across all accounts | Firewall Manager |

## 25. Quick recap

- Explicit deny > allow > implicit deny. SCPs, boundaries, session policies only **limit**; cross-account needs both sides to allow.
- Prefer **roles** (temporary STS credentials) over access keys; root = MFA, no keys, rarely used.
- Workforce → **Identity Center**; customers → **Cognito** (user pool = JWTs, identity pool = AWS credentials).
- **CloudTrail** = who called the API (90-day history, trails to S3, integrity validation); **Config** = config history + rules (detective).
- **GuardDuty** = threats (no agents for core), **Inspector** = CVEs, **Macie** = PII in S3, **Security Hub** = aggregate + standards.
- **KMS**: customer managed / AWS managed / AWS owned; envelope encryption; key policy is primary; regional unless multi-Region.
- **CloudHSM**: single-tenant FIPS 140-3 L3, you own keys, AWS can't access them.
- **ACM**: free public certs, auto-renew (DNS), CloudFront cert in `us-east-1`, imported certs don't auto-renew.
- **Secrets Manager** = rotation + replication; **Parameter Store** = cheaper, no rotation.
- **WAF** = L7 on CloudFront/ALB/API GW (not NLB); **Shield Advanced** = SRT + cost protection;
  **Network Firewall** = VPC IPS; **Firewall Manager** = org-wide policies (needs Organizations + Config).

## 26. Questions

See [`questions.md`](questions.md)
