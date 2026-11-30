# 05 — Application Integration: practice questions

> Format: question → options → correct answer with why the others are wrong.
> Try to answer first, then expand the answer.

---

### Q1. An application tier runs on EC2 behind an ALB in an Auto Scaling group. Instances sometimes hang: the OS is up but the app returns HTTP 500, and the ASG never replaces them. What do you change?

- A. Enable ELB health checks on the Auto Scaling group
- B. Increase the health check grace period
- C. Switch the scaling policy to step scaling
- D. Enable detailed monitoring on the instances

<details><summary>Answer</summary>

**A.** By default the ASG uses **EC2 status checks** only. With **ELB health checks** enabled, instances failing the ALB target health check are terminated and replaced.

- B — grace period only delays health checks.
- C — scaling policy controls capacity, not health.
- D — 1-minute metrics don't change replacement behavior.
</details>

---

### Q2. Traffic to a web app rises sharply every weekday at 08:00. New instances need 12 minutes to boot and warm caches, so users see errors each morning. What is the BEST fix with the least effort?

- A. Target tracking on CPU at 40%
- B. Simple scaling with a 60-second cooldown
- C. Scheduled scaling (or predictive scaling) to add capacity before 08:00
- D. Replace the ALB with an NLB

<details><summary>Answer</summary>

**C.** The load is **predictable**, and boot time is long, so capacity must be added **ahead** of the spike. Scheduled or predictive scaling does that; warm pools can help further.

- A/B — reactive policies start scaling only after load arrives.
- D — the load balancer is not the bottleneck.
</details>

---

### Q3. Workers in an ASG process jobs from an SQS queue. The team wants the number of instances to follow the queue length so each instance has about 10 messages to work on. What do you configure?

- A. Target tracking on average CPU utilization
- B. Scheduled scaling every 5 minutes
- C. Step scaling on `NumberOfMessagesDeleted`
- D. Target tracking on a custom "backlog per instance" metric (visible messages ÷ running instances) with a target of 10

<details><summary>Answer</summary>

**D.** AWS's recommended pattern: publish **backlog per instance** and target-track it.

- A — CPU doesn't reflect queue depth.
- B — not demand-driven.
- C — deleted messages show throughput, not backlog.
</details>

---

### Q4. Before an instance is terminated by scale-in, its application logs must be copied to S3. What should you use?

- A. User data script
- B. Auto Scaling lifecycle hook on `Terminating:Wait` that triggers the copy
- C. Scale-in protection on all instances
- D. Increase the deregistration delay to 3600 seconds

<details><summary>Answer</summary>

**B.** A **lifecycle hook** pauses the instance in `Terminating:Wait` so a script (via EventBridge + SSM Run Command or Lambda) can finish work before termination.

- A — runs at launch, not termination.
- C — blocks scale-in completely.
- D — drains connections, doesn't run your logic.
</details>

---

### Q5. A team updated the launch template with a new AMI. They want existing instances in the ASG replaced gradually while keeping at least 90% capacity healthy. What do you use?

- A. Instance refresh with minimum healthy percentage 90%
- B. Delete and recreate the ASG
- C. Detach all instances and let the ASG launch new ones
- D. Change the termination policy to `OldestInstance` and wait

<details><summary>Answer</summary>

**A.** **Instance refresh** performs a rolling replacement and honors a minimum healthy percentage.

- B/C — cause downtime or a capacity drop.
- D — only applies when scale-in happens; doesn't actively replace instances.
</details>

---

### Q6. A company exposes a public REST API built on Lambda. Each partner must be limited to 1,000 requests per day, and partners are identified by a key. What do you use?

- A. Lambda reserved concurrency per partner
- B. AWS WAF rate-based rules
- C. API Gateway usage plans with API keys
- D. An HTTP API with JWT authorizers

<details><summary>Answer</summary>

**C.** **Usage plans** set throttling and **quotas** per **API key**.

- A — concurrency is not a per-client daily quota.
- B — rate-based rules count per IP over a short window, not per partner per day.
- D — HTTP APIs don't support usage plans/API keys.
</details>

---

### Q7. An internal REST API must be reachable only from applications inside the company VPCs, never from the internet. What is the simplest design?

- A. Regional REST API with a WAF IP allow list
- B. Edge-optimized API with CloudFront geo restriction
- C. Public API with IAM authorization
- D. Private REST API accessed through an interface VPC endpoint (`execute-api`) with a resource policy

<details><summary>Answer</summary>

**D.** **Private APIs** are reachable only through an interface VPC endpoint; the resource policy limits which VPCs/endpoints can call them.

- A/B/C — the endpoint stays publicly reachable; you only filter or authenticate requests.
</details>

---

### Q8. Clients of an API Gateway REST API receive HTTP 504 errors for a backend call that takes about 45 seconds. What is the cause?

- A. The account-level throttle was exceeded
- B. The integration exceeded the default 29-second integration timeout
- C. The Lambda authorizer denied the request
- D. The payload exceeded 10 MB

<details><summary>Answer</summary>

**B.** API Gateway's default integration timeout is **29 s**; longer calls return **504**. Make the work async (e.g. return 202 and process via SQS/Step Functions).

- A — throttling returns **429**.
- C — returns 401/403.
- D — returns 413.
</details>

---

### Q9. An API Gateway REST API serves product catalog data that changes once per hour. The backend database is overloaded by repeated identical reads. What is the quickest improvement?

- A. Enable API Gateway stage caching with a TTL of up to one hour
- B. Move to an HTTP API
- C. Add more Lambda reserved concurrency
- D. Enable X-Ray tracing

<details><summary>Answer</summary>

**A.** **Stage caching** (REST APIs) serves repeated requests without calling the backend. Max TTL is 3600 s.

- B — HTTP APIs have no caching.
- C — increases load on the database.
- D — observability only.
</details>

---

### Q10. The sales team wants Salesforce opportunity data copied into S3 every night so it can be queried with Athena. No custom code is allowed. What do you use?

- A. AWS Glue crawler pointed at Salesforce
- B. A Lambda function on an EventBridge schedule
- C. Amazon AppFlow with a scheduled flow from Salesforce to S3
- D. AWS DataSync

<details><summary>Answer</summary>

**C.** **AppFlow** is the no-code SaaS ↔ AWS integration service with scheduled, on-demand, or event-driven flows.

- A — crawlers catalog data stores; they don't pull from SaaS apps.
- B — requires custom code.
- D — moves files between storage systems, not SaaS records.
</details>

---

### Q11. When an image is uploaded to S3, three independent services must each process it: thumbnails, metadata indexing, and virus scanning. Each must retry independently and not lose messages. What is the best design?

- A. S3 event → SNS topic → three SQS queues, one per service
- B. S3 event → one SQS queue polled by all three services
- C. S3 event → three Lambda functions called synchronously in sequence
- D. S3 event → Kinesis Data Streams with one shard

<details><summary>Answer</summary>

**A.** **SNS fan-out to SQS** gives each consumer its own durable queue and retry behavior.

- B — each message is consumed by only one service.
- C — tight coupling; one failure blocks the others.
- D — workable but more complex and costly than needed.
</details>

---

### Q12. An order-processing system must process messages exactly once and in the order they were sent for each customer, while different customers can be processed in parallel. What do you choose?

- A. SQS Standard queue with long polling
- B. SNS standard topic
- C. EventBridge custom bus
- D. SQS FIFO queue using the customer ID as the message group ID

<details><summary>Answer</summary>

**D.** **FIFO** keeps strict order **per message group** and deduplicates. Different groups are processed in parallel.

- A — at-least-once, best-effort ordering.
- B — no ordering or deduplication.
- C — no ordering guarantees.
</details>

---

### Q13. Consumers of an SQS queue take up to 2 minutes per message. The team notices many messages are processed twice. What is the most likely fix?

- A. Enable long polling
- B. Increase the visibility timeout above the maximum processing time
- C. Increase message retention to 14 days
- D. Convert to a delay queue

<details><summary>Answer</summary>

**B.** The default visibility timeout is **30 s**. If processing takes longer, the message becomes visible again and another consumer picks it up.

- A — reduces empty receives, not duplicates.
- C — retention is about how long unprocessed messages are kept.
- D — delays first delivery only.
</details>

---

### Q14. Some messages in an SQS queue always fail processing and block workers by being retried forever. The team wants to isolate them for later analysis. What do you configure?

- A. A dead-letter queue with a redrive policy (`maxReceiveCount`)
- B. A shorter retention period
- C. A delay queue of 15 minutes
- D. A second consumer group

<details><summary>Answer</summary>

**A.** After `maxReceiveCount` failed receives, SQS moves the message to the **DLQ**. You can redrive it back after fixing the bug.

- B — silently drops messages.
- C — postpones only.
- D — SQS has no consumer groups; the poison message still fails.
</details>

---

### Q15. Workers poll an SQS queue in a tight loop and the bill shows millions of empty `ReceiveMessage` calls. What reduces cost with the least change?

- A. Switch to a FIFO queue
- B. Use SNS instead of SQS
- C. Enable long polling (`WaitTimeSeconds` = 20)
- D. Reduce the visibility timeout

<details><summary>Answer</summary>

**C.** **Long polling** waits up to 20 s for messages, eliminating most empty responses.

- A — doesn't affect empty receives.
- B — changes the architecture to push.
- D — unrelated to polling.
</details>

---

### Q16. A company is moving an on-prem Java application that uses JMS with Apache ActiveMQ to AWS. They want a managed broker and no code changes. What do you recommend?

- A. Amazon SQS
- B. Amazon SNS
- C. Amazon Kinesis Data Streams
- D. Amazon MQ for ActiveMQ

<details><summary>Answer</summary>

**D.** **Amazon MQ** supports ActiveMQ/RabbitMQ and standard protocols (JMS, AMQP, MQTT, STOMP).

- A/B/C — require rewriting to AWS-specific APIs.
</details>

---

### Q17. Security wants automatic remediation whenever an S3 bucket becomes non-compliant with the "no public read" AWS Config rule, plus an email notification. What is the simplest design?

- A. CloudTrail trail with a metric filter
- B. EventBridge rule on the Config compliance change event (`NON_COMPLIANT`) targeting SSM Automation (or Lambda) and SNS
- C. A cron job on EC2 that scans buckets hourly
- D. GuardDuty findings to Security Hub

<details><summary>Answer</summary>

**B.** Config emits compliance change events to the default **EventBridge** bus. A rule can target remediation (SSM Automation/Lambda) and **SNS** for email. Config's built-in remediation actions are also valid.

- A — metric filters alert on log patterns; no compliance evaluation or remediation.
- C — custom, not event-driven.
- D — GuardDuty detects threats, not configuration compliance.
</details>

---

### Q18. A SaaS partner (e.g. Zendesk) can emit events to AWS. The company wants new support tickets to start a workflow in its account without polling the partner API. What do you use?

- A. EventBridge partner event source and a rule targeting Step Functions
- B. SQS queue with a public endpoint
- C. API Gateway polling the partner API with a Lambda function
- D. Amazon AppFlow on a 1-minute schedule

<details><summary>Answer</summary>

**A.** **EventBridge partner event buses** receive SaaS events directly; rules route them to targets like Step Functions.

- B — partners don't push to arbitrary queues; access control is awkward.
- C — polling, custom code.
- D — batch data flows, not event-driven workflow triggering.
</details>

---

### Q19. An e-commerce app must send order confirmations and monthly marketing newsletters from its own domain, track bounces and complaints, and use DKIM. What service fits?

- A. Amazon SNS email subscriptions
- B. Amazon Pinpoint SMS
- C. Amazon SES with configuration sets
- D. Amazon WorkMail

<details><summary>Answer</summary>

**C.** **SES** sends transactional and bulk email with DKIM/SPF/DMARC and publishes bounce/complaint events through configuration sets.

- A — SNS email is for confirmed topic subscribers with a fixed format.
- B — SMS, not email.
- D — corporate mailboxes, not application email.
</details>

---

### Q20. An insurance claim workflow runs several Lambda functions, can take up to 10 days, needs retries with backoff, branching, and a manual approval step by an adjuster. What is the BEST orchestration choice?

- A. Lambda functions calling each other asynchronously
- B. Step Functions Express workflow
- C. SQS queues between each step
- D. Step Functions Standard workflow using `.waitForTaskToken` for the approval

<details><summary>Answer</summary>

**D.** **Standard** workflows run up to **1 year** with exactly-once semantics; the **callback pattern** pauses until the adjuster returns the task token.

- A — no central error handling or visibility; fragile.
- B — Express max duration is 5 minutes.
- C — no branching or human-approval logic out of the box.
</details>

---

### Q21. An IoT backend must run a short transformation workflow (under 1 second) for about 50,000 events per second at the lowest cost. What do you choose?

- A. Step Functions Standard workflow
- B. Step Functions Express workflow
- C. AWS SWF
- D. Amazon MWAA

<details><summary>Answer</summary>

**B.** **Express** workflows handle very high start rates for short executions and are priced per execution and duration.

- A — priced per state transition and lower start rate; expensive here.
- C — legacy, not for high-volume event processing.
- D — Airflow is for scheduled data pipelines, not per-event processing.
</details>

---

### Q22. A data engineering team already has dozens of Apache Airflow DAGs on self-managed servers and wants a managed service without rewriting them. What do you recommend?

- A. AWS Step Functions
- B. AWS Glue workflows
- C. Amazon MWAA
- D. AWS Batch

<details><summary>Answer</summary>

**C.** **MWAA** runs Apache Airflow DAGs as-is (DAGs in S3).

- A/B — would require rewriting the pipelines.
- D — job execution, not DAG orchestration.
</details>

---

### Q23. Which TWO statements about SNS and SQS are correct? (Choose two.)

- A. SQS pushes messages to consumers over HTTPS
- B. An SNS subscription can use an SQS dead-letter queue for messages that cannot be delivered
- C. SQS Standard queues guarantee strict ordering
- D. SNS subscription filter policies let each subscriber receive only matching messages
- E. SNS stores messages for up to 14 days

<details><summary>Answer</summary>

**B and D.** SNS supports a **DLQ** per subscription and **filter policies** per subscriber.

- A — SQS is pull-based; consumers poll.
- C — Standard is best-effort ordering; FIFO is strict.
- E — SNS doesn't persist messages; SQS retains up to 14 days.
</details>

---

### Q24. A company wants a mobile backend API with the lowest cost and latency that simply proxies requests to Lambda functions and validates JWTs from Amazon Cognito. Caching and usage plans are not needed. What do you choose?

- A. API Gateway REST API with a Lambda authorizer
- B. Application Load Balancer with Lambda targets and OIDC authentication
- C. API Gateway WebSocket API
- D. API Gateway HTTP API with a JWT authorizer

<details><summary>Answer</summary>

**D.** **HTTP APIs** are cheaper and lower latency than REST APIs and include a native **JWT authorizer** for Cognito.

- A — works but costs more, and the extra features aren't needed.
- B — ALB charges per hour plus LCU even when idle; not the cheapest for spiky mobile traffic.
- C — for two-way persistent connections.
</details>

---

### Q25. A single Application Load Balancer fronts a web application. Requests to `/api/*` must go to a fleet of containers, and requests to `/images/*` must go to a separate EC2 fleet. What should the solutions architect configure?

- A. Two Network Load Balancers, one per fleet
- B. ALB listener rules with path-based routing to two target groups
- C. Route 53 weighted records for the two fleets
- D. Host-based routing on a Gateway Load Balancer

<details><summary>Answer</summary>

**B.** ALB **listener rules** can match on URL path (and host, headers, query strings) and forward each pattern to its own **target group**.

- A — NLB works at layer 4 and cannot route by URL path.
- C — DNS cannot see the URL path.
- D — GWLB is for inline network appliances, not HTTP routing.
</details>

---

### Q26. A multiplayer game server uses a custom TCP and UDP protocol, needs millions of connections per second with very low latency, and partners must allowlist a fixed IP address per AZ. Which load balancer fits?

- A. Application Load Balancer
- B. Classic Load Balancer
- C. Gateway Load Balancer
- D. Network Load Balancer with an Elastic IP per AZ

<details><summary>Answer</summary>

**D.** **NLB** operates at layer 4 (TCP/UDP/TLS), scales to millions of requests per second with low latency, and supports one **static or Elastic IP per AZ**.

- A — HTTP/HTTPS only and no static IPs.
- B — legacy, no UDP and no static IPs.
- C — for routing traffic through security appliances.
</details>

---

### Q27. A company must inspect all traffic entering its VPCs with a fleet of third-party virtual firewall appliances, scaled and kept highly available, and transparent to the applications. What should it use?

- A. Gateway Load Balancer with GWLB endpoints
- B. Application Load Balancer with AWS WAF
- C. Network Load Balancer in front of the appliances
- D. Security groups that reference the appliance instances

<details><summary>Answer</summary>

**A.** **Gateway Load Balancer** distributes traffic to virtual appliances using GENEVE, keeps flows sticky, and is inserted into routes via **GWLB endpoints**, so it is transparent to applications.

- B — WAF filters HTTP requests; it is not a third-party appliance fleet.
- C — NLB is not designed to insert appliances transparently into the route path.
- D — security groups do not send traffic through appliances.
</details>

---

### Q28. A web application stores user sessions in instance memory. When the Auto Scaling group scales in, some users are logged out. What is the BEST long-term fix?

- A. Enable sticky sessions on the ALB
- B. Disable scale-in for the Auto Scaling group
- C. Store session data in ElastiCache or DynamoDB
- D. Increase the instance size and reduce the number of instances

<details><summary>Answer</summary>

**C.** Making the tier **stateless** by moving sessions to **ElastiCache** (or DynamoDB) means any instance can serve any user, and scaling events no longer lose sessions.

- A — sticky sessions still lose sessions when that instance is terminated.
- B — wastes money and breaks elasticity.
- D — fewer instances does not fix the problem.
</details>

---

### Q29. An SNS topic publishes all order events. One subscriber queue only needs events where `order_type` is `international`. How can this be done without changing the publisher or adding code?

- A. Create a second SNS topic for international orders
- B. Add a subscription filter policy on the SQS subscription
- C. Have the consumer delete messages it does not need
- D. Use an SQS FIFO queue with message group IDs

<details><summary>Answer</summary>

**B.** An SNS **subscription filter policy** matches message attributes (or body) so only matching messages are delivered to that subscriber.

- A — requires changing the publisher.
- C — consumer still pays to receive and process all messages.
- D — FIFO ordering does not filter.
</details>

---

### Q30. After a customer signs up, a reminder message must be processed exactly 10 minutes later. Messages are sent to an SQS standard queue. What is the simplest approach for delays of this length?

- A. Run a Lambda function on a 1-minute schedule that checks timestamps
- B. Set a long visibility timeout on the queue
- C. Use long polling with a 10-minute wait time
- D. Send each message with `DelaySeconds` set to 600, or configure the queue as a delay queue

<details><summary>Answer</summary>

**D.** SQS message timers (`DelaySeconds`) and **delay queues** hide new messages for up to 15 minutes, so 10 minutes fits.

- A — custom scheduling code is more complex.
- B — visibility timeout applies after a consumer receives a message.
- C — the maximum long polling wait is 20 seconds, and it does not delay messages.
</details>

---

### Q31. A SaaS application must run a different Lambda function at a specific date and time for each of thousands of customers, for example to send a trial-expiry notice, with built-in retries. What should be used?

- A. Amazon EventBridge Scheduler with one-time schedules
- B. A cron job on an EC2 instance
- C. An SQS FIFO queue with delayed messages
- D. CloudWatch alarms with Lambda actions

<details><summary>Answer</summary>

**A.** **EventBridge Scheduler** supports millions of one-time or recurring schedules, invokes many AWS targets directly, and has retry policies and dead-letter queues.

- B — a single point of failure and custom code.
- C — SQS delays are at most 15 minutes.
- D — alarms react to metrics, not calendar dates.
</details>

---

### Q32. A Step Functions workflow must process each of 2 million JSON files in an S3 prefix with a Lambda function, running thousands of items in parallel. What feature should be used?

- A. A Parallel state with one branch per file
- B. A Choice state that loops over the files
- C. A Map state in Distributed mode reading the S3 prefix
- D. An Express workflow started once per file by a cron job

<details><summary>Answer</summary>

**C.** **Distributed Map** reads items from S3 and runs child workflows with high concurrency (up to thousands in parallel), designed for large-scale parallel processing.

- A — branches are fixed at design time.
- B — a sequential loop is slow and hits history limits.
- D — adds orchestration outside Step Functions.
</details>

---

### Q33. An order web tier calls a slow fulfillment service synchronously and fails during traffic spikes. Which **two** changes decouple the tiers and absorb spikes? (Choose two.)

- A. Put an SQS queue between the web tier and the fulfillment workers
- B. Increase the instance size of the web tier
- C. Add more synchronous retries in the web tier
- D. Scale the worker Auto Scaling group on the queue backlog per instance
- E. Replace the ALB with a Classic Load Balancer

<details><summary>Answer</summary>

**A and D.** A **queue** buffers orders so the web tier responds immediately, and scaling workers on **backlog per instance** matches processing capacity to demand.

- B — the bottleneck is the synchronous dependency.
- C — retries add load during spikes.
- E — a legacy load balancer does not decouple anything.
</details>

---

### Q34. A public REST API on Amazon API Gateway is receiving SQL injection attempts and traffic floods from a few IP addresses. What should be added with the LEAST operational effort?

- A. A Lambda authorizer that inspects each request body
- B. An AWS WAF web ACL with managed rule groups and a rate-based rule, associated with the API stage
- C. Security groups on the API Gateway endpoint
- D. A network ACL in front of API Gateway

<details><summary>Answer</summary>

**B.** **AWS WAF** attaches to API Gateway REST API stages; **managed rules** block SQL injection, and **rate-based rules** throttle abusive IPs.

- A — custom code to maintain.
- C — public API Gateway endpoints do not use security groups.
- D — NACLs apply to subnets you own, not to API Gateway.
</details>
