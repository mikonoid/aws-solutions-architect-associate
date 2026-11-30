# 02 — Compute: practice questions

> Format: question → options → correct answer with why the others are wrong.
> Try to answer first, then expand the answer.

---

### Q1. A nightly data processing job takes 3 hours, can be restarted from checkpoints, and must be as cheap as possible. What EC2 option?

- A. On-Demand
- B. Reserved Instances (3-year)
- C. Spot Instances
- D. Dedicated Hosts

<details><summary>Answer</summary>

**C.** **Spot** gives up to ~90% off. The job tolerates interruption (2-minute notice) because it checkpoints.

- A — works but costs the most.
- B — commitment for something that runs 3 hours a day is wasteful.
- D — for licensing/compliance, most expensive.
</details>

---

### Q2. Software licenses are bound to the number of physical CPU sockets and cores. The company wants to bring these licenses to AWS. What do you use?

- A. Dedicated Instances
- B. Dedicated Hosts
- C. Spot Instances
- D. Compute Savings Plan

<details><summary>Answer</summary>

**B.** **Dedicated Hosts** give visibility and control of sockets/cores on a physical server — required for BYOL licensing.

- A — hardware isolation, but no socket/core visibility.
- C/D — pricing models, not licensing control.
</details>

---

### Q3. An HPC application needs the lowest possible network latency and highest throughput between 20 instances. What do you configure?

- A. Spread placement group across 3 AZs
- B. Partition placement group
- C. Cluster placement group in one AZ, with enhanced networking/EFA
- D. Instances in different regions with peering

<details><summary>Answer</summary>

**C.** **Cluster** puts instances close together in one AZ. EFA adds OS-bypass for MPI workloads.

- A — spread maximizes separation, not latency.
- B — partitions are for rack-aware distributed systems.
- D — cross-region adds latency.
</details>

---

### Q4. Five critical instances must each run on separate underlying hardware so that one hardware failure affects at most one instance. What fits?

- A. Cluster placement group
- B. Spread placement group
- C. Partition placement group with one partition
- D. A single Dedicated Host

<details><summary>Answer</summary>

**B.** **Spread** places each instance on distinct hardware (max 7 per AZ per group).

- A — instances share proximity, a higher blast radius.
- C — one partition means instances share racks.
- D — one host is a single point of failure.
</details>

---

### Q5. An application on EC2 needs to read from S3. What is the most secure way to give it credentials?

- A. Store an IAM user's access keys in a config file on the instance
- B. Put the keys in user data
- C. Attach an IAM role through an instance profile
- D. Make the bucket public

<details><summary>Answer</summary>

**C.** An **IAM role** delivers short-lived credentials through instance metadata, rotated automatically.

- A/B — long-lived keys that can leak (user data is readable from the instance).
- D — exposes data to everyone.
</details>

---

### Q6. A licensed app is tied to a MAC address. If the instance fails, a replacement must take over with the same MAC and private IP. What do you use?

- A. Elastic IP
- B. A secondary ENI moved to the replacement instance in the same AZ
- C. Create a new AMI with the MAC address
- D. Use an instance store volume

<details><summary>Answer</summary>

**B.** A **secondary ENI** keeps its MAC, private IP, and SGs when moved to another instance in the same AZ.

- A — only a public IPv4, not the MAC.
- C — MACs belong to ENIs, not AMIs.
- D — storage, unrelated.
</details>

---

### Q7. Developers want to deploy a Java web app by uploading code. They do not want to design EC2, load balancers, or auto scaling themselves, but they want access to the underlying resources if needed. What do you recommend?

- A. Lambda
- B. Elastic Beanstalk
- C. Lightsail
- D. EC2 with a hand-built ASG

<details><summary>Answer</summary>

**B.** **Elastic Beanstalk** provisions EC2, ASG, ELB, and monitoring for supported platforms, while you keep control over the resources.

- A — would require refactoring into functions; long-running app server isn't a fit.
- C — simple VPS, less suited to auto scaling web apps.
- D — the opposite of "not designing it themselves".
</details>

---

### Q8. A Beanstalk deployment must have no downtime, keep full capacity, and allow quick rollback by terminating new instances if health checks fail. Which policy?

- A. All at once
- B. Rolling
- C. Immutable
- D. Rolling with additional batch

<details><summary>Answer</summary>

**C.** **Immutable** launches a new set of instances in a temporary ASG. If they fail, they are terminated and the old ones keep serving.

- A — downtime.
- B — reduced capacity during deploy, rollback means redeploying.
- D — keeps capacity, but rollback is a redeploy over updated instances.
</details>

---

### Q9. A team wants to run containers without provisioning or patching servers, and pay only for vCPU and memory used by tasks. What do you choose?

- A. ECS with the EC2 launch type
- B. ECS with the Fargate launch type
- C. EC2 with Docker installed
- D. EKS with self-managed nodes

<details><summary>Answer</summary>

**B.** **Fargate** is serverless compute for containers. No instances to manage.

- A/C/D — all require managing EC2 instances.
</details>

---

### Q10. An ECS task fails to start with an error pulling the image from ECR. The application itself only needs S3 access. Which role must allow ECR pulls and CloudWatch Logs writes?

- A. Task role
- B. Task execution role
- C. EC2 instance profile of the bastion host
- D. Service-linked role for Auto Scaling

<details><summary>Answer</summary>

**B.** The **task execution role** is used by the ECS agent to pull images and send logs.

- A — task role is for the app code (S3 calls).
- C/D — unrelated.
</details>

---

### Q11. A company already runs Kubernetes on-prem and wants the same tooling and manifests on AWS with a managed control plane. What do you choose?

- A. ECS
- B. EKS
- C. App Runner
- D. Elastic Beanstalk

<details><summary>Answer</summary>

**B.** **EKS** runs upstream Kubernetes with a managed, multi-AZ control plane.

- A — AWS-native orchestrator, different API.
- C/D — higher-level platforms, not Kubernetes.
</details>

---

### Q12. A Lambda function must process a video file and needs about 45 minutes. What should you do?

- A. Increase the Lambda timeout to 60 minutes
- B. Increase memory to 10 GB so it finishes in 15 minutes, guaranteed
- C. Run it as an ECS Fargate task or an AWS Batch job
- D. Use provisioned concurrency

<details><summary>Answer</summary>

**C.** Lambda's maximum timeout is **15 minutes**. Long-running work fits Fargate or Batch.

- A — not possible.
- B — more memory may help but cannot guarantee it.
- D — removes cold starts; doesn't extend the timeout.
</details>

---

### Q13. A latency-sensitive API on Lambda shows slow first responses after idle periods. What reduces this?

- A. Reserved concurrency
- B. Provisioned concurrency
- C. Increasing the timeout
- D. Moving the function into a VPC

<details><summary>Answer</summary>

**B.** **Provisioned concurrency** keeps execution environments initialized, removing **cold starts**.

- A — caps/guarantees concurrency but doesn't pre-warm.
- C — unrelated to startup latency.
- D — doesn't remove cold starts.
</details>

---

### Q14. A Lambda function was moved into private subnets to reach an RDS database. Now its calls to a public third-party API time out. What fixes it?

- A. Attach an Internet Gateway to the private subnets' route table directly
- B. Give the Lambda function a public IP
- C. Add a NAT Gateway in a public subnet and route the private subnets' 0.0.0.0/0 to it
- D. Add a VPC gateway endpoint for the third-party API

<details><summary>Answer</summary>

**C.** VPC-attached Lambda ENIs only have private IPs. Internet access requires a **NAT Gateway**.

- A — Lambda ENIs don't get public IPs, so an IGW route alone doesn't work.
- B — not supported.
- D — gateway endpoints exist only for S3 and DynamoDB.
</details>

---

### Q15. A large number of batch jobs need GPUs and should automatically use Spot capacity, scaling down to zero when the queue is empty. What fits best?

- A. Lambda
- B. AWS Batch with a Spot compute environment
- C. Lightsail
- D. Elastic Beanstalk worker tier with On-Demand

<details><summary>Answer</summary>

**B.** **AWS Batch** manages queues and compute environments, supports GPUs and Spot, and scales to zero.

- A — no GPUs, 15-minute limit.
- C — not a batch scheduler.
- D — possible, but more work and not cost-optimized.
</details>

---

### Q16. A manufacturer needs to run EC2 and RDS on-premises next to factory systems for single-digit-millisecond latency, using the same AWS APIs. What do you choose?

- A. VMware Cloud on AWS
- B. AWS Outposts
- C. Snowball Edge
- D. Local Zones

<details><summary>Answer</summary>

**B.** **Outposts** installs AWS-managed infrastructure in your facility with the same AWS services and APIs.

- A — runs VMware on AWS hardware in AWS regions.
- C — rugged edge device for disconnected sites/data transfer, not a full on-prem AWS region extension.
- D — AWS-run sites in metro areas, not inside your factory.
</details>

---

### Q17. A company wants to keep its golden AMIs patched and hardened automatically every week and distribute them to two regions. What do you use?

- A. EC2 Image Builder
- B. Systems Manager Run Command only
- C. Elastic Beanstalk
- D. Copy the AMI manually

<details><summary>Answer</summary>

**A.** **Image Builder** pipelines build, test, and distribute images on a schedule.

- B — runs commands but doesn't manage the image pipeline.
- C — app deployment platform.
- D — manual, error-prone.
</details>

---

### Q18. A company runs a steady workload on EC2 24/7 and will commit for 3 years using Reserved Instances. The team expects to move to a newer instance family halfway through the term. Which purchase keeps a discount while allowing that change?

- A. Convertible Reserved Instances
- B. Standard Reserved Instances
- C. Spot Instances with a maximum price
- D. Dedicated Hosts with a 3-year reservation

<details><summary>Answer</summary>

**A.** **Convertible RIs** can be exchanged for different families, OS, or tenancy during the term, at a slightly smaller discount than Standard RIs.

- B — Standard RIs cannot be exchanged for a different instance family.
- C — Spot can be interrupted and is not a commitment for a 24/7 steady workload.
- D — for licensing/compliance needs, more expensive and unrelated to family flexibility.
</details>

---

### Q19. A retailer must be sure that 40 c7i.4xlarge instances are available in one specific Availability Zone for a 3-day sales event next month. They do not want any 1-year or 3-year commitment. What should they use?

- A. Regional Standard Reserved Instances for 1 year
- B. A Compute Savings Plan
- C. A Spot Fleet with the capacity-optimized allocation strategy
- D. An On-Demand Capacity Reservation in that AZ

<details><summary>Answer</summary>

**D.** **On-Demand Capacity Reservations** reserve capacity in a specific AZ for any duration with no term commitment. You pay the On-Demand rate while the reservation is active.

- A — requires a 1-year commitment, and regional RIs do not reserve capacity.
- B — a billing discount only, no capacity guarantee, and a 1- or 3-year commitment.
- C — Spot capacity can be interrupted or unavailable.
</details>

---

### Q20. A CI platform runs build agents on Spot Instances in an Auto Scaling group. Builds are often interrupted because the group uses a single instance type with the lowest-price allocation strategy. Which actions reduce interruptions while keeping costs low? (Choose two.)

- A. Keep one instance type but move the group to a single Availability Zone
- B. Configure the group with multiple instance types across multiple Availability Zones
- C. Set the Spot maximum price equal to the On-Demand price to prevent interruptions
- D. Request Spot blocks with a defined duration
- E. Use the price-capacity-optimized allocation strategy

<details><summary>Answer</summary>

**B and E.** Diversifying instance types and AZs gives access to more Spot capacity pools, and **price-capacity-optimized** launches from pools with the most spare capacity at a low price, which lowers the chance of interruption.

- A — fewer capacity pools means a higher chance of interruption.
- C — interruptions are driven mostly by capacity needs; a maximum price does not prevent them.
- D — Spot blocks (defined duration) are no longer offered.
</details>

---

### Q21. An analytics application on EC2 spends 20 minutes loading a large data set into memory at startup. The instance is only needed during business hours, and the team wants to stop paying for compute at night but resume quickly in the morning with memory intact. What should they do?

- A. Stop the instance at night and start it in the morning
- B. Move the data to an instance store volume
- C. Enable hibernation on an instance with an encrypted EBS root volume large enough for RAM, and hibernate it at night
- D. Reboot the instance each night to clear the cache

<details><summary>Answer</summary>

**C.** **Hibernation** saves RAM contents to the encrypted EBS root volume. On start, memory is restored, so the app skips the long warm-up. You do not pay for instance hours while hibernated (only for storage).

- A — a normal stop clears RAM, so the 20-minute load runs again.
- B — instance store data is lost when the instance stops.
- D — a reboot keeps running (and billing) the instance and still clears memory.
</details>

---

### Q22. A security review of an EC2-hosted web app finds two issues: an SSRF bug could let attackers read IAM role credentials from the instance metadata service, and a database password is stored in plain text in the instance user data. Which actions fix both issues? (Choose two.)

- A. Require IMDSv2 (session tokens) on the instance
- B. Remove the IAM role and put access keys in an environment variable instead
- C. Base64-encode the password in user data
- D. Store the password in AWS Secrets Manager and have the app retrieve it at runtime using the instance role
- E. Allow inbound traffic to 169.254.169.254 only from the load balancer security group

<details><summary>Answer</summary>

**A and D.** **IMDSv2** requires a session token obtained with a PUT request, which blocks typical SSRF credential theft. **Secrets Manager** keeps the password out of user data, which anyone with access to the instance can read.

- B — long-lived keys are less secure and still readable on the host.
- C — Base64 is encoding, not encryption.
- E — the metadata service is link-local to the instance; security groups do not control access to it.
</details>

---

### Q23. A team self-manages an in-memory database on EC2 that needs a high ratio of memory to vCPU. CPU usage is moderate and steady. Which instance family is the BEST fit?

- A. C family (compute optimized)
- B. R family (memory optimized)
- C. T family (burstable)
- D. I family (storage optimized)

<details><summary>Answer</summary>

**B.** **R-family** instances are memory optimized, with more GiB of RAM per vCPU, which suits in-memory databases and caches.

- A — high CPU per GiB of memory, the wrong ratio.
- C — burstable CPU credits for small, spiky workloads, not large memory.
- D — optimized for local NVMe storage I/O, not memory.
</details>

---

### Q24. A company is deploying a 60-node HDFS cluster on EC2. The software is rack-aware and keeps replicas on different racks. The architect needs to limit the impact of a rack failure and let each node know which rack group it is in. Which placement strategy fits?

- A. Cluster placement group
- B. Spread placement group
- C. No placement group, with instances in one subnet
- D. Partition placement group

<details><summary>Answer</summary>

**D.** A **partition** placement group puts groups of instances on separate racks (up to 7 partitions per AZ). Instances can read their partition number from metadata, so rack-aware software can place replicas correctly.

- A — packs nodes close together; one rack failure can hit many nodes.
- B — limited to 7 instances per AZ per group, too few for 60 nodes.
- C — no control over hardware separation.
</details>

---

### Q25. A company wants to share a custom AMI with a partner AWS account. The AMI's EBS snapshots are encrypted with a customer managed KMS key. Which steps are required? (Choose two.)

- A. Make the AMI public so the partner can find it
- B. Copy the AMI to the partner's region using the default aws/ebs key
- C. Modify the AMI launch permissions to add the partner account ID
- D. Re-encrypt the snapshots with the AWS managed aws/ebs key before sharing
- E. Update the KMS key policy to allow the partner account to use the key

<details><summary>Answer</summary>

**C and E.** The partner needs **launch permission** on the AMI and permission to use the **customer managed KMS key** that encrypts its snapshots.

- A — encrypted AMIs cannot be made public, and it would expose the image.
- B — region is not the problem, and AMIs encrypted with aws/ebs cannot be shared with other accounts.
- D — the AWS managed key cannot be shared across accounts, so this blocks sharing.
</details>

---

### Q26. A web application on Elastic Beanstalk generates PDF reports that take several minutes each. Users should get an immediate response while reports are built in the background, with as little custom infrastructure as possible. What should the architect do?

- A. Create an Elastic Beanstalk worker environment that processes jobs from an SQS queue, and have the web tier send jobs to the queue
- B. Increase the load balancer idle timeout so report requests can finish
- C. Switch the web environment to the Immutable deployment policy
- D. Run the report generation on a cron job on one of the web server instances

<details><summary>Answer</summary>

**A.** A Beanstalk **worker tier** environment runs a daemon that reads messages from **SQS** and posts them to the app, so long tasks run asynchronously and scale on their own.

- B — users still wait, and web instances stay busy.
- C — a deployment policy, unrelated to background processing.
- D — a single point of failure that competes with web traffic and does not scale.
</details>

---

### Q27. A small marketing agency with no AWS experience needs to host a WordPress site with a predictable, low monthly price, including a static IP and DNS management. What is the SIMPLEST option?

- A. EC2 in an Auto Scaling group behind an Application Load Balancer
- B. ECS on Fargate with Amazon RDS for MySQL
- C. Amazon Lightsail with a WordPress blueprint
- D. AWS Elastic Beanstalk with a PHP platform

<details><summary>Answer</summary>

**C.** **Lightsail** offers ready-made blueprints such as WordPress, bundled monthly pricing, static IPs, and DNS management in a simple console.

- A — requires designing the network, scaling, and load balancing; more complex and costly.
- B — containers and a managed database are far more than this site needs.
- D — still provisions EC2, ELB, and ASG resources and is less simple than Lightsail.
</details>

---

### Q28. Several ECS tasks run on the same EC2 container instances. One task must write to an S3 bucket and another must read from a DynamoDB table. Security requires that each task has only its own permissions. What should be configured?

- A. Add both S3 and DynamoDB permissions to the container instance IAM role
- B. Create a separate IAM task role for each task definition with only the permissions it needs
- C. Add the permissions to the task execution role shared by both tasks
- D. Store access keys for two IAM users as environment variables in each task

<details><summary>Answer</summary>

**B.** A **task role** gives credentials to the containers of that task only, so each application gets least-privilege access even on shared hosts.

- A — every task on the instance could use both sets of permissions.
- C — the execution role is for the ECS agent (image pulls, logs), not the app, and sharing it breaks least privilege.
- D — long-lived keys are insecure and hard to rotate.
</details>

---

### Q29. A company runs an EKS cluster with managed node groups. They want pods in the "batch-jobs" namespace to run without any EC2 nodes to manage, while other namespaces stay on the node groups. What should they do?

- A. Create a new self-managed node group with a taint for the namespace
- B. Move the namespace to ECS on Fargate
- C. Enable Cluster Autoscaler on the managed node groups
- D. Create an EKS Fargate profile with a selector for the "batch-jobs" namespace

<details><summary>Answer</summary>

**D.** A **Fargate profile** selects pods by namespace (and optional labels) and runs them on Fargate, so those pods need no nodes.

- A — self-managed nodes add more operational work, not less.
- B — ECS is a different orchestrator; the Kubernetes manifests would not run there.
- C — scales EC2 nodes, but you still manage them.
</details>

---

### Q30. A CI pipeline pushes a new image to an Amazon ECR repository on every commit. Storage costs keep growing because of thousands of old untagged images. What is the LEAST operational overhead way to control this?

- A. Add an ECR lifecycle policy that expires untagged images older than a set number of days
- B. Write a scheduled Lambda function that lists and deletes old images
- C. Enable cross-region replication to spread the images across regions
- D. Enable enhanced image scanning on the repository

<details><summary>Answer</summary>

**A.** **ECR lifecycle policies** automatically expire images by age, count, or tag status with no code to maintain.

- B — works, but it is custom code to build and maintain.
- C — replication copies images and increases storage.
- D — scanning finds vulnerabilities; it does not delete images.
</details>

---

### Q31. A startup has a containerized REST API image in Amazon ECR. They want it running as an HTTPS service with automatic scaling and load balancing, and they do not want to configure clusters, load balancers, or scaling policies. What should they use?

- A. Amazon ECS on EC2 with an Application Load Balancer
- B. Amazon EKS with Fargate
- C. AWS App Runner
- D. Amazon EC2 with Docker and an Auto Scaling group

<details><summary>Answer</summary>

**C.** **App Runner** deploys a container image or source code as an HTTPS web service with built-in load balancing and auto scaling, with the least setup.

- A — requires managing instances, clusters, and the load balancer.
- B — Kubernetes adds cluster and manifest management.
- D — the most infrastructure to build and operate.
</details>

---

### Q32. A company runs its microservices on ECS Fargate. About 60% of the usage is a steady baseline that will last at least 3 years. The rest comes from queue workers that tolerate interruption and retry their work. Which options lower cost the MOST? (Choose two.)

- A. Buy a Compute Savings Plan sized to the steady baseline
- B. Buy an EC2 Instance Savings Plan for the Fargate tasks
- C. Run the queue workers with the Fargate Spot capacity provider
- D. Buy Standard Reserved Instances for the Fargate tasks
- E. Move all services to Dedicated Hosts

<details><summary>Answer</summary>

**A and C.** **Compute Savings Plans** apply to Fargate (and Lambda and EC2), discounting the steady baseline. **Fargate Spot** gives a large discount for interruption-tolerant tasks.

- B — EC2 Instance Savings Plans apply only to EC2 instances in a chosen family and region.
- D — Reserved Instances do not apply to Fargate.
- E — expensive and adds host management; it does not fit Fargate.
</details>

---

### Q33. A Lambda function processes uploads and writes to a database that can handle only about 50 concurrent connections. The function must never run more than 50 copies at once, and those 50 must stay available even when other functions in the account spike. What should be configured?

- A. Provisioned concurrency of 50
- B. Reserved concurrency of 50
- C. Increase the function memory to 10 GB
- D. Increase the function timeout to 15 minutes

<details><summary>Answer</summary>

**B.** **Reserved concurrency** sets both a maximum and a guaranteed share of the account's concurrency for the function.

- A — pre-initializes environments to cut cold starts, but does not cap concurrency.
- C — more memory and CPU per invocation, no limit on concurrency.
- D — longer runs can actually increase the number of concurrent copies.
</details>

---

### Q34. Thirty Lambda functions use the same set of internal libraries and a large SDK. Each team copies them into every deployment package, which makes updates slow and inconsistent. What is the SIMPLEST way to share this code?

- A. Store the libraries in an S3 bucket and download them on every invocation
- B. Merge all 30 functions into one large function
- C. Mount an Amazon EFS file system in every function
- D. Package the shared code as a Lambda layer and attach it to the functions

<details><summary>Answer</summary>

**D.** **Lambda layers** package shared libraries once and attach them to many functions, so updates are versioned and consistent.

- A — adds latency and code on every invocation.
- B — breaks separation of concerns and makes deployments riskier.
- C — works, but requires VPC configuration and mount targets; more overhead than layers.
</details>

---

### Q35. An S3 upload invokes a Lambda function asynchronously. The team wants successful results sent to an SQS queue and failed events (after retries) sent to an SNS topic, without writing that routing logic in the function code. What should they use?

- A. Lambda destinations with an on-success SQS destination and an on-failure SNS destination
- B. A dead-letter queue on the function
- C. A CloudWatch Logs subscription filter that parses results
- D. An SQS event source mapping on the function

<details><summary>Answer</summary>

**A.** **Lambda destinations** route the result of asynchronous invocations to targets such as SQS, SNS, Lambda, or EventBridge, with separate on-success and on-failure destinations.

- B — a DLQ handles only failed events, not successful results.
- C — log parsing is fragile and needs custom code.
- D — makes Lambda poll a queue; it does not route results.
</details>

---

### Q36. A Java Lambda function built with a large framework has cold starts of several seconds because of slow initialization. Traffic is unpredictable, and the team does not want to pay for pre-warmed environments that sit idle. Which feature reduces startup time with the LEAST added cost?

- A. Provisioned concurrency
- B. Reserved concurrency
- C. Lambda SnapStart
- D. A longer function timeout

<details><summary>Answer</summary>

**C.** **SnapStart** takes a snapshot of the initialized execution environment when you publish a version and resumes from it, cutting initialization time without keeping environments warm.

- A — removes cold starts but charges for pre-warmed environments even when idle.
- B — controls concurrency, not initialization time.
- D — allows longer runs; does not make startup faster.
</details>

---

### Q37. A Lambda function must download a 6 GB archive from S3, extract it, and process the files. It runs out of disk space at the default /tmp size. What is the SIMPLEST fix?

- A. Increase the function memory to 10 GB
- B. Configure the function's ephemeral storage (/tmp) to a larger size, up to 10 GB
- C. Package the function as a 10 GB container image
- D. Move the work to an EC2 instance with a large EBS volume

<details><summary>Answer</summary>

**B.** Lambda **ephemeral storage** can be configured from 512 MB up to **10 GB**, which gives enough scratch space for the archive.

- A — memory and /tmp are configured separately; more memory does not add disk space.
- C — the image size limit is for code and dependencies, not writable scratch space.
- D — works but adds servers to manage when a configuration change is enough.
</details>

---

### Q38. A team needs a public HTTPS endpoint for a single Lambda function that receives webhooks from a SaaS provider. They do not need request transformation, usage plans, or caching. What has the LEAST operational overhead?

- A. Enable a Lambda function URL
- B. Create an API Gateway REST API with a Lambda proxy integration
- C. Put an Application Load Balancer in front of the function
- D. Put a Network Load Balancer in front of the function

<details><summary>Answer</summary>

**A.** A **function URL** is a built-in dedicated HTTPS endpoint for one function, with no extra service to configure.

- B — works, but adds an API resource, stages, and deployments that are not needed.
- C — works, but requires a load balancer, subnets, and listeners, and costs more.
- D — Network Load Balancers cannot target Lambda functions.
</details>

---

### Q39. A team publishes version 8 of a Lambda function and wants 10% of production traffic to go to it while 90% stays on version 7. Clients call the function through a "prod" alias. What should they do?

- A. Point the clients to $LATEST and set reserved concurrency on version 8
- B. Configure weighted routing on the "prod" alias: 90% to version 7 and 10% to version 8
- C. Create a second function and use Route 53 weighted records
- D. Set provisioned concurrency of 10% on version 8

<details><summary>Answer</summary>

**B.** A Lambda **alias** can split traffic between two versions by weight, which gives a canary release without changing clients.

- A — $LATEST is unpublished code, and concurrency settings do not split traffic.
- C — adds DNS and a separate function to manage; aliases do this natively.
- D — provisioned concurrency pre-warms environments; it does not route traffic.
</details>

---

### Q40. A game studio is building a multiplayer mobile game for players on 5G networks. Game servers must have the lowest possible latency to mobile devices by running inside the telecom carrier's network. Which service should they use?

- A. AWS Local Zones
- B. AWS Outposts
- C. AWS Wavelength
- D. Amazon CloudFront

<details><summary>Answer</summary>

**C.** **Wavelength** Zones place AWS compute inside carrier 5G networks, so traffic from mobile devices does not leave the carrier network.

- A — Local Zones are in metro areas, close to users but not inside the carrier network.
- B — Outposts runs in the customer's own data center, not at the carrier edge.
- D — a CDN for caching and delivering content, not for running game servers.
</details>
