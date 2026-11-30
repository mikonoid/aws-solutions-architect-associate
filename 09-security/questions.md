# 09 — Security Services: practice questions

> Format: question → options → correct answer with why the others are wrong.
> Try to answer first, then expand the answer.

---

### Q1. A developer in a member account of AWS Organizations has the AdministratorAccess managed policy attached. An SCP attached to the account's OU explicitly denies `ec2:TerminateInstances`. The developer tries to terminate an EC2 instance. What is the result?

- A. The call succeeds, because AdministratorAccess is an identity-based Allow for all actions
- B. The call succeeds only if the developer signed in with MFA
- C. The call is denied, because an explicit Deny in an SCP overrides any Allow
- D. The call is denied only for instances launched by other IAM principals

<details><summary>Answer</summary>

**C.** Policy evaluation checks for an explicit Deny first; a Deny in any applicable policy (including an SCP) always wins over Allows in identity-based policies.

- A — SCPs set the maximum permissions for every identity in member accounts; an IAM Allow cannot exceed them.
- B — MFA only matters if a policy has an `aws:MultiFactorAuthPresent` condition; this Deny has none.
- D — the Deny is unconditional and does not depend on who launched the instance.
</details>

---

### Q2. A platform team wants developers to create their own IAM roles for Lambda functions, but developers must never be able to create a role that has more permissions than an approved set. Which solution meets this requirement with the LEAST operational overhead?

- A. Create a permissions boundary policy and allow `iam:CreateRole` only when the `iam:PermissionsBoundary` condition key equals that boundary's ARN
- B. Attach an SCP to the developers' account that allows only the approved actions
- C. Require developers to open a ticket so the security team creates every role manually
- D. Use IAM Access Analyzer policy generation to produce every role policy

<details><summary>Answer</summary>

**A.** A permissions boundary caps the maximum permissions of the roles developers create, and the condition forces every new role to carry that boundary, so developers cannot escalate privileges.

- B — an SCP restricts every identity in the account (including admins) and doesn't specifically constrain roles that developers create.
- C — a manual ticket process adds heavy operational overhead and slows delivery.
- D — policy generation helps draft least-privilege policies from CloudTrail activity but enforces nothing.
</details>

---

### Q3. A central automation tool runs on an EC2 instance with an instance role in account A. It must stop and start EC2 instances in account B. Which TWO steps provide this access in the MOST secure way? (Choose two.)

- A. In account B, create an IAM role with EC2 start/stop permissions and a trust policy that trusts the instance role from account A
- B. In account B, create an IAM user and store its access keys on the instance in account A
- C. Grant the instance role in account A permission to call `sts:AssumeRole` on the role ARN in account B
- D. Attach an SCP to account B that allows `ec2:StartInstances` and `ec2:StopInstances` for account A
- E. Add account A as a principal in a resource-based policy on each EC2 instance in account B

<details><summary>Answer</summary>

**A and C.** Cross-account access needs both sides to allow: the role's trust policy in account B allows account A's role to assume it, and the identity policy in account A allows `sts:AssumeRole` on that role. The tool then uses temporary STS credentials.

- B — long-term access keys on an instance are less secure than temporary role credentials.
- D — SCPs never grant permissions; they only limit them.
- E — EC2 instances do not support resource-based policies.
</details>

---

### Q4. A company is onboarding a third-party SaaS monitoring vendor that needs read-only access to the company's AWS account. The vendor serves many customers from its own AWS account. The security team wants to prevent the confused deputy problem. What should the company do?

- A. Create an IAM user for the vendor and share the access keys over an encrypted channel
- B. Create a cross-account role that trusts the vendor's account and add an `aws:SourceIp` condition with the vendor's IP ranges
- C. Create a cross-account role that trusts the vendor's account and requires MFA in the trust policy
- D. Create a cross-account role that trusts the vendor's account and requires a unique external ID in the trust policy

<details><summary>Answer</summary>

**D.** An `sts:ExternalId` condition with a value unique to this customer ensures the vendor can only assume the role on behalf of this customer, which is the standard protection against the confused deputy problem.

- A — long-term keys for a third party are hard to rotate and audit; roles are preferred.
- B — IP restriction does not stop the vendor's service from being tricked into acting for another of its customers.
- C — the vendor's automated service cannot provide MFA, and MFA doesn't solve confused deputy.
</details>

---

### Q5. A company has an S3 bucket with shared reference data. Every account in its AWS Organizations organization must be able to read it. New accounts are added every week. Which solution requires the LEAST ongoing maintenance?

- A. List every account ID as a principal in the bucket policy and update it with a Lambda function when accounts join
- B. Add a bucket policy statement that allows `s3:GetObject` for `"Principal": "*"` with an `aws:PrincipalOrgID` condition equal to the organization ID
- C. Grant each account read access with S3 object ACLs
- D. Attach an SCP to the organization root that allows `s3:GetObject` on the bucket

<details><summary>Answer</summary>

**B.** `aws:PrincipalOrgID` allows any principal from the organization, so new accounts get access automatically without editing the policy.

- A — works, but requires custom automation and constant policy updates.
- C — ACLs are legacy (disabled by default) and per-account grants need constant maintenance.
- D — SCPs never grant access; the bucket still needs a resource-based policy for cross-account reads.
</details>

---

### Q6. A company attached an SCP to the organization root that denies all actions outside `eu-west-1`. Users in member accounts are blocked as expected, but administrators working in the management account can still launch EC2 instances in `us-east-1`. Why?

- A. SCPs apply only to IAM users, not to IAM roles
- B. The SCP must also be attached to every IAM group in the management account
- C. SCPs do not affect users or roles in the management account
- D. SCP changes take up to 24 hours to propagate to the management account

<details><summary>Answer</summary>

**C.** SCPs never restrict the management account. Best practice is to run no workloads there and protect it with tight IAM controls.

- A — SCPs apply to all users and roles (and the root user) in member accounts.
- B — SCPs attach to the root, OUs, or accounts, not to IAM groups.
- D — the behavior is by design, not a propagation delay.
</details>

---

### Q7. A company uses Okta as its workforce identity provider and has 60 AWS accounts in AWS Organizations. Employees must sign in to the AWS accounts with their Okta credentials, and user and group changes in Okta must appear in AWS automatically. Which solution meets these requirements with the LEAST operational overhead?

- A. Create a SAML identity provider and IAM roles in every account and maintain them with scripts
- B. Enable IAM Identity Center, connect Okta as an external identity provider with SAML 2.0 and SCIM provisioning, and assign permission sets to groups
- C. Create an Amazon Cognito user pool federated with Okta and map Okta groups to IAM roles
- D. Deploy AD Connector and point it at Okta

<details><summary>Answer</summary>

**B.** IAM Identity Center provides workforce SSO across all accounts in the organization. SAML handles sign-in, SCIM syncs users and groups, and permission sets become IAM roles in each account automatically.

- A — per-account SAML federation works but means managing 60 sets of providers and roles.
- C — Cognito is for customer identities of your own apps, not workforce access to AWS accounts.
- D — AD Connector is a proxy to Active Directory, not to an external SAML IdP like Okta.
</details>

---

### Q8. A serverless mobile app lets users sign in with email and password or with their Google account. Each user must upload photos directly to S3, only under a prefix that belongs to that user. There are no backend servers. Which solution meets these requirements MOST securely?

- A. Embed IAM user access keys in the app and use the `${aws:username}` policy variable in the bucket policy
- B. Use IAM Identity Center to sign in the app users
- C. Use a Cognito user pool only and sign S3 requests with the user pool ID token
- D. Use a Cognito user pool (with Google federation) for sign-in and a Cognito identity pool to get temporary AWS credentials with an IAM policy limited to the user's own prefix

<details><summary>Answer</summary>

**D.** The user pool authenticates users and issues JWTs; the identity pool exchanges them for temporary, scoped AWS credentials. A policy variable based on the Cognito identity ID restricts each user to their own S3 prefix.

- A — long-term keys embedded in a mobile app can be extracted and abused.
- B — Identity Center is for workforce access, not millions of customer app users.
- C — user pool JWTs cannot sign S3 API requests; AWS credentials are needed.
</details>

---

### Q9. A web application runs on EC2 instances behind an Application Load Balancer. The company wants to add user sign-up, sign-in, and social login for its customers with minimal changes to the application code. What should a solutions architect do?

- A. Create an Amazon Cognito user pool and add an `authenticate-cognito` action to the ALB listener rule
- B. Create an Amazon Cognito identity pool and associate it with the ALB
- C. Enable IAM Identity Center and assign the customers to the ALB
- D. Attach an AWS WAF web ACL to the ALB with a CAPTCHA action

<details><summary>Answer</summary>

**A.** The ALB can authenticate users against a Cognito user pool (including social IdPs) before forwarding requests, so the app only reads the user claims passed in headers.

- B — identity pools provide AWS credentials; the ALB integrates with user pools, not identity pools.
- C — Identity Center is for workforce SSO, not customer sign-up.
- D — CAPTCHA filters bots; it does not authenticate users.
</details>

---

### Q10. A company wants employees to log in to Amazon WorkSpaces with their existing on-premises Active Directory credentials. A security policy forbids storing any directory data in the cloud. The data center is connected to AWS with Direct Connect. Which solution should be used?

- A. AWS Managed Microsoft AD with a trust relationship to the on-premises AD
- B. Simple AD with users synchronized from the on-premises AD
- C. AD Connector pointing to the on-premises domain controllers
- D. An Amazon Cognito user pool federated with on-premises AD FS

<details><summary>Answer</summary>

**C.** AD Connector is a proxy that forwards authentication requests to the on-premises AD and stores no directory data in AWS.

- A — Managed Microsoft AD is a full directory running in AWS, which violates the policy.
- B — Simple AD would hold copies of user data in AWS and cannot integrate with the on-premises AD.
- D — WorkSpaces authenticates against a directory, not a Cognito user pool.
</details>

---

### Q11. A company is moving Windows workloads to AWS. It needs a managed Active Directory running in AWS across two Availability Zones for domain-joined EC2 instances, and users from the on-premises AD forest must be able to access resources in AWS. Which solution meets these requirements?

- A. AD Connector in the VPC
- B. AWS Managed Microsoft AD with a forest trust to the on-premises AD
- C. Simple AD with a trust to the on-premises AD
- D. Self-managed domain controllers on EC2 instances in one Availability Zone

<details><summary>Answer</summary>

**B.** AWS Managed Microsoft AD is real Microsoft AD managed by AWS with domain controllers in two AZs, and it supports trust relationships with on-premises AD.

- A — AD Connector only proxies to on-premises AD; it is not a directory running in AWS.
- C — Simple AD does not support trust relationships.
- D — self-managed DCs add operational overhead, and one AZ is not highly available.
</details>

---

### Q12. A small startup with no on-premises infrastructure needs a basic, low-cost directory to domain-join a few dozen Linux and Windows EC2 instances. It does not need trusts with other domains or advanced AD features. Which option is the MOST cost-effective?

- A. AWS Managed Microsoft AD Enterprise Edition
- B. AD Connector
- C. The IAM Identity Center directory
- D. Simple AD

<details><summary>Answer</summary>

**D.** Simple AD is a low-cost, Samba-based, AD-compatible directory that fits small, basic needs such as domain-joining instances.

- A — Managed Microsoft AD (especially Enterprise) is more expensive than needed for basic use.
- B — AD Connector requires an existing on-premises AD to proxy to.
- C — the Identity Center directory is for SSO to AWS accounts and apps; EC2 instances cannot domain-join it.
</details>

---

### Q13. A SaaS document-sharing application must enforce fine-grained rules such as "only the owner, or project members with the editor role, can edit a document". The security team wants to manage these rules outside the application code. Users sign in through a Cognito user pool. Which service should the application use for these decisions?

- A. Amazon Verified Permissions with Cedar policies in a policy store, called through `IsAuthorized`
- B. A separate IAM role for each end user with per-document resource ARNs
- C. A Cognito identity pool with a role mapping for every document
- D. IAM Identity Center permission sets assigned to project groups

<details><summary>Answer</summary>

**A.** Verified Permissions is a managed authorization service for your own applications; Cedar policies express RBAC and ABAC rules, and the app asks for a decision at runtime. It supports Cognito user pools as an identity source.

- B — IAM controls access to AWS APIs and doesn't scale to per-user, per-document app permissions.
- C — identity pool role mappings provide AWS credentials and can't model per-document rules.
- D — permission sets grant workforce access to AWS accounts, not authorization inside an app.
</details>

---

### Q14. Auditors require that CloudTrail logs from all accounts in an organization are stored centrally and that the company can prove log files were not modified or deleted after delivery. Which TWO actions meet these requirements? (Choose two.)

- A. Keep using CloudTrail event history in each account
- B. Create an organization trail that delivers logs to an S3 bucket in a dedicated log-archive account with a restrictive bucket policy
- C. Encrypt the log bucket with SSE-KMS instead of SSE-S3
- D. Enable log file integrity validation on the trail
- E. Enable AWS Config in all accounts to record changes to the trail

<details><summary>Answer</summary>

**B and D.** An organization trail centralizes logs from every member account in an isolated account. Log file integrity validation creates signed hourly digest files that prove whether log files were changed or deleted.

- A — event history covers only 90 days of management events per region and account, with no integrity proof.
- C — SSE-KMS adds access control over decryption but doesn't prove that files were unmodified.
- E — Config tracks the trail's configuration, not the integrity of delivered log files.
</details>

---

### Q15. A security team must find out which IAM principals downloaded objects from a sensitive S3 bucket. A multi-Region CloudTrail trail is already enabled, but `GetObject` calls do not appear in the logs. What should the team do?

- A. Enable CloudTrail Insights events on the trail
- B. Enable S3 Versioning on the bucket
- C. Enable S3 data events on the trail, scoped to that bucket
- D. Search CloudTrail event history for the last 90 days

<details><summary>Answer</summary>

**C.** Object-level operations such as `GetObject` are data events, which are not logged by default and must be enabled on a trail (optionally scoped to specific buckets to control cost).

- A — Insights detects unusual API call rates or error rates; it doesn't log object reads.
- B — versioning keeps object versions; it doesn't record who read objects.
- D — event history contains only management events.
</details>

---

### Q16. A compliance team wants to run SQL queries over several years of CloudTrail activity from all accounts in the organization. It does not want to build ETL pipelines or manage table definitions. Which solution has the LEAST operational overhead?

- A. Deliver the trail to S3, catalog it with AWS Glue crawlers, and query it with Amazon Athena
- B. Create an organization event data store in CloudTrail Lake and query it with SQL
- C. Send the trail to CloudWatch Logs and create metric filters
- D. Use CloudTrail event history in each account

<details><summary>Answer</summary>

**B.** CloudTrail Lake is a managed event data store that ingests organization-wide events, keeps them for long periods, and supports SQL queries without any pipeline to manage.

- A — works, but requires managing crawlers, tables, and partitions.
- C — metric filters count patterns for alarms; they are not for ad-hoc SQL analysis.
- D — event history is limited to 90 days, management events, and a single account and region.
</details>

---

### Q17. A company requires that no security group allows SSH (port 22) from 0.0.0.0/0. Existing and future violations must be detected and fixed automatically. Which solution meets these requirements with the LEAST operational overhead?

- A. Enable Amazon GuardDuty and remove rules mentioned in its findings
- B. Attach an SCP that denies `ec2:AuthorizeSecurityGroupIngress` for all users
- C. Use Amazon Inspector network reachability findings and fix them manually
- D. Use the AWS Config managed rule `restricted-ssh` with automatic remediation through an SSM Automation document

<details><summary>Answer</summary>

**D.** The managed Config rule evaluates every security group on change, and automatic remediation runs an SSM Automation document that removes the offending rule.

- A — GuardDuty detects threats, not configuration non-compliance.
- B — this blocks all legitimate security group changes and doesn't fix existing violations.
- C — manual fixes do not meet the "automatically" requirement.
</details>

---

### Q18. A security team must see the AWS Config rule compliance status of 30 accounts across all Regions in one place. What should a solutions architect configure?

- A. An AWS Config aggregator in a delegated administrator account that collects data from all organization accounts and Regions
- B. An organization trail in AWS CloudTrail
- C. An organization conformance pack, reviewed by signing in to each account
- D. AWS Artifact compliance reports

<details><summary>Answer</summary>

**A.** A Config aggregator collects configuration and compliance data from multiple accounts and Regions into a single view.

- B — CloudTrail records API activity, not resource compliance status.
- C — conformance packs deploy rules and remediations, but they don't give a single central view on their own.
- D — Artifact provides AWS's own compliance reports, not your resource compliance.
</details>

---

### Q19. An external auditor asks for AWS's PCI DSS Attestation of Compliance. The company also needs to accept a Business Associate Addendum (BAA) before storing health data on AWS. Where can the company get both?

- A. AWS Security Hub with the PCI DSS standard enabled
- B. AWS Config conformance packs for PCI DSS and HIPAA
- C. AWS Artifact
- D. A support case with AWS Trusted Advisor

<details><summary>Answer</summary>

**C.** AWS Artifact is a free self-service portal for AWS compliance reports (SOC, PCI DSS, ISO) and agreements such as the BAA.

- A — Security Hub checks your own resources against a standard; it doesn't provide AWS's attestations.
- B — conformance packs evaluate your resource configurations, not AWS's compliance.
- D — Trusted Advisor gives best-practice checks, not compliance reports or agreements.
</details>

---

### Q20. A company wants to detect cryptocurrency mining on EC2 instances and API calls coming from known malicious IP addresses, without installing agents or enabling log sources manually. The security team must be notified automatically. What should a solutions architect do?

- A. Enable Amazon Inspector and send its findings to Amazon SNS
- B. Enable Amazon GuardDuty and create an Amazon EventBridge rule that sends findings to an SNS topic
- C. Enable VPC Flow Logs and write scheduled Athena queries against threat lists
- D. Enable Amazon Macie and subscribe the team to its findings

<details><summary>Answer</summary>

**B.** GuardDuty analyzes CloudTrail management events, VPC Flow Logs, and DNS logs on its own (no agents for these sources) with threat intelligence and ML; findings flow to EventBridge for notification or automated response.

- A — Inspector finds software vulnerabilities, not active threats like crypto-mining.
- C — a custom-built solution with much more operational overhead.
- D — Macie discovers sensitive data in S3; it does not detect compromised instances.
</details>

---

### Q21. A company must continuously scan container images in Amazon ECR and its EC2 instances for software vulnerabilities (CVEs). Resources must be re-evaluated automatically when new CVEs are published. Which service meets these requirements?

- A. Amazon GuardDuty Runtime Monitoring
- B. ECR basic scanning configured to scan on push
- C. AWS Config managed rules
- D. Amazon Inspector

<details><summary>Answer</summary>

**D.** Amazon Inspector continuously scans EC2 instances, ECR images, and Lambda functions for CVEs and rescans automatically when new vulnerabilities are published.

- A — Runtime Monitoring detects runtime threats, not package vulnerabilities.
- B — scan on push checks images only at push time, not continuously as new CVEs appear.
- C — Config evaluates resource configurations, not installed software vulnerabilities.
</details>

---

### Q22. A company stores millions of files in hundreds of S3 buckets. It must find which buckets contain credit card numbers, passport numbers, and an internal employee ID with a known pattern. Which solution requires the LEAST effort?

- A. Enable Amazon Macie with automated sensitive data discovery and add a custom data identifier for the employee ID pattern
- B. Enable GuardDuty S3 Protection
- C. Enable Amazon Inspector for the buckets
- D. Write Athena queries with regular expressions against every bucket

<details><summary>Answer</summary>

**A.** Macie uses managed data identifiers for common PII and financial data in S3, and custom data identifiers (regex) cover company-specific formats.

- B — S3 Protection detects suspicious access to S3, not sensitive content.
- C — Inspector scans compute workloads for vulnerabilities, not S3 data.
- D — custom queries over many object formats are slow and labor-intensive.
</details>

---

### Q23. A CISO wants one dashboard that aggregates findings from GuardDuty, Inspector, and Macie across all accounts and Regions, and continuously checks resources against the CIS AWS Foundations Benchmark. Which solution should be used?

- A. Amazon Detective with a delegated administrator
- B. CloudTrail Lake with saved queries
- C. AWS Security Hub with a delegated administrator, cross-Region aggregation, and the CIS standard enabled
- D. Amazon Security Lake

<details><summary>Answer</summary>

**C.** Security Hub aggregates findings from AWS services and partners in one place and runs security standards such as CIS and FSBP (using AWS Config).

- A — Detective is for investigating incidents, not aggregating findings and compliance checks.
- B — CloudTrail Lake queries API activity; it does not run security standards.
- D — Security Lake centralizes and normalizes security logs, but does not run posture checks.
</details>

---

### Q24. GuardDuty reports that IAM credentials were used from an unusual location. An analyst must quickly see related activity over the past weeks and how the IP addresses, the IAM role, and the EC2 instances involved relate to each other. Which service requires the LEAST effort?

- A. Query CloudTrail logs with Athena and build relationship graphs manually
- B. Amazon Detective
- C. The AWS Config resource timeline for the role
- D. Security Hub custom insights

<details><summary>Answer</summary>

**B.** Detective automatically builds a behavior graph from CloudTrail, VPC Flow Logs, and GuardDuty findings, and is designed for root-cause investigation of findings.

- A — possible, but a lot of manual work.
- C — Config shows configuration changes, not who used the credentials and from where.
- D — insights group findings; they don't visualize entity relationships for investigation.
</details>

---

### Q25. A company wants to centralize CloudTrail logs, VPC Flow Logs, Route 53 Resolver query logs, and Security Hub findings from all accounts and Regions into an S3 data lake in its own account, using an open standard schema for Athena and a third-party SIEM. Which solution has the LEAST operational overhead?

- A. Amazon Security Lake
- B. CloudTrail Lake
- C. Security Hub cross-Region aggregation
- D. Firehose streams with Lambda transformations for each log source

<details><summary>Answer</summary>

**A.** Security Lake collects AWS and third-party security data across accounts and Regions into S3 in your account, normalized to OCSF, ready for Athena or a SIEM.

- B — CloudTrail Lake focuses on CloudTrail events in a managed store, not an OCSF data lake in your S3.
- C — aggregates findings only, not raw logs like Flow Logs.
- D — a custom pipeline that needs a lot of building and maintenance.
</details>

---

### Q26. An application must encrypt 50 MB files on the client side with a KMS key before uploading them to S3. How should the application encrypt the files?

- A. Call the KMS `Encrypt` API directly on each file
- B. Store each file as a secret in AWS Secrets Manager
- C. Call `GenerateDataKey`, encrypt the file locally with the plaintext data key, discard it, and store the encrypted data key with the file
- D. Use the AWS managed key `aws/s3` with the KMS `Encrypt` API

<details><summary>Answer</summary>

**C.** This is envelope encryption: KMS returns a plaintext and an encrypted data key, the data is encrypted locally, and later the encrypted data key is decrypted by KMS to read the file.

- A — `Encrypt` accepts at most 4 KB of data.
- B — secrets are limited to 64 KB and Secrets Manager is not file storage.
- D — the 4 KB limit still applies, whichever key is used.
</details>

---

### Q27. An EBS snapshot encrypted with the AWS managed key `aws/ebs` must be shared with a partner's AWS account. Which TWO steps are required? (Choose two.)

- A. Edit the key policy of `aws/ebs` to allow the partner account
- B. Make the snapshot public
- C. Copy the snapshot and re-encrypt the copy with a customer managed KMS key
- D. Remove encryption from the snapshot and then share it
- E. Allow the partner account in the customer managed key's key policy and share the copied snapshot with the partner account

<details><summary>Answer</summary>

**C and E.** Snapshots encrypted with AWS managed keys cannot be shared. Re-encrypt with a customer managed key, allow the partner account to use that key, and share the snapshot; the partner's IAM policies must also allow the key.

- A — AWS managed key policies cannot be changed.
- B — encrypted snapshots cannot be made public, and public sharing is insecure.
- D — encryption cannot be removed from an encrypted snapshot.
</details>

---

### Q28. An application in `us-east-1` encrypts records on the client side before writing them to a DynamoDB global table. During a disaster recovery event, the replica in `eu-west-1` must decrypt the records using a KMS key in `eu-west-1` without calling `us-east-1`. What should a solutions architect use?

- A. Separate single-Region KMS keys in each Region with the same alias
- B. A customer managed key with automatic key rotation enabled
- C. Export the key material from KMS in `us-east-1` and import it in `eu-west-1`
- D. A KMS multi-Region primary key in `us-east-1` with a replica key in `eu-west-1`

<details><summary>Answer</summary>

**D.** Multi-Region keys share the same key ID and key material, so data encrypted in one Region can be decrypted in another Region with the local replica key.

- A — separate keys have different key material; an alias doesn't make them interchangeable.
- B — rotation changes key material over time; it doesn't help with cross-Region decryption.
- C — KMS never exports key material in plaintext.
</details>

---

### Q29. A compliance rule says that key material protecting data in S3 must change every year. The security team must control the key policy, and the application must keep using the same key ARN without re-encrypting existing data. Which solution meets these requirements?

- A. Create a new KMS key every year and update the application configuration
- B. Use a customer managed KMS key with automatic key rotation enabled
- C. Use a KMS key with imported key material and enable automatic rotation
- D. Use an AWS owned key

<details><summary>Answer</summary>

**B.** Automatic rotation of a customer managed key creates new key material on schedule (yearly by default) while keeping the same key ID and ARN; older material remains available to decrypt existing data.

- A — a new key has a new ARN and requires configuration changes.
- C — automatic rotation is not supported for imported key material.
- D — AWS owned keys are not visible to you and you cannot control their policy.
</details>

---

### Q30. A security engineer creates a customer managed KMS key with a custom key policy that lists only the key administrator role. Later, an IAM policy allowing `kms:Decrypt` on this key is attached to an application role, but the application gets AccessDenied. How should this be fixed?

- A. Add a statement to the key policy that allows the application role (or enables IAM policies for the account)
- B. Attach a broader AWS managed KMS policy to the application role
- C. Enable automatic key rotation on the key
- D. Attach an SCP that allows `kms:Decrypt`

<details><summary>Answer</summary>

**A.** The key policy is the primary access control for a KMS key; IAM policies only work if the key policy allows them (for example through the account principal statement). Grants are another option for temporary, programmatic access.

- B — no IAM policy is effective while the key policy doesn't allow IAM-based access.
- C — rotation doesn't change permissions.
- D — SCPs never grant permissions.
</details>

---

### Q31. A financial regulator requires that encryption keys are stored in single-tenant, FIPS-validated hardware under the company's exclusive control, and AWS must have no access to the keys. The application uses PKCS#11 for Oracle TDE. Which solution meets these requirements?

- A. A KMS customer managed key with imported key material
- B. KMS AWS managed keys
- C. An AWS CloudHSM cluster with HSMs in two Availability Zones
- D. Keys stored as secrets in AWS Secrets Manager

<details><summary>Answer</summary>

**C.** CloudHSM provides dedicated single-tenant HSMs in your VPC where only you manage keys and HSM users, with standard APIs like PKCS#11. Multiple AZs give high availability.

- A — imported material still lives in the multi-tenant KMS service operated by AWS.
- B — AWS manages these keys and you have no exclusive control.
- D — Secrets Manager isn't an HSM and doesn't meet single-tenant hardware requirements.
</details>

---

### Q32. A team requested a public ACM certificate for `www.example.com` in `eu-west-1`, where its ALB runs. Now the team wants to put a CloudFront distribution in front of the ALB, but the certificate does not appear in the CloudFront console. What should the team do?

- A. Enable cross-Region replication of the certificate in ACM
- B. Re-validate the certificate with email validation instead of DNS validation
- C. Attach the certificate only to the ALB; CloudFront uses the origin's certificate for viewers
- D. Request (or import) a certificate for the domain in ACM in `us-east-1` and associate it with the distribution

<details><summary>Answer</summary>

**D.** ACM certificates are regional, and CloudFront only uses certificates from `us-east-1`. The ALB keeps its own certificate in `eu-west-1`.

- A — ACM has no cross-Region certificate replication.
- B — the validation method doesn't change where the certificate can be used.
- C — CloudFront needs its own viewer certificate for the custom domain.
</details>

---

### Q33. Microservices on Amazon EKS must use mutual TLS with certificates for internal names such as `orders.corp.internal`. Certificates must be renewed automatically and do not need to be publicly trusted. Which solution should be used?

- A. AWS Private CA issuing private certificates
- B. Public ACM certificates with DNS validation
- C. Self-signed certificates stored in SSM Parameter Store
- D. AWS CloudHSM generating certificates for each service

<details><summary>Answer</summary>

**A.** AWS Private CA is a managed private certificate authority for internal names, mTLS, and device identity; private certificates issued through ACM can be renewed automatically.

- B — public CAs can't issue certificates for private internal domains.
- C — self-signed certs require manual distribution, trust management, and renewal.
- D — CloudHSM stores keys but is not a managed certificate authority.
</details>

---

### Q34. Lambda functions connect to an Aurora database using credentials stored in plaintext environment variables. The credentials must be stored encrypted and rotated automatically every 30 days. Which solution has the LEAST operational overhead?

- A. Store the credentials as an SSM Parameter Store SecureString with an expiration parameter policy
- B. Store the credentials in AWS Secrets Manager with managed rotation enabled
- C. Encrypt the environment variables with KMS and rotate the password manually
- D. Store the credentials in an S3 object encrypted with SSE-KMS

<details><summary>Answer</summary>

**B.** Secrets Manager encrypts secrets with KMS and has built-in automatic rotation for Aurora and RDS; functions fetch the current secret at runtime with IAM permissions.

- A — Parameter Store has no built-in rotation; expiration policies only notify.
- C — manual rotation adds operational work and risk.
- D — S3 provides no rotation and is not designed for secrets.
</details>

---

### Q35. An application needs about 50 configuration values per environment (for example `/prod/app/timeout`) and a few API keys that are never rotated. The values must be versioned and organized in a path hierarchy at the LOWEST cost. Which solution meets these requirements?

- A. AWS Secrets Manager for all values
- B. An Amazon DynamoDB table with an item per value
- C. SSM Parameter Store standard parameters, with SecureString for the API keys
- D. A configuration file baked into the AMI

<details><summary>Answer</summary>

**C.** Parameter Store supports hierarchical paths and versions, standard parameters are free, and SecureString encrypts the API keys with KMS.

- A — Secrets Manager charges per secret and its rotation features aren't needed here.
- B — needs custom code for hierarchy, versioning, and encryption handling.
- D — every change requires a new AMI, and secrets in images are a security risk.
</details>

---

### Q36. A few known IP addresses are scanning SSH and custom TCP ports on EC2 instances in a public subnet. The security team wants to block these addresses at the subnet level immediately. What should a solutions architect do?

- A. Add inbound DENY rules for the addresses to the subnet's network ACL, numbered lower than the existing ALLOW rules
- B. Add DENY rules for the addresses to the instances' security groups
- C. Associate an AWS WAF IP set with the EC2 instances
- D. Subscribe to AWS Shield Advanced

<details><summary>Answer</summary>

**A.** NACLs support explicit deny rules evaluated in rule-number order, so lower-numbered deny rules block the addresses for the whole subnet.

- B — security groups support only allow rules.
- C — AWS WAF cannot be attached to EC2 instances, and it only inspects HTTP(S).
- D — Shield is for DDoS protection, not blocking specific scanners.
</details>

---

### Q37. A public API behind an Application Load Balancer is receiving floods of HTTP requests to `/login` from a changing set of IP addresses. The legal team also requires blocking all traffic from two countries. Which TWO actions meet these requirements with the LEAST operational overhead? (Choose two.)

- A. Add network ACL deny rules for the attacking IP addresses
- B. Add an AWS WAF rate-based rule, scoped to the `/login` path, that blocks IPs exceeding the limit
- C. Add security group rules on the ALB that deny traffic from the two countries
- D. Replace the ALB with a Network Load Balancer and attach the WAF web ACL to it
- E. Add an AWS WAF geo match rule that blocks requests from the two countries

<details><summary>Answer</summary>

**B and E.** A rate-based rule automatically blocks any IP that exceeds the request limit, even when the IPs keep changing, and a geo match rule blocks requests by country.

- A — NACL rules are manual and can't keep up with changing IPs; they also have a low rule limit.
- C — security groups can't deny traffic and have no country matching.
- D — WAF cannot be attached to an NLB.
</details>

---

### Q38. An e-commerce site uses CloudFront, an ALB, and Route 53. After a large DDoS attack, the company wants 24x7 access to AWS DDoS experts during attacks and credits for scaling charges caused by DDoS. Which TWO actions should the company take? (Choose two.)

- A. Rely on AWS Shield Standard, which already includes these features
- B. Subscribe to AWS Shield Advanced and add the CloudFront distribution, ALB, and hosted zone as protected resources
- C. Deploy AWS Network Firewall in front of the CloudFront distribution
- D. Make sure the accounts have a Business or Enterprise Support plan so the Shield Response Team can be engaged
- E. Enable Amazon GuardDuty to absorb DDoS traffic

<details><summary>Answer</summary>

**B and D.** Shield Advanced adds the Shield Response Team, cost protection for DDoS-related scaling charges, and advanced detection for protected resources. SRT access requires Business or Enterprise Support.

- A — Shield Standard is free basic L3/L4 protection with no response team or cost protection.
- C — Network Firewall protects VPC traffic and cannot sit in front of CloudFront.
- E — GuardDuty detects threats but does not mitigate DDoS traffic.
</details>

---

### Q39. Workloads in 40 VPCs must send outbound internet traffic only to an approved list of domains, and the traffic must be inspected with IPS signatures. The security team wants one central place to manage this. Which solution meets these requirements?

- A. Security group outbound rules that reference the approved domain names
- B. Network ACL outbound rules for the approved domains
- C. AWS WAF web ACLs attached to the NAT gateways
- D. AWS Network Firewall in a central inspection VPC attached through Transit Gateway, with a domain allow-list and Suricata-compatible IPS rules

<details><summary>Answer</summary>

**D.** Network Firewall provides stateful inspection, IPS, and domain filtering (SNI/Host header). A central inspection VPC with Transit Gateway routes egress from all VPCs through the firewall endpoints.

- A — security groups use IPs, CIDRs, prefix lists, or other SGs, not domain names.
- B — NACLs work only with CIDR ranges and ports.
- C — WAF cannot be attached to NAT gateways and only inspects inbound HTTP(S) to supported resources.
</details>

---

### Q40. A company has 100 accounts in AWS Organizations. Every existing and future ALB and CloudFront distribution in every account, including newly created accounts, must have a baseline AWS WAF web ACL with AWS managed rule groups. Which solution has the LEAST operational overhead?

- A. Deploy web ACLs with CloudFormation StackSets and ask teams to associate them with their resources
- B. Create an AWS Firewall Manager AWS WAF policy from the Firewall Manager administrator account with automatic remediation
- C. Attach an SCP that requires a web ACL on every ALB and CloudFront distribution
- D. Enable the Security Hub FSBP standard to flag resources without AWS WAF

<details><summary>Answer</summary>

**B.** Firewall Manager centrally applies WAF policies across all accounts and automatically covers new accounts and resources. It requires Organizations, an administrator account, and AWS Config.

- A — manual association doesn't scale and doesn't cover new resources automatically.
- C — SCPs can't create or associate web ACLs.
- D — Security Hub only detects the gap; it doesn't apply protection.
</details>
