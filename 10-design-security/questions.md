# 10 — Designing for Security: practice questions

> Format: question → options → correct answer with why the others are wrong.
> Try to answer first, then expand the answer.

---

### Q1. A company runs one MySQL database on EC2 and another on Amazon RDS. Under the shared responsibility model, which task is the customer's responsibility for **both** databases?

- A. Patching the guest operating system
- B. Applying minor version patches to the database engine
- C. Configuring security group rules and database user permissions
- D. Securing the physical hosts and hypervisor

<details><summary>Answer</summary>

**C.** Network configuration (SGs) and access control (DB users, IAM) are always the customer's, even on managed services.

- A — on RDS, AWS patches the OS.
- B — on RDS, AWS applies engine patches (you choose the window/version); on EC2 it is yours.
- D — always AWS ("security of the cloud").
</details>

---

### Q2. A compliance audit requires that every request to an S3 bucket uses encryption in transit. Requests over plain HTTP must fail. What is the simplest control?

- A. A bucket policy that denies `s3:*` when `aws:SecureTransport` is `false`
- B. Enable default encryption with SSE-KMS
- C. Enable S3 Block Public Access
- D. Enable S3 Object Lock in compliance mode

<details><summary>Answer</summary>

**A.** The `aws:SecureTransport` condition is the standard way to force HTTPS for all principals.

- B — encryption at rest, not in transit.
- C — stops public access, not HTTP.
- D — WORM retention, unrelated to transport.
</details>

---

### Q3. A static website is served from S3 through CloudFront. Users have found the S3 object URLs and download files directly, bypassing CloudFront geo restriction and WAF. How do you fix this?

- A. Enable S3 Transfer Acceleration
- B. Use S3 pre-signed URLs for all objects
- C. Enable S3 static website hosting and restrict by Referer header
- D. Configure CloudFront Origin Access Control (OAC) and a bucket policy that allows only the distribution, with Block Public Access on

<details><summary>Answer</summary>

**D.** **OAC** makes CloudFront sign origin requests; the bucket policy allows only that distribution, so direct S3 access is denied.

- A — speeds uploads, no access control.
- B — would break normal CDN access and is not tied to CloudFront.
- C — Referer headers are trivially spoofed and website endpoints require public access.
</details>

---

### Q4. A security review finds that a web application on EC2 is vulnerable to server-side request forgery (SSRF), which could expose the instance role credentials. Which change most directly mitigates this risk?

- A. Move the instance to a private subnet
- B. Require IMDSv2 (`HttpTokens=required`) on the instances
- C. Replace the instance role with IAM user access keys stored in a config file
- D. Add a NACL rule denying outbound traffic to `169.254.169.254`

<details><summary>Answer</summary>

**B.** **IMDSv2** requires a session token obtained with a PUT request, which typical SSRF attacks cannot perform.

- A — SSRF works from inside the instance regardless of subnet.
- C — long-term keys on disk are worse.
- D — NACLs do not filter instance metadata traffic.
</details>

---

### Q5. Operators need shell access to EC2 instances in private subnets with no internet access. Requirements: no bastion host, no inbound ports, no SSH keys, and every session logged. Which **two** steps meet the requirements? (Choose two.)

- A. Use AWS Systems Manager Session Manager with session logging to S3 or CloudWatch Logs
- B. Open port 22 in the security group to the corporate CIDR
- C. Assign public IPs and use EC2 Instance Connect
- D. Attach an instance profile with the `AmazonSSMManagedInstanceCore` policy and create interface VPC endpoints for Systems Manager
- E. Deploy a hardened bastion host in a public subnet

<details><summary>Answer</summary>

**A, D.** Session Manager needs the SSM agent, an instance role with SSM permissions, and a path to SSM — interface endpoints when there is no internet.

- B, E — inbound SSH and a bastion are exactly what is forbidden.
- C — public IPs and SSH contradict the private, no-inbound design.
</details>

---

### Q6. An existing, unencrypted RDS for PostgreSQL instance must be encrypted at rest with a customer managed KMS key. What is the correct approach?

- A. Modify the instance and enable encryption during the next maintenance window
- B. Enable TLS by setting `rds.force_ssl` to 1
- C. Take a snapshot, copy it with encryption using the KMS key, restore a new instance, and switch the application
- D. Create an encrypted read replica and promote it

<details><summary>Answer</summary>

**C.** RDS encryption at rest is chosen at creation; the snapshot → encrypted copy → restore path is the supported method.

- A — cannot be enabled in place.
- B — encryption in transit.
- D — you cannot create an encrypted replica from an unencrypted instance.
</details>

---

### Q7. A mobile app signs users in with Amazon Cognito and writes directly to a DynamoDB table whose partition key is the user ID. Each user must access only their own items. What should you use?

- A. A separate DynamoDB table per user
- B. An IAM policy for the identity pool role with the condition `dynamodb:LeadingKeys` = `${cognito-identity.amazonaws.com:sub}`
- C. DynamoDB encryption with a customer managed key per user
- D. A VPC gateway endpoint with an endpoint policy

<details><summary>Answer</summary>

**B.** **`dynamodb:LeadingKeys`** restricts access to items whose partition key matches the caller's identity — fine-grained access control.

- A — does not scale and is unnecessary.
- C — encryption does not authorize per item.
- D — mobile clients are not in a VPC; endpoint policies are not per-user.
</details>

---

### Q8. An ECS Fargate task fails at startup with an error that it cannot retrieve a database password referenced from Secrets Manager in the task definition. The application code itself never calls Secrets Manager. What should you fix?

- A. The task role
- B. The EC2 instance profile
- C. The Secrets Manager resource policy to allow public access
- D. The task execution role, granting `secretsmanager:GetSecretValue` (and `kms:Decrypt` if a customer managed key is used)

<details><summary>Answer</summary>

**D.** Secrets injected via the task definition are fetched by ECS using the **task execution role**, before the container starts.

- A — the task role is for API calls made by your application code.
- B — Fargate has no instance profile you manage.
- C — never make secrets public.
</details>

---

### Q9. A company connects its data center to AWS with a 10 Gbps dedicated Direct Connect connection. A new regulation requires encryption of all traffic over this link while keeping high throughput. What do you recommend?

- A. Enable MACsec on the Direct Connect connection (where supported), or run a Site-to-Site VPN over the Direct Connect link
- B. Nothing — Direct Connect traffic is encrypted by default
- C. Replace Direct Connect with VPC peering
- D. Enable VPC Flow Logs

<details><summary>Answer</summary>

**A.** Direct Connect is a private link but **not encrypted**. **MACsec** encrypts at layer 2 on supported dedicated connections; IPsec VPN over DX is the alternative.

- B — false.
- C — peering connects VPCs, not on-premises.
- D — visibility only.
</details>

---

### Q10. A company with AWS Organizations needs API activity from all current and future accounts captured centrally, with proof that log files were not modified, and logs that cannot be deleted even by administrators for 7 years. Which **two** actions meet the requirements? (Choose two.)

- A. Create a separate CloudTrail trail in each account writing to a local bucket
- B. Create an organization trail with log file integrity validation enabled
- C. Deliver the logs to an S3 bucket in a dedicated log-archive account with Object Lock in compliance mode and 7-year retention
- D. Send logs to CloudWatch Logs with a 7-year retention setting
- E. Enable AWS Config in every account

<details><summary>Answer</summary>

**B, C.** An **organization trail** covers all accounts automatically; **log file validation** proves integrity; **Object Lock compliance** in a log-archive account makes logs immutable.

- A — not central, misses new accounts, local admins can delete.
- D — retention is not immutability; admins can delete the log group.
- E — records configuration, not all API activity.
</details>

---

### Q11. An administrator tries to share an encrypted EBS snapshot with a partner account, but the partner cannot create a volume from it. The snapshot was encrypted with the default `aws/ebs` key. What should be done?

- A. Make the snapshot public
- B. Disable EBS encryption by default and retake the snapshot
- C. Share the `aws/ebs` key with the partner account
- D. Copy the snapshot re-encrypting it with a customer managed key, grant the partner use of that key in the key policy, and share the new snapshot

<details><summary>Answer</summary>

**D.** Cross-account sharing of encrypted snapshots needs a **customer managed key** whose key policy allows the target account.

- A — encrypted snapshots cannot be made public, and public sharing is insecure.
- B — weakens security unnecessarily.
- C — AWS managed keys cannot be shared or have their policies edited.
</details>

---

### Q12. GuardDuty reports that an EC2 instance is communicating with a known command-and-control server. The security team wants the instance isolated automatically within seconds while preserving it for forensics. What is the best design?

- A. Terminate the instance from a CloudWatch alarm
- B. Have an engineer review the Security Hub console daily
- C. Create an EventBridge rule on the GuardDuty finding that triggers Lambda or SSM Automation to replace the instance's security groups with an isolation SG and snapshot its EBS volumes
- D. Delete the subnet's route to the internet gateway

<details><summary>Answer</summary>

**C.** Finding → **EventBridge** → **Lambda/SSM Automation** is the standard automated response; an isolation SG cuts traffic while keeping evidence.

- A — termination destroys forensic evidence.
- B — manual and slow.
- D — affects every resource in the subnet and still allows internal spread.
</details>

---

### Q13. A data lake in S3 is queried with Athena by several teams. Analysts in one team must not see the `ssn` and `salary` columns, and regional managers must see only rows for their region. What is the most manageable solution?

- A. Use AWS Lake Formation column-level and row-level (data filter) permissions on the catalog tables
- B. Create separate copies of the data per team with columns removed
- C. Write S3 bucket policies per object prefix
- D. Encrypt the sensitive columns with different KMS keys

<details><summary>Answer</summary>

**A.** **Lake Formation** grants fine-grained database/table/column/row/cell permissions centrally and Athena enforces them.

- B — duplicates data and is hard to keep in sync.
- C — bucket policies cannot filter columns or rows.
- D — complex and not a query-time authorization model.
</details>

---

### Q14. A company uses AWS Organizations. No one in any member account — including account administrators — should be able to stop CloudTrail or disable GuardDuty. What should you use?

- A. IAM permission boundaries in every account
- B. A service control policy (SCP) attached to the root or OUs that denies those actions
- C. An AWS Config rule that detects disabled CloudTrail
- D. A resource-based policy on the CloudTrail trail

<details><summary>Answer</summary>

**B.** **SCPs** set the maximum permissions for all principals in member accounts, including administrators and the account root user.

- A — local admins could remove them.
- C — detective, not preventive.
- D — trails do not use resource-based policies for this.
</details>

---

### Q15. S3 event notifications are configured to send messages to an SQS queue. After enabling SSE-KMS on the queue with the AWS managed key `aws/sqs`, messages stop arriving. How do you fix it?

- A. Disable S3 Block Public Access
- B. Add `sqs:SendMessage` for `s3.amazonaws.com` to the bucket policy
- C. Switch the queue to FIFO
- D. Use a customer managed KMS key for the queue and allow `s3.amazonaws.com` to use `kms:GenerateDataKey` and `kms:Decrypt` in its key policy

<details><summary>Answer</summary>

**D.** The S3 service principal must be able to use the key, and the policy of an AWS managed key cannot be changed — use a **customer managed key**.

- A — unrelated to service-to-queue delivery.
- B — permissions to send belong in the queue policy, and the KMS key is the issue.
- C — S3 event notifications do not target FIFO queues and this does not address encryption.
</details>

---

### Q16. An internal REST API on API Gateway must be reachable only from applications inside the company's VPCs, never from the internet. What should you configure?

- A. A private REST API accessed through an `execute-api` interface VPC endpoint, with a resource policy allowing only that endpoint
- B. An edge-optimized API with a WAF IP set
- C. A regional API with API keys required
- D. A regional API behind a NAT gateway

<details><summary>Answer</summary>

**A.** **Private APIs** are reachable only via interface VPC endpoints; the resource policy restricts which endpoints/VPCs can call them.

- B — still a public endpoint.
- C — API keys are for usage plans, not authentication or network isolation.
- D — NAT is for outbound traffic.
</details>

---

### Q17. A public web application runs behind an ALB. It is receiving SQL injection attempts and HTTP floods from many IPs, and the business wants DDoS cost protection and access to the AWS Shield Response Team. Which **two** services should you use? (Choose two.)

- A. AWS WAF web ACL on the ALB with managed SQLi rules and a rate-based rule
- B. Network ACL deny rules for each attacking IP
- C. AWS Shield Advanced
- D. Amazon GuardDuty
- E. Amazon Inspector

<details><summary>Answer</summary>

**A, C.** **WAF** blocks layer-7 attacks (SQLi, floods via rate-based rules); **Shield Advanced** adds advanced DDoS protection, SRT access, and cost protection.

- B — NACLs have rule limits and cannot inspect HTTP; impractical for many IPs.
- D — detects threats, does not block them.
- E — vulnerability scanning.
</details>

---

### Q18. A partner can only send files using plain FTP. The company wants to receive the files into S3 with a managed service, without exposing FTP to the internet. What do you use?

- A. AWS DataSync with a public endpoint
- B. An EC2 FTP server in a public subnet
- C. AWS Transfer Family FTP server with a VPC (internal) endpoint, reached over VPN or Direct Connect
- D. AWS Transfer Family FTP server with a public endpoint

<details><summary>Answer</summary>

**C.** Transfer Family supports **FTP only with a VPC endpoint**, so the partner connects privately (VPN/DX).

- A — DataSync does not provide an FTP server for partners.
- B — self-managed and internet-exposed cleartext.
- D — FTP is not supported on public endpoints.
</details>

---

### Q19. Many Lambda functions connect to an Aurora PostgreSQL cluster. The team wants to avoid embedding passwords, rotate credentials automatically, and stop connection exhaustion. What is the best design?

- A. Store the password in Lambda environment variables and increase `max_connections`
- B. Put RDS Proxy in front of Aurora, store DB credentials in Secrets Manager with rotation, and have Lambda authenticate to the proxy with IAM
- C. Use an IAM user access key per function
- D. Store the password in an SSM Parameter Store String parameter

<details><summary>Answer</summary>

**B.** **RDS Proxy** pools connections, can **enforce IAM auth**, and reads rotated credentials from **Secrets Manager**.

- A — static secret, connection problem remains.
- C — long-term keys, and DB access still needs credentials.
- D — plaintext String type, no built-in rotation.
</details>

---

### Q20. To protect against ransomware, backups of EBS, RDS, and EFS must be impossible to delete or shorten — even by the root user — for 1 year. What should you use?

- A. S3 Versioning with MFA Delete
- B. IAM policies denying `backup:DeleteRecoveryPoint`
- C. Cross-Region snapshot copies
- D. AWS Backup with a backup vault protected by Vault Lock in compliance mode

<details><summary>Answer</summary>

**D.** **Backup Vault Lock (compliance mode)** makes recovery points WORM; after the grace period no one can delete them or change retention.

- A — applies to S3 objects, not AWS Backup recovery points.
- B — an administrator can change IAM policies.
- C — copies can still be deleted.
</details>

---

### Q21. A financial regulator requires that encryption keys are stored in single-tenant hardware security modules that the company exclusively controls, with AWS having no access to the key material. Which service meets this?

- A. AWS CloudHSM
- B. AWS KMS with AWS managed keys
- C. AWS Secrets Manager
- D. S3 SSE-S3

<details><summary>Answer</summary>

**A.** **CloudHSM** provides dedicated, single-tenant HSMs where the customer manages users and keys.

- B — multi-tenant, and AWS manages those keys.
- C — stores secrets, encrypted with KMS.
- D — keys fully managed by S3.
</details>

---

### Q22. EC2 instances in private subnets with no NAT gateway must read objects from an S3 bucket. The bucket must reject requests that do not come through this VPC's private path. Which **two** steps meet the requirements? (Choose two.)

- A. Add a NAT gateway and allow its Elastic IP in the bucket policy
- B. Create an S3 gateway VPC endpoint and associate it with the private subnets' route tables
- C. Enable S3 Transfer Acceleration
- D. Add a bucket policy that denies access when `aws:SourceVpce` is not the endpoint's ID
- E. Make the bucket public and restrict by the VPC CIDR

<details><summary>Answer</summary>

**B, D.** A **gateway endpoint** gives private, free access to S3; a bucket policy on **`aws:SourceVpce`** rejects all other paths.

- A — sends traffic via NAT (cost) and contradicts "no NAT".
- C — accelerates internet uploads.
- E — never make the bucket public; `aws:SourceIp` conditions do not match private VPC addresses.
</details>

---

### Q23. A security team must prevent workloads in several VPCs from resolving known malicious and data-exfiltration domains through the Amazon-provided DNS resolver, managed centrally. What do you use?

- A. Security groups denying UDP 53
- B. Route 53 Resolver DNS Firewall rule groups, deployed across accounts with Firewall Manager
- C. VPC Flow Logs with a metric filter
- D. Amazon Macie

<details><summary>Answer</summary>

**B.** **DNS Firewall** filters outbound DNS queries against domain lists; **Firewall Manager** applies it org-wide.

- A — SGs cannot deny, and blocking DNS entirely breaks everything.
- C — detects after the fact; Flow Logs do not capture Amazon DNS traffic.
- D — sensitive data discovery in S3.
</details>

---

### Q24. A company must guarantee that only code approved by its release pipeline, and not modified afterward, can be deployed to its Lambda functions. What should it configure?

- A. A Lambda resource-based policy
- B. Encrypt environment variables with a customer managed key
- C. Run the functions inside a VPC
- D. Lambda code signing with AWS Signer signing profiles and a code signing configuration

<details><summary>Answer</summary>

**D.** **Code signing** makes Lambda reject deployment packages not signed by a trusted profile or altered after signing.

- A — controls who can invoke, not what code runs.
- B — protects configuration data.
- C — network placement only.
</details>

---

### Q25. A security policy requires separation of duties for encryption keys: platform administrators may manage KMS keys (rotation, policies, deletion scheduling) but must not be able to decrypt data, and applications may encrypt/decrypt but not manage keys. How do you implement this?

- A. Define separate key administrator and key user principals in the KMS key policy
- B. Use the AWS managed key for each service
- C. Give both groups the `AdministratorAccess` policy and rely on CloudTrail
- D. Store the keys in Secrets Manager

<details><summary>Answer</summary>

**A.** The **key policy** is the primary KMS access control; it separates administrative actions from cryptographic use.

- B — AWS managed key policies cannot be customized.
- C — violates least privilege; logging is not prevention.
- D — KMS keys cannot be exported into Secrets Manager.
</details>

---

### Q26. A company with 150 accounts wants GuardDuty, Security Hub, Inspector, and Macie enabled in every account, including new ones, with findings managed from a single security account. What is the recommended approach?

- A. Enable each service manually in every account
- B. Enable the services only in the management account
- C. Designate a security account as delegated administrator for each service in AWS Organizations and enable auto-enable for member accounts
- D. Use CloudFormation StackSets to deploy Config rules only

<details><summary>Answer</summary>

**C.** **Delegated administrator** centralizes management outside the management account and **auto-enables** new accounts.

- A — not scalable, misses new accounts.
- B — does not cover member accounts, and the management account should not run daily security operations.
- D — Config rules are not these services.
</details>

---

### Q27. A company replaces direct database console access for support engineers with a read-only dashboard and automated runbooks for common fixes. Which Well-Architected security design principle does this best illustrate?

- A. Implement a strong identity foundation
- B. Keep people away from data
- C. Maintain traceability
- D. Apply security at all layers

<details><summary>Answer</summary>

**B.** Removing direct human access to data and replacing manual work with tools is **"keep people away from data"**.

- A — about identities and least privilege.
- C — about logging and monitoring.
- D — about defense in depth.
</details>

---

### Q28. Several teams query S3 data with Amazon Athena. Security requires that all query results are encrypted with SSE-KMS in a specific bucket, regardless of individual client settings, and teams' query costs must be tracked separately. What do you configure?

- A. A bucket policy on the data bucket requiring SSE-KMS
- B. Lake Formation tag-based access control
- C. Separate Athena workgroups per team with the result location and encryption set and "override client-side settings" enforced
- D. AWS Glue Data Catalog encryption

<details><summary>Answer</summary>

**C.** **Athena workgroups** enforce result location and encryption, and separate usage/cost per team.

- A — applies to the source data, not query result settings or cost tracking.
- B — controls data access, not result encryption.
- D — encrypts catalog metadata, not query results.
</details>

---

### Q29. A three-tier application runs web, app, and database tiers. The app tier is an Auto Scaling group whose instance IPs change constantly, and other workloads share the same private subnets. The RDS MySQL database must accept connections only from app-tier instances. What is the best way to configure this?

- A. In the database security group, allow inbound TCP 3306 with the app tier's security group ID as the source
- B. In the database security group, allow inbound TCP 3306 from the CIDR ranges of the app subnets
- C. Add a network ACL rule on the database subnets that allows TCP 3306 from the app subnet CIDRs
- D. In the database security group, add an outbound rule to the app tier's security group on TCP 3306

<details><summary>Answer</summary>

**A.** **Security group chaining** (referencing a SG as the source) admits exactly the instances that carry the app-tier SG, regardless of their IPs or how often they scale.

- B — any other workload in those subnets would also be allowed.
- C — NACLs work on subnet CIDRs, not instance identity, so the same over-permission applies.
- D — inbound access is what matters; SGs are stateful, so an outbound rule does not admit connections.
</details>

---

### Q30. A public ALB is being flooded with malicious requests from a single /24 IP range. The security team wants to block that range immediately at the subnet level while keeping all other traffic flowing. What should they do?

- A. Add a deny rule for the range to the ALB's security group
- B. Add an inbound network ACL deny rule for the range on the ALB subnets, with a rule number lower than the existing allow rules
- C. Remove the route to the internet gateway from the public route table
- D. Create a GuardDuty suppression rule for the range

<details><summary>Answer</summary>

**B.** **Network ACLs** support explicit **deny** rules and evaluate rules in ascending number order, so a low-numbered deny blocks the range before any allow.

- A — security groups support only allow rules.
- C — takes the whole application offline.
- D — suppression rules only hide findings; they block nothing.
</details>

---

### Q31. A SaaS provider must expose an API running in its VPC to hundreds of customer VPCs. Many customers use overlapping CIDR ranges, traffic must not cross the internet, and customers must not gain access to any other resources in the provider's VPC. What should the provider use?

- A. VPC peering with each customer VPC
- B. A transit gateway shared with all customers through AWS RAM
- C. An endpoint service (AWS PrivateLink) behind a Network Load Balancer, with customers creating interface VPC endpoints
- D. A public ALB protected by AWS WAF with an IP allow list of customer NAT addresses

<details><summary>Answer</summary>

**C.** **PrivateLink** exposes only one service, works with overlapping CIDRs, is one-directional (consumer to provider), and stays on the AWS network.

- A — peering does not support overlapping CIDRs and opens routing between entire VPCs; hundreds of peerings are also hard to manage.
- B — routed connectivity also breaks with overlapping CIDRs and exposes more than a single service.
- D — the traffic crosses the internet.
</details>

---

### Q32. An auditor finds that some clients connect to an Amazon RDS for PostgreSQL instance without TLS. The company must ensure that the database rejects every unencrypted connection. What should be done?

- A. Restrict the database security group to port 5432 only
- B. Enable encryption at rest with a customer managed KMS key
- C. Enable IAM database authentication on the instance
- D. Set `rds.force_ssl` to `1` in a custom DB parameter group associated with the instance

<details><summary>Answer</summary>

**D.** The **`rds.force_ssl`** parameter makes the PostgreSQL engine refuse non-TLS connections, enforcing encryption in transit for all clients.

- A — the port says nothing about whether the session is encrypted.
- B — protects data at rest, not in transit.
- C — IAM-authenticated sessions use TLS, but users who log in with passwords could still connect without it.
</details>

---

### Q33. An analytics role in account B must read objects from a bucket in account A. The bucket uses SSE-KMS with a customer managed key in account A. The role's IAM policy in account B already allows `s3:GetObject` on the bucket and `kms:Decrypt` on the key ARN, but requests fail with Access Denied. Which two changes in account A are required? (Choose two.)

- A. Enable bucket ACLs and grant account B `FULL_CONTROL`
- B. Add a bucket policy statement that allows the account B role `s3:GetObject` on the bucket's objects
- C. Re-encrypt the objects with the AWS managed key `aws/s3`
- D. Turn off S3 Block Public Access on the bucket
- E. Update the KMS key policy to allow the account B role `kms:Decrypt`

<details><summary>Answer</summary>

**B and E.** Cross-account access requires permission on **both** sides: the identity policy in account B plus the **bucket policy** and the **KMS key policy** in account A.

- A — ACLs are a legacy mechanism (disabled by default) and are not needed; a bucket policy is the recommended approach.
- C — the key policy of an AWS managed key cannot be edited, so other accounts can never use it.
- D — the access is not public; BPA does not block a bucket policy that grants access to a specific account principal.
</details>

---

### Q34. A company has hundreds of S3 buckets across many accounts. Compliance needs to find which buckets contain personal data such as names, passport numbers, and credit card numbers, and to keep getting alerts as new sensitive data appears. What should be used?

- A. Amazon GuardDuty S3 Protection
- B. Amazon Inspector
- C. Scheduled Athena queries with regular expressions over every bucket
- D. Amazon Macie with automated sensitive data discovery, managed from a delegated administrator account

<details><summary>Answer</summary>

**D.** **Macie** uses managed data identifiers and machine learning to discover and classify PII in S3 and produces findings across the organization.

- A — detects threats and suspicious access patterns, not the content of objects.
- B — scans workloads for software vulnerabilities and network exposure.
- C — high effort, brittle, and only works on formats Athena can query.
</details>

---

### Q35. A REST API on Amazon API Gateway must accept bearer tokens issued by the company's legacy in-house identity system, which uses a proprietary token format. Each token must be validated by calling the company's token introspection service before requests reach the backend. What should be configured?

- A. A Lambda authorizer that validates the token with the introspection service and returns an IAM policy, with authorizer result caching enabled
- B. An Amazon Cognito user pool authorizer
- C. IAM authorization with Signature Version 4
- D. API keys with a usage plan

<details><summary>Answer</summary>

**A.** A **Lambda authorizer** runs custom logic for any token format and returns an allow/deny policy; caching reduces calls to the introspection service.

- B — validates only tokens issued by a Cognito user pool.
- C — requires callers to hold AWS credentials and sign requests.
- D — API keys identify clients for throttling and quotas; they are not an authentication mechanism.
</details>

---

### Q36. Two services run as tasks on the same Amazon ECS cluster backed by EC2 instances. Service X needs to write to a DynamoDB table, and service Y only needs to read one S3 bucket. Today both permissions are attached to the EC2 instance profile. How should permissions be redesigned for least privilege?

- A. Give each service its own EC2 instance profile on the shared hosts
- B. Create a separate task IAM role for each task definition with only the permissions that service needs, and remove those permissions from the instance role
- C. Add both permissions to the task execution role
- D. Store separate IAM user access keys for each service in container environment variables

<details><summary>Answer</summary>

**B.** **Task roles** deliver credentials per task, so each container gets only its own permissions even when sharing a host; the instance role keeps only what the ECS agent needs.

- A — an instance has a single instance profile shared by every container on it.
- C — the execution role is used by the ECS agent (image pulls, logs, secret injection), not by application code, and would still be shared.
- D — long-lived keys in environment variables are easy to leak and hard to rotate.
</details>

---

### Q37. A Lambda function is attached to private subnets that have no NAT gateway. It times out when calling AWS Secrets Manager to fetch database credentials. Policy forbids any internet egress from these subnets. What should be done?

- A. Assign a public IP address to the Lambda function's network interfaces
- B. Create a gateway VPC endpoint for Secrets Manager
- C. Create an interface VPC endpoint for Secrets Manager with private DNS enabled and a security group that allows HTTPS from the function's security group
- D. Move the credentials into encrypted Lambda environment variables and stop using Secrets Manager

<details><summary>Answer</summary>

**C.** An **interface endpoint (PrivateLink)** gives private access to the Secrets Manager API; with private DNS the SDK's default endpoint resolves to it without code changes.

- A — Lambda ENIs in a VPC cannot have public IPs, and it would violate the no-egress policy.
- B — gateway endpoints exist only for S3 and DynamoDB.
- D — loses automatic rotation and central management of the secret.
</details>

---

### Q38. A fast-growing company wants to set up a new multi-account AWS environment quickly using AWS best practices: a centralized log archive account, a separate audit account, preventive and detective guardrails applied to all accounts, and self-service provisioning of new governed accounts. What should it use?

- A. AWS Control Tower with a landing zone, its controls, and Account Factory
- B. AWS Organizations with hand-written SCPs and AWS Config rules deployed manually in every account
- C. AWS IAM Identity Center
- D. CloudFormation StackSets alone

<details><summary>Answer</summary>

**A.** **Control Tower** automates the landing zone (log archive and audit accounts), applies preventive (SCP-based) and detective (Config-based) controls, and vends new accounts with Account Factory.

- B — achievable but slow, manual, and error-prone compared with the managed option.
- C — handles workforce sign-in and permissions, not account structure or guardrails.
- D — deploys stacks across accounts but provides no landing zone, guardrails, or account vending by itself.
</details>

---

### Q39. A new Amazon Aurora PostgreSQL cluster will store regulated data. The security team must control and audit the encryption key's policy, and applications must connect without storing database passwords anywhere. Which two actions meet the requirements? (Choose two.)

- A. Create the cluster unencrypted and enable encryption later by modifying it
- B. Specify a customer managed KMS key when creating the cluster
- C. Enable IAM database authentication and have applications generate short-lived authentication tokens using their IAM roles
- D. Store the database passwords as `String` parameters in SSM Parameter Store
- E. Encrypt the cluster with the AWS managed key `aws/rds`

<details><summary>Answer</summary>

**B and C.** Encryption at rest must be chosen **at creation** and a **customer managed key** lets the team own its key policy; **IAM database authentication** replaces passwords with 15-minute tokens derived from IAM credentials.

- A — encryption cannot be turned on for an existing cluster; you would have to restore from an encrypted snapshot copy.
- D — still passwords, and `String` parameters are not even encrypted.
- E — the key policy of an AWS managed key cannot be changed by the customer.
</details>

---

### Q40. The security team wants any security group rule that opens SSH (port 22) to `0.0.0.0/0` to be reverted automatically within seconds of being created, with a notification sent to the team. Which design meets this requirement?

- A. Review the AWS Trusted Advisor security group check every week
- B. An Amazon EventBridge rule matching CloudTrail `AuthorizeSecurityGroupIngress` events that invokes a Lambda function to revoke the offending rule and publish to an SNS topic
- C. Enable Amazon GuardDuty and wait for it to generate a finding for the open port
- D. Send VPC Flow Logs to S3 and query them daily with Athena

<details><summary>Answer</summary>

**B.** **EventBridge + Lambda** reacts to the API call in near real time, remediates automatically, and notifies through SNS.

- A — manual and far too slow.
- C — GuardDuty detects threats from activity and logs; it does not audit or revert security group configuration.
- D — flow logs show traffic, not configuration changes, and a daily query is not near real time.
</details>
