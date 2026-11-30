# 08 — Management & Governance

> The exam tests how you provision infrastructure repeatably (CloudFormation, CDK),
> observe it (CloudWatch, X-Ray), govern many accounts (Organizations, Control Tower, SCPs),
> and operate fleets without SSH (Systems Manager). Expect "least operational overhead"
> and "multi-account at scale" wording.

---

## 1. CloudFormation

Declarative **Infrastructure as Code** in **YAML or JSON**. A template is deployed as a **stack**; CloudFormation works out creation order and dependencies. No charge for the service itself — you pay for the resources.

- Template sections: `Parameters` (deploy-time inputs), `Mappings` (static lookups, e.g. AMI per region via `Fn::FindInMap`), `Conditions` (create only if true, e.g. `IsProd`), **`Resources` (the only required section)**, `Outputs` (show or **export** values).
- Intrinsic functions: `Ref`, `Fn::GetAtt`, `Fn::Sub`, `Fn::ImportValue`. Pseudo parameters: `AWS::Region`, `AWS::AccountId`.
- **Dynamic references** pull values from Parameter Store / Secrets Manager at deploy time (no secrets in templates).
- Demo flow: upload template → create stack → update via change set → delete stack (resources removed unless retained).

### Lifecycle and safety

- **Change sets** — preview what an update will add, modify, or **replace** before executing it.
- **Drift detection** — finds resources changed manually outside CloudFormation.
- **Rollback** — on failure the stack rolls back to the last known good state by default.
- **DeletionPolicy**: `Delete` (default for most), **`Retain`** (keep the resource), **`Snapshot`** (EBS, RDS, ElastiCache, Redshift, etc.). `UpdateReplacePolicy` does the same for replacements.
- **Stack policy** protects resources from updates; **termination protection** prevents stack deletion.
- **EC2 bootstrapping**: `cfn-init` (reads `AWS::CloudFormation::Init`: packages, files, services), **`cfn-signal`** + **`CreationPolicy`** (stack waits for success signals, otherwise times out and rolls back), `cfn-hup` (applies metadata changes).

### Reuse and scale

- **Nested stacks** (`AWS::CloudFormation::Stack`) — reuse components (e.g. a standard ALB) inside a parent stack; deployed together.
- **Cross-stack references** — `Outputs` → `Export`, consumed with **`Fn::ImportValue`**. An export can't be deleted/changed while imported. For independent lifecycles (network stack shared by app stacks).
- **StackSets** — one template to **many accounts and regions**. Service-managed permissions with Organizations **auto-deploy to new accounts** in target OUs.
- **CloudFormation Hooks** — proactively validate resources before provisioning.

> Exam trigger: "Same baseline (roles, Config rules) in every account/region of the organization" → **StackSets**.
> Gotcha: "Keep the RDS data when the stack is deleted" → `DeletionPolicy: Snapshot` (or `Retain`).

---

## 2. AWS CDK

- Define infrastructure in **TypeScript, JavaScript, Python, Java, C#/.NET, Go**; loops, classes, IDE support.
- CDK **synthesizes to CloudFormation** — deployment is still a CloudFormation stack.
- **Constructs**: **L1** = `Cfn*` classes, 1:1 with CloudFormation; **L2** = curated resources with sensible defaults and helpers (`bucket.grantRead(role)`); **L3 (patterns)** = multi-resource solutions (e.g. ALB + Fargate service).
- CLI: `cdk init` → **`cdk bootstrap`** (once per account/region: `CDKToolkit` stack with asset bucket, ECR repo, roles) → `cdk synth` → `cdk diff` → `cdk deploy` → `cdk destroy`.

```python
# Demo: S3 bucket in Python
s3.Bucket(self, "DemoBucket", versioned=True,
          removal_policy=RemovalPolicy.DESTROY, auto_delete_objects=True)
```

> Gotcha: L2 S3 buckets default to `RemovalPolicy.RETAIN` — `cdk destroy` leaves the bucket unless you change it.
> Exam trigger: "Define infrastructure in a familiar programming language" → **CDK**.

---

## 3. CloudWatch

### Metrics and alarms

- EC2 default: **basic monitoring every 5 minutes**; **detailed monitoring = 1 minute** (extra cost).
- Default EC2 metrics: CPU, network, disk I/O, status checks. **Memory and disk space usage are NOT included** → **CloudWatch agent**.
- **Custom metrics** via `PutMetricData`: standard (1 min) or **high resolution (down to 1 second)**.
- Retention rolls up: 1-minute data 15 days, 5-minute data 63 days, 1-hour data **15 months**.
- Alarm states: `OK`, `ALARM`, `INSUFFICIENT_DATA`. Actions: **SNS**, **Auto Scaling** policies, **EC2 stop/terminate/reboot/recover**, Systems Manager OpsItems, Lambda.
- **EC2 recover** moves the instance to new hardware keeping instance ID, private/Elastic IPs, and metadata.
- **Composite alarms** combine alarms with AND/OR/NOT to cut noise. **Anomaly detection** = ML band instead of a fixed threshold.

### Logs

- **Log group** (retention, KMS encryption) → **log streams**. Default retention **never expires**; set 1 day–10 years.
- **Metric filters** turn log patterns (e.g. `ERROR`) into metrics → alarms.
- **Logs Insights** — interactive query language over logs. **Live Tail** — interactive streaming.
- **Subscription filters** — near real-time stream to **Lambda, Kinesis Data Streams, Data Firehose**, OpenSearch (via Lambda); cross-account log aggregation.
- **Export to S3** — batch export task, **not real-time** (use a Firehose subscription for near real-time).

### Agent, dashboards, and insights

- **Unified CloudWatch agent** — system metrics (memory, disk, processes) **and logs** from EC2 **and on-premises**; config can live in Parameter Store. Replaces the older Logs agent.
- **Dashboards** — global, can mix regions and **accounts** (cross-account observability).
- **Synthetics canaries** probe URLs/APIs on a schedule even with no real traffic. **RUM** = real-user client-side performance.
- **Container Insights** (ECS, EKS, Kubernetes), **Lambda Insights** (function-level system metrics).
- **EventBridge** was formerly **CloudWatch Events**.

> Exam trigger: "Monitor memory utilization of EC2" → **CloudWatch agent** + custom metric.

---

## 4. AWS X-Ray

- **Distributed tracing** across microservices, Lambda, API Gateway, ECS, EC2, SNS/SQS.
- **Trace** → **segments** (per service) → **subsegments** (downstream calls, SQL, HTTP). **Service map** (trace map) shows latency and errors between components.
- **Annotations** = key/value **indexed** for filter expressions. **Metadata** = not indexed.
- **Sampling** rules limit cost (default: first request each second + 5% of the rest).
- Sending data: X-Ray **daemon** (UDP 2000) on EC2/ECS or **AWS Distro for OpenTelemetry (ADOT)**. **Lambda**: enable **active tracing**. Needs IAM permission to write traces.
- AWS steers instrumentation to **OpenTelemetry** — X-Ray SDKs and daemon are in maintenance mode; prefer ADOT for new apps.

> Exam trigger: "Find which microservice causes latency / errors end to end" → **X-Ray**.

### CloudWatch vs CloudTrail vs Config vs X-Ray

| Service | Answers | Example |
|---|---|---|
| **CloudWatch** | How is it performing? Metrics, logs, alarms | CPU > 80% → scale out |
| **CloudTrail** | **Who** made which API call, when, from where | Who deleted the bucket? |
| **Config** | Resource **configuration** over time; is it compliant? | Are all EBS volumes encrypted? |
| **X-Ray** | Where is time spent inside one request across services? | Slow checkout call |

CloudTrail and Config details: [../09-security/README.md](../09-security/README.md).

---

## 5. Health Dashboard, Managed Prometheus, Managed Grafana

**AWS Health Dashboard**
- **Service health** — public status of AWS services. **Your account health** (formerly Personal Health Dashboard) — events **affecting your resources** (scheduled maintenance, EC2 retirement). Organizational view across accounts.
- Health events → **EventBridge** → SNS / Lambda / SSM Automation.
- **AWS Health API** requires **Business, Enterprise On-Ramp, or Enterprise Support**.

**Amazon Managed Service for Prometheus (AMP)** — serverless Prometheus-compatible **metrics store**, **PromQL**, ingest via remote write / ADOT, typical for EKS/ECS.
**Amazon Managed Grafana (AMG)** — managed Grafana workspaces; data sources CloudWatch, AMP, X-Ray, OpenSearch, Timestream, Athena, ...; sign-in via IAM Identity Center or SAML.

> Exam trigger: "Act automatically when AWS schedules maintenance on our instances" → **Health + EventBridge**.

---

## 6. Trusted Advisor, Compute Optimizer, Launch Wizard

**Trusted Advisor** — best-practice checks: **cost optimization, performance, security, fault tolerance, service limits (quotas), operational excellence**.
- Basic / Developer Support: **core security checks + service quotas** only.
- Business, Enterprise On-Ramp, Enterprise: **all checks**, API access, organizational view.

**Compute Optimizer** — ML **rightsizing** from CloudWatch utilization history.
- Covers **EC2, Auto Scaling groups, EBS, Lambda, ECS on Fargate, RDS/Aurora**, plus commercial software licenses.
- Opt-in; 14 days of history by default (longer with paid enhanced infrastructure metrics). Memory-aware recommendations need the **CloudWatch agent**.

**Launch Wizard** — guided deployment of **SAP, Microsoft SQL Server (Always On), Active Directory** and other enterprise apps: describe requirements, it sizes and deploys resources (via CloudFormation) using AWS best practices.

> Gotcha: Trusted Advisor = broad checklist. Compute Optimizer = deep compute rightsizing.

---

## 7. AWS Organizations

- **Management account** (pays, creates/invites accounts) + **member accounts** in **OUs** under a **root**.
- **Consolidated billing**: one bill, **aggregated usage for volume discounts**, **RI and Savings Plans discounts shared** (sharing can be turned off).
- Feature sets: **consolidated billing only** vs **all features** (required for SCPs and other policies).
- `aws:PrincipalOrgID` condition in resource policies = "anyone from my organization". Delegated administrators for security services.

| Policy | Purpose |
|---|---|
| **SCP** (service control policy) | **Maximum permissions** for IAM users/roles in member accounts |
| **RCP** (resource control policy) | Maximum permissions on **resources** (S3, KMS, STS, SQS, Secrets Manager, ...) — data perimeter |
| **Tag / Backup / AI services opt-out** | Standardize tags; org-wide AWS Backup plans; opt out of content use for AI service improvement |

### SCP rules

- **Never grant permissions** — effective access = IAM allow **AND** SCP allow, and no explicit deny.
- Apply to **all users and roles, including the member account root user**; **not to the management account**; not to service-linked roles.
- Inherited down the OU tree; an action must be allowed at **every level**.
- **Deny-list** (default): keep `FullAWSAccess`, add explicit `Deny` (deny regions, deny leaving the org, deny disabling CloudTrail).
- **Allow-list**: remove `FullAWSAccess`, allow only listed services.

> Gotcha: "Admin in a member account still can't use a region" → an SCP denies it; IAM can't override.

---

## 8. AWS Control Tower

Sets up and governs a multi-account **landing zone** on top of Organizations.

- Shared accounts: **management**, **Log Archive** (central CloudTrail/Config logs), **Audit** (security team cross-account access).
- **Account Factory** — provision baseline accounts (built on Service Catalog; also Account Factory for Terraform).
- **IAM Identity Center** for SSO into all accounts. Dashboard shows compliance and landing zone drift.

| Control (guardrail) | Implemented with | Effect |
|---|---|---|
| **Preventive** | **SCPs** (and RCPs) | Block the action |
| **Detective** | **AWS Config rules** | Detect and report noncompliance |
| **Proactive** | **CloudFormation Hooks** | Check resources before provisioning |

> Exam trigger: "Many new accounts with best-practice governance, least effort" → **Control Tower**.

---

## 9. AWS Systems Manager (SSM)

**Managed node requirements**: **SSM Agent** (preinstalled on Amazon Linux, Windows Server and many other AMIs) + **IAM instance profile** (`AmazonSSMManagedInstanceCore`) + network path to SSM (internet/NAT or **VPC interface endpoints**). On-premises: **hybrid activation** (activation code + ID; nodes get `mi-` IDs).

| Capability | What it does |
|---|---|
| **Session Manager** | Shell **without SSH keys, inbound ports, or bastions**; IAM-controlled; logs to **S3 / CloudWatch Logs**; port forwarding |
| **Run Command** | Run scripts on many nodes by tag, with rate and error controls |
| **Patch Manager** | Patch using **patch baselines** (auto-approval rules) in **maintenance windows**; compliance reports |
| **Automation** | **Runbooks** (restart, create AMI, remediate), triggered by EventBridge or Config remediation |
| **State Manager** | Keep nodes in a defined state (associations on a schedule) |
| **Inventory** | Collect installed software/config; sync to S3 for Athena |
| **Fleet Manager / OpsCenter** | UI to manage nodes / central queue of operational issues (**OpsItems**) |
| **Parameter Store** | Hierarchical config and secrets (`/app/prod/db-url`) |

| | Parameter Store | Secrets Manager |
|---|---|---|
| Content | `String`, `StringList`, **`SecureString` (KMS)** | Secrets (DB credentials, API keys) |
| Tiers | **Standard** (free, 4 KB) / **Advanced** (paid, 8 KB, parameter policies) | — |
| Automatic rotation | No | **Yes** (managed for RDS/Aurora and others, Lambda for custom) |
| Cross-region replication | No | Yes |

> Exam trigger: "Rotate RDS passwords automatically" → **Secrets Manager**. "Store config cheaply" → **Parameter Store**.
> Gotcha: Instance missing in SSM → check agent, **instance profile**, and outbound access / VPC endpoints.

---

## 10. Service Catalog, License Manager, Proton

**Service Catalog**
- Admins publish **products** (CloudFormation templates, also Terraform) in **portfolios**, grant them to IAM users/groups/roles, share across accounts.
- **Launch constraint** — an **IAM role Service Catalog uses to provision**, so users **don't need permissions on the underlying services**. **Template constraint** restricts parameter values (e.g. only `t3.micro`).

**License Manager**
- Track **BYOL** licenses (Microsoft, Oracle, SAP, IBM, ...) by vCPU, core, socket, or instance via **license configurations**; **hard limits block launches** over the limit.
- Integrates with **Dedicated Hosts** (host resource groups), Organizations/RAM sharing, SSM inventory for on-premises.

**AWS Proton** — platform teams publish environment/service templates for developer self-service. AWS has announced **end of support for Proton** — low priority for the exam.

> Exam trigger: "Self-serve approved stacks without broad IAM permissions" → **Service Catalog**.

---

## 11. Resource Groups, Tag Editor, Resource Explorer, Resilience Hub

- **Resource Groups** — group by **tag query** or **CloudFormation stack**; act on a group (SSM Run Command, patching).
- **Tag Editor** — find resources across regions and **bulk add/edit/remove tags**. Enforce tagging with **tag policies**; activate **cost allocation tags** in Billing.
- **Resource Explorer** — search resources **across regions** (aggregator index) and **accounts** in the organization; no extra charge.
- **Resilience Hub** — define an app (CloudFormation, Terraform, Resource Groups, EKS), set a **resiliency policy with RTO/RPO**, **assess**, get recommendations (architecture changes, alarms, SOPs, **FIS** experiments).

> Exam trigger: "Validate the architecture meets RTO/RPO targets" → **Resilience Hub**.

---

## 12. Resource Access Manager (RAM)

Share resources with **accounts, OUs, or the whole organization** — no duplication, no extra charge.

- **VPC subnets** (**VPC sharing**: participants launch resources into the owner's subnets, can't modify them).
- **Transit Gateway**, **Route 53 Resolver rules**, prefix lists, IPAM pools, Network Firewall policies.
- **License Manager configurations**, **Aurora DB clusters** (cross-account cloning), Capacity Reservations, Dedicated Hosts.

> Exam trigger: "Many accounts must use one central network / Transit Gateway" → **RAM**.

---

## 13. Quick picker

| Need | Choose |
|---|---|
| Declarative IaC / IaC in a programming language | CloudFormation / CDK |
| One template to many accounts/regions | CloudFormation StackSets |
| Preview changes / detect manual changes | Change sets / drift detection |
| EC2 memory/disk metrics, on-prem logs | CloudWatch agent |
| Alert on log errors | Metric filter + alarm |
| Near real-time log streaming | Subscription filter (Lambda/Firehose/Kinesis) |
| Reduce alarm noise | Composite alarm |
| Probe an endpoint without users | CloudWatch Synthetics |
| Trace requests across microservices | X-Ray / ADOT |
| AWS events affecting my resources | Health Dashboard + EventBridge |
| Managed Prometheus / Grafana | AMP / AMG |
| Best-practice checks, quotas | Trusted Advisor |
| Rightsizing EC2/EBS/Lambda/RDS | Compute Optimizer |
| Guided SAP / SQL Server deployment | Launch Wizard |
| Central billing, account guardrails | Organizations + SCPs |
| Multi-account landing zone | Control Tower |
| Shell without SSH/bastion | Session Manager |
| Patch fleet on schedule | Patch Manager + maintenance windows |
| Config values / rotated secrets | Parameter Store / Secrets Manager |
| Approved self-service products | Service Catalog |
| Track BYOL licenses | License Manager |
| Check RTO/RPO | Resilience Hub |
| Share subnets / TGW across accounts | RAM |

## 14. Quick recap

- CloudFormation: change sets, drift, StackSets, `DeletionPolicy Retain/Snapshot`, `cfn-signal` + `CreationPolicy`, nested vs cross-stack exports.
- CDK synthesizes to CloudFormation; bootstrap once per account/region; L1/L2/L3 constructs.
- CloudWatch: EC2 basic 5 min / detailed 1 min; memory needs the agent; alarms → SNS/ASG/EC2 recover; Logs export to S3 is not real-time.
- X-Ray: annotations indexed, metadata not; Lambda active tracing; OpenTelemetry is the future.
- Health API and full Trusted Advisor need Business Support or higher.
- SCPs set limits, never grant, don't affect the management account.
- Control Tower: preventive = SCP, detective = Config, proactive = CloudFormation Hooks.
- SSM needs agent + instance profile + network path; Session Manager replaces bastions.
- Service Catalog launch constraint = users don't need underlying permissions.
- RAM shares subnets, TGW, Resolver rules across accounts.

## 15. Questions

See [`questions.md`](questions.md)
