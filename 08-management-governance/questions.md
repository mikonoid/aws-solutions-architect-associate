# 08 — Management & Governance: practice questions

> Format: question → options → correct answer with why the others are wrong.
> Try to answer first, then expand the answer.

---

### Q1. A security team must deploy the same IAM roles and AWS Config rules to every account in an AWS Organization, including accounts created in the future, across three regions. What is the most operationally efficient approach?

- A. Run a CloudFormation stack manually in each account and region
- B. Use nested stacks from a parent stack in the management account
- C. Use CloudFormation StackSets with service-managed permissions and automatic deployment to the target OUs
- D. Write a CDK app and run `cdk deploy` from each account

<details><summary>Answer</summary>

**C.** **StackSets** deploy one template to many accounts and regions; with Organizations integration they **auto-deploy to new accounts** added to the OU.

- A — manual, does not scale, misses new accounts.
- B — nested stacks stay in one account/region.
- D — still per-account manual deployments.
</details>

---

### Q2. A CloudFormation stack contains an RDS instance. When the stack is deleted, the team needs to keep a copy of the data with the least effort. What do you set?

- A. `DeletionPolicy: Snapshot` on the RDS resource
- B. Termination protection on the stack
- C. A stack policy that denies `Update:Delete`
- D. `DeletionPolicy: Delete` with automated backups enabled

<details><summary>Answer</summary>

**A.** `DeletionPolicy: Snapshot` takes a final snapshot before the resource is deleted (`Retain` would keep the whole instance).

- B — blocks deletion entirely; not what was asked.
- C — stack policies protect against updates, not stack deletion.
- D — automated backups are removed with the instance.
</details>

---

### Q3. Before updating a production stack, an engineer must know whether the change will replace the database resource. What should they use?

- A. Drift detection
- B. Stack policy
- C. Rollback triggers
- D. A change set

<details><summary>Answer</summary>

**D.** **Change sets** preview the add/modify/**replace** impact of an update before you execute it.

- A — compares live resources to the template; does not preview updates.
- B — can block updates, but doesn't show what would change.
- C — roll back after a deployment issue; no preview.
</details>

---

### Q4. A CloudFormation stack launches an EC2 instance that installs software at boot. The stack reports `CREATE_COMPLETE` before the software is ready, and dependent resources fail. How do you fix it?

- A. Add `DependsOn` to the dependent resources
- B. Add a `CreationPolicy` to the instance and call `cfn-signal` from user data after installation
- C. Increase the instance size
- D. Use a stack policy

<details><summary>Answer</summary>

**B.** `CreationPolicy` makes CloudFormation wait for success signals from **`cfn-signal`**; on timeout or failure, the stack rolls back.

- A — only waits for the instance resource to be created, not for the software.
- C — unrelated to signaling.
- D — protects resources from updates.
</details>

---

### Q5. A networking team manages a VPC stack. Several application teams, each with their own stacks and release cycles, need the VPC and subnet IDs. What is the best approach?

- A. Hard-code the IDs in each application template
- B. Put the VPC template as a nested stack inside every application stack
- C. Export the IDs in the network stack `Outputs` and reference them with `Fn::ImportValue`
- D. Use a StackSet for the application stacks

<details><summary>Answer</summary>

**C.** **Cross-stack references** share values between independently managed stacks.

- A — brittle, breaks when IDs change.
- B — would create a new VPC per application stack.
- D — StackSets are for multi-account/region deployment, not value sharing.
</details>

---

### Q6. A developer runs `cdk deploy` for the first time in a new account and region, and it fails because the asset bucket and deployment roles don't exist. What should they run?

- A. `cdk bootstrap`
- B. `cdk synth`
- C. `cdk diff`
- D. `cdk init`

<details><summary>Answer</summary>

**A.** `cdk bootstrap` creates the `CDKToolkit` stack (asset S3 bucket, ECR repo, IAM roles) once per account/region.

- B — only generates the CloudFormation template locally.
- C — shows differences against the deployed stack.
- D — scaffolds a new project locally.
</details>

---

### Q7. Operations wants alarms on memory utilization and free disk space of EC2 instances. These metrics don't appear in CloudWatch. What do you do?

- A. Enable detailed monitoring
- B. Enable VPC Flow Logs
- C. Use AWS Config rules
- D. Install the CloudWatch agent on the instances and publish the metrics

<details><summary>Answer</summary>

**D.** Memory and disk space are OS-level metrics; the **CloudWatch agent** collects them as custom metrics.

- A — only increases frequency to 1 minute for default metrics.
- B — network traffic metadata only.
- C — configuration compliance, not utilization metrics.
</details>

---

### Q8. An application writes logs to CloudWatch Logs. The team wants an email whenever more than 10 `ERROR` lines appear in 5 minutes. Which steps are required? (Choose two.)

- A. Export the log group to S3 and query with Athena
- B. Create a metric filter on the log group matching `ERROR`
- C. Enable X-Ray active tracing
- D. Create a CloudWatch alarm on the filter's metric with an SNS topic action
- E. Use Logs Insights scheduled queries only

<details><summary>Answer</summary>

**B, D.** A **metric filter** turns matching log lines into a metric; an **alarm** on that metric notifies via **SNS**.

- A — batch, not near real-time alerting.
- C — tracing, not log pattern counting.
- E — Logs Insights is for interactive analysis; metric filter + alarm is the standard pattern.
</details>

---

### Q9. Logs from many CloudWatch log groups must be delivered to S3 in near real time for a data lake. What is the best solution?

- A. Schedule `CreateExportTask` every minute
- B. Create subscription filters that send logs to Amazon Data Firehose with an S3 destination
- C. Install the CloudWatch agent configured to write to S3
- D. Use Trusted Advisor to export logs

<details><summary>Answer</summary>

**B.** **Subscription filters** stream log events in near real time; **Firehose** buffers and delivers to S3.

- A — export tasks are batch, not real-time, and not designed for continuous use.
- C — the agent sends to CloudWatch Logs, not S3.
- D — unrelated.
</details>

---

### Q10. An on-call team gets paged by many individual alarms during a single incident. They want one page only when high CPU **and** high error rate occur together. What do you use?

- A. A CloudWatch composite alarm
- B. CloudWatch anomaly detection
- C. An SNS FIFO topic
- D. A CloudWatch dashboard

<details><summary>Answer</summary>

**A.** **Composite alarms** combine alarm states with AND/OR/NOT to reduce noise.

- B — dynamic thresholds for one metric; doesn't combine conditions.
- C — ordering of messages, not alarm logic.
- D — visualization only.
</details>

---

### Q11. A single EC2 instance without an Auto Scaling group must automatically move to healthy hardware when its underlying host fails, keeping the same instance ID and Elastic IP. What do you configure?

- A. An Auto Scaling group with min = max = 1
- B. An EventBridge rule that launches a new instance from an AMI
- C. A CloudWatch alarm on `StatusCheckFailed_System` with the EC2 **recover** action
- D. A CloudWatch alarm with the EC2 **reboot** action on CPU utilization

<details><summary>Answer</summary>

**C.** The **recover** action moves the instance to new hardware, keeping instance ID, private IPs, Elastic IPs, and metadata.

- A — replaces the instance with a new ID (and the question says no ASG).
- B — new instance, new ID; custom work.
- D — reboot does not fix a host hardware failure, and CPU isn't the right signal.
</details>

---

### Q12. Developers using X-Ray need to search traces by `customerId` in the console. How should they record it?

- A. As segment metadata
- B. In the sampling rule
- C. As a CloudWatch Logs field
- D. As an annotation

<details><summary>Answer</summary>

**D.** **Annotations** are indexed key/value pairs usable in filter expressions.

- A — metadata is not indexed, so it can't be searched.
- B — sampling rules control how many requests are recorded.
- C — not part of X-Ray trace search.
</details>

---

### Q13. A company wants to detect broken checkout flows on its website at night when there are no real users. What should they use?

- A. CloudWatch RUM
- B. CloudWatch Synthetics canaries
- C. X-Ray sampling rules
- D. AWS Health Dashboard

<details><summary>Answer</summary>

**B.** **Synthetics canaries** run scripted checks against endpoints/UI on a schedule, regardless of real traffic.

- A — measures real users only.
- C — traces existing requests; no traffic, no traces.
- D — reports AWS-side events, not your app.
</details>

---

### Q14. When AWS schedules maintenance or retirement for EC2 instances in any account, the company wants a Lambda function to open a ticket automatically. What is the best solution?

- A. An EventBridge rule for AWS Health events that targets the Lambda function
- B. A CloudWatch alarm on CPUUtilization
- C. Trusted Advisor checks with weekly email
- D. CloudTrail logs analyzed with Athena daily

<details><summary>Answer</summary>

**A.** **AWS Health** publishes account-specific events to **EventBridge**, which can invoke Lambda.

- B — maintenance events are not metrics.
- C — not about scheduled AWS events.
- D — CloudTrail records API calls, not AWS maintenance notices; also not real-time.
</details>

---

### Q15. A company on the Basic Support plan wants all Trusted Advisor checks, including cost optimization, plus programmatic access. What must they do?

- A. Enable Compute Optimizer
- B. Enable all features in AWS Organizations
- C. Upgrade to Business (or Enterprise On-Ramp/Enterprise) Support
- D. Enable AWS Config in all regions

<details><summary>Answer</summary>

**C.** The **full set of Trusted Advisor checks** and API access require **Business Support or higher**. Basic/Developer get core security and service quota checks only.

- A — a different service; doesn't unlock Trusted Advisor checks.
- B — enables SCPs, not Trusted Advisor checks.
- D — configuration compliance, unrelated.
</details>

---

### Q16. A company suspects many EC2 instances, EBS volumes, and Lambda functions are over-provisioned. They want ML-based rightsizing recommendations using historical utilization. What do they use?

- A. AWS Budgets
- B. Trusted Advisor service limits checks
- C. AWS Cost and Usage Report
- D. AWS Compute Optimizer

<details><summary>Answer</summary>

**D.** **Compute Optimizer** analyzes CloudWatch utilization and recommends instance types, volume types, and Lambda memory sizes.

- A — alerts on spend; no rightsizing.
- B — quotas, not sizing.
- C — raw billing data; you would build analysis yourself.
</details>

---

### Q17. An SCP attached to an OU denies all actions outside `eu-west-1`. Which statements are true? (Choose two.)

- A. An IAM user with `AdministratorAccess` in a member account in that OU can't launch EC2 in `us-east-1`
- B. The SCP also grants `ec2:*` in `eu-west-1` to every user in the OU
- C. The SCP does not restrict users in the management account
- D. The member account root user is not affected by the SCP
- E. SCPs only work with the "consolidated billing only" feature set

<details><summary>Answer</summary>

**A, C.** SCPs set maximum permissions for every principal in member accounts and **don't affect the management account**.

- B — SCPs never grant permissions; IAM policies still must allow.
- D — SCPs **do** apply to the member account root user.
- E — SCPs require **all features**.
</details>

---

### Q18. In AWS Control Tower, a control must report (not block) S3 buckets that have versioning disabled. Which kind of control is it and what implements it?

- A. Preventive control implemented with an SCP
- B. Detective control implemented with AWS Config rules
- C. Proactive control implemented with CloudFormation Hooks
- D. Preventive control implemented with IAM permissions boundaries

<details><summary>Answer</summary>

**B.** **Detective** controls use **AWS Config rules** to detect and report noncompliance.

- A — preventive controls block actions via SCPs.
- C — proactive controls check resources before provisioning through CloudFormation.
- D — Control Tower doesn't use permissions boundaries for controls.
</details>

---

### Q19. Administrators must get shell access to EC2 instances in private subnets with no NAT gateway, no bastion host, and no inbound ports. Which are required? (Choose two.)

- A. An inbound security group rule for port 22 from the admins' IPs
- B. An IAM instance profile with `AmazonSSMManagedInstanceCore` and a running SSM Agent
- C. An Elastic IP on each instance
- D. VPC interface endpoints for Systems Manager (`ssm`, `ssmmessages`, `ec2messages`)
- E. A key pair distributed to all administrators

<details><summary>Answer</summary>

**B, D.** **Session Manager** needs the agent plus instance permissions, and — without internet access — **VPC interface endpoints** to reach Systems Manager.

- A — Session Manager needs no inbound ports.
- C — public IPs aren't needed and break the private design.
- E — no SSH keys are needed.
</details>

---

### Q20. An application needs database credentials that rotate automatically every 30 days with minimal custom code. Where should the credentials be stored?

- A. AWS Secrets Manager with rotation enabled
- B. Parameter Store standard `String` parameter
- C. Parameter Store `SecureString` parameter
- D. An encrypted S3 object read at startup

<details><summary>Answer</summary>

**A.** **Secrets Manager** provides built-in automatic rotation (managed rotation for RDS/Aurora and others).

- B — not encrypted, no rotation.
- C — encrypted with KMS but has no native rotation.
- D — requires custom rotation and access logic.
</details>

---

### Q21. A company must install OS security patches on hundreds of EC2 and on-premises servers every Sunday 02:00–04:00, approving critical patches 7 days after release. What is the least-effort solution?

- A. A cron job with `yum update` on every server
- B. AWS Config remediation with a Lambda function
- C. Systems Manager Patch Manager with a custom patch baseline and a maintenance window (on-premises servers registered via hybrid activation)
- D. Rebuild servers weekly from new AMIs using CloudFormation

<details><summary>Answer</summary>

**C.** **Patch Manager** applies **patch baselines** (with auto-approval delay) during **maintenance windows**, for EC2 and hybrid nodes.

- A — no central control or compliance reporting.
- B — Config detects drift; patching via custom Lambda is extra work.
- D — doesn't cover on-premises servers; heavy effort.
</details>

---

### Q22. Developers must be able to launch an approved, preconfigured EMR environment, but they must not have IAM permissions to create EMR clusters, roles, or security groups directly. What do you use?

- A. Give developers `PowerUserAccess` with an SCP
- B. AWS Proton
- C. A CloudFormation StackSet
- D. AWS Service Catalog product with a launch constraint role

<details><summary>Answer</summary>

**D.** A **launch constraint** makes Service Catalog provision with its own IAM role, so users need only Service Catalog permissions.

- A — grants broad permissions they shouldn't have.
- B — template self-service for platform teams, but AWS announced its end of support; Service Catalog is the standard answer.
- C — StackSets are for multi-account deployment, not user self-service.
</details>

---

### Q23. A central networking account owns a VPC. Application accounts in the same organization must launch EC2 instances into its subnets without creating their own VPCs. What do you use?

- A. VPC peering between each account
- B. AWS Resource Access Manager to share the subnets (VPC sharing)
- C. A Transit Gateway with VPC attachments from every account
- D. Copy the VPC with CloudFormation StackSets

<details><summary>Answer</summary>

**B.** **RAM** shares subnets with other accounts/OUs; participants launch resources directly into them.

- A — requires a VPC per account.
- C — connects separate VPCs; accounts still need their own VPCs.
- D — creates separate VPCs, not shared ones.
</details>

---

### Q24. A company needs to deploy SAP on AWS following AWS best practices, with sizing guidance and minimal manual setup. What should they use?

- A. AWS Launch Wizard
- B. AWS Compute Optimizer
- C. AWS Trusted Advisor
- D. AWS License Manager

<details><summary>Answer</summary>

**A.** **Launch Wizard** guides deployment of SAP, SQL Server, Active Directory, and similar apps, sizing and provisioning resources.

- B — rightsizes existing resources.
- C — best-practice checks, not deployment.
- D — tracks licenses; doesn't deploy apps.
</details>

---

### Q25. An architect must check whether a multi-tier application can meet an RTO of 1 hour and RPO of 15 minutes for an AZ outage, and get recommendations and suggested fault-injection tests. What should they use?

- A. AWS Trusted Advisor fault tolerance checks
- B. AWS Health Dashboard
- C. AWS Resilience Hub
- D. AWS Config conformance packs

<details><summary>Answer</summary>

**C.** **Resilience Hub** assesses the app against a **resiliency policy (RTO/RPO)** and recommends changes, alarms, and **FIS** experiments.

- A — generic checks, no RTO/RPO assessment.
- B — shows AWS events.
- D — configuration compliance, not resilience targets.
</details>

---

### Q26. A team runs self-managed Prometheus and Grafana for EKS monitoring and wants to stop operating, scaling, and patching those servers while keeping PromQL and their dashboards. What is the best choice?

- A. CloudWatch Container Insights only
- B. X-Ray with ADOT
- C. OpenSearch Service with Dashboards
- D. Amazon Managed Service for Prometheus and Amazon Managed Grafana

<details><summary>Answer</summary>

**D.** **AMP** is Prometheus-compatible (PromQL, remote write) and **AMG** hosts Grafana dashboards — both fully managed.

- A — useful metrics, but no PromQL or existing Grafana dashboards.
- B — tracing, not metrics dashboards.
- C — log/search analytics; would require rebuilding dashboards.
</details>

---

### Q27. Engineers sometimes change security groups and instance settings directly in the console, even though the resources were created with CloudFormation. The team wants to find which resources no longer match their templates. What should they use?

- A. CloudFormation change sets
- B. CloudFormation drift detection
- C. AWS CloudTrail Insights
- D. CloudFormation stack policies

<details><summary>Answer</summary>

**B.** **Drift detection** compares the current configuration of stack resources with the template and reports resources that were modified or deleted outside CloudFormation.

- A — change sets preview template changes before an update.
- C — Insights detects unusual API call volumes.
- D — stack policies protect resources from stack updates, not console changes.
</details>

---

### Q28. A company uses AWS Config in 40 accounts across 4 regions. The compliance team wants a single view of compliance status and resource configuration for all of them. What should they set up?

- A. A CloudWatch dashboard in each account
- B. AWS Trusted Advisor organizational view
- C. An S3 bucket per account for Config snapshots
- D. An AWS Config aggregator in a central account

<details><summary>Answer</summary>

**D.** A **Config aggregator** collects configuration and compliance data from multiple accounts and regions (or the whole organization) into one account.

- A — 40 separate dashboards are not a single view.
- B — Trusted Advisor checks best practices, not Config rule compliance.
- C — scattered raw files, not an aggregated view.
</details>

---

### Q29. Cost reports are inaccurate because teams tag resources with `CostCenter`, `costcenter`, and `Cost-Center`. The company wants consistent tag keys and allowed values across all accounts in AWS Organizations. What should it use?

- A. Tag policies in AWS Organizations
- B. AWS Resource Groups
- C. IAM permission boundaries
- D. AWS Budgets

<details><summary>Answer</summary>

**A.** **Tag policies** define standard tag keys (including capitalization) and allowed values, report non-compliant resources, and can prevent non-compliant tagging on supported resource types.

- B — groups resources by tags; it does not standardize them.
- C — limits maximum permissions, not tag formats.
- D — tracks spend; it does not enforce tags.
</details>

---

### Q30. An application on EC2 reads dozens of configuration values, such as feature flags and endpoint URLs, plus a few encrypted values. The team wants a hierarchical store organized by environment, at little or no cost. What should they use?

- A. Amazon DynamoDB with a custom encryption library
- B. AWS AppConfig hosted configurations only
- C. AWS Systems Manager Parameter Store with String and SecureString parameters
- D. Environment variables in the AMI

<details><summary>Answer</summary>

**C.** **Parameter Store** supports hierarchies (for example `/prod/app/db-url`), **SecureString** values encrypted with KMS, and standard parameters at no additional charge.

- A — more custom code and cost.
- B — AppConfig is for feature flag deployment, but it is not the simplest way to store encrypted secrets.
- D — baked into images and hard to change.
</details>

---

### Q31. An operations team must run a shell script on 500 EC2 instances to clear a cache, without opening SSH, and with the output logged to S3. What should they use?

- A. EC2 Instance Connect from a bastion host
- B. AWS Systems Manager Run Command
- C. CloudFormation `cfn-init` on each instance
- D. An EventBridge rule that reboots the instances

<details><summary>Answer</summary>

**B.** **Run Command** executes scripts on managed instances selected by tag or resource group, at controlled concurrency, with output sent to S3 or CloudWatch Logs, and no inbound ports.

- A — still SSH, one instance at a time.
- C — runs during stack creation and updates, not ad hoc.
- D — a reboot is not the requested action.
</details>

---

### Q32. During an incident, an engineer must search the last 2 hours of application logs in several CloudWatch log groups for a specific request ID and count errors per minute. What is the fastest way?

- A. Export the log groups to S3 and query them with Athena
- B. Create a metric filter and wait for new data
- C. Stream the logs to OpenSearch Service
- D. Run a CloudWatch Logs Insights query across the log groups

<details><summary>Answer</summary>

**D.** **Logs Insights** queries existing log data interactively across multiple log groups, with filtering, parsing, and aggregation such as `stats count() by bin(1m)`.

- A — the export takes time.
- B — metric filters apply only to new log events.
- C — setup takes too long during an incident.
</details>

---

### Q33. A company is moving 30 standalone AWS accounts into AWS Organizations with all features enabled. Which **two** benefits does consolidated billing provide? (Choose two.)

- A. One bill and one payment method for all member accounts
- B. SCPs that restrict the management account
- C. Usage combined across accounts for volume pricing tiers
- D. A separate Business Support plan required for each account
- E. Free AWS Config rules in all accounts

<details><summary>Answer</summary>

**A and C.** **Consolidated billing** gives one bill for the organization and **aggregates usage** so tiered pricing (such as S3 storage) and Reserved Instance or Savings Plans discounts can be shared.

- B — SCPs never restrict the management account.
- D — not related to consolidated billing.
- E — Config rules are still billed.
</details>

---

### Q34. A disaster recovery runbook failed because the account hit the limit on Elastic IP addresses. The company wants to be notified before usage reaches limits for key services, and to request increases centrally. What should it use?

- A. Service Quotas with CloudWatch alarms on quota utilization
- B. AWS Health Dashboard
- C. AWS Cost Anomaly Detection
- D. AWS Config managed rules

<details><summary>Answer</summary>

**A.** **Service Quotas** shows applied quotas and current usage for supported services, lets you create **CloudWatch alarms** on utilization, and is where you request increases.

- B — shows AWS service events, not your quota usage.
- C — finds unusual spend.
- D — evaluates resource configuration, not quota usage.
</details>

---

### Q35. A new cloud engineer needs to find every resource tagged `Project=Atlas` across all regions in an account, using a simple search in the console. What service fits best?

- A. AWS CloudTrail event history
- B. Amazon Inspector
- C. AWS Resource Explorer
- D. AWS Compute Optimizer

<details><summary>Answer</summary>

**C.** **Resource Explorer** indexes resources across regions (and accounts in an organization) and supports keyword and tag searches from one place.

- A — shows API activity, not a resource inventory search.
- B — vulnerability scanning.
- D — rightsizing recommendations.
</details>

---

### Q36. A sandbox account must stop launching new resources automatically once its monthly spend passes a threshold, without custom code. What should be configured?

- A. A CloudWatch billing alarm that sends an email
- B. An AWS Budgets budget with a budget action that applies a restrictive SCP or IAM policy
- C. Cost Explorer forecasts reviewed weekly
- D. AWS Trusted Advisor cost optimization checks

<details><summary>Answer</summary>

**B.** **Budget actions** can automatically apply an IAM policy or SCP, or stop EC2/RDS instances, when a budget threshold is reached.

- A — only notifies.
- C — manual review.
- D — recommendations, not enforcement.
</details>
