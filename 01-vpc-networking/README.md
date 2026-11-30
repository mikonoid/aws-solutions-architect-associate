# 01 — VPC & Networking

> The foundation of every AWS architecture. On the exam, networking shows up in
> almost every question: public/private subnets, routing, internet access,
> security (SG/NACL), hybrid connectivity, and private access to services.

---

## 1. VPC — core concepts

- **VPC (Virtual Private Cloud)** — an isolated virtual network within **a single region**.
  A VPC cannot span regions, but it **covers all AZs** of the region.
- **CIDR block** — an IP range (e.g. `10.0.0.0/16`). You can add a **secondary CIDR**.
  - Allowed private ranges (RFC 1918): `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`.
  - VPC CIDR size: **/16 (65536 IPs) … /28 (16 IPs)**.
  - Limits (soft): **5 VPCs per region**, **5 CIDR blocks per VPC** (both adjustable).
- **Subnet** — lives **in a single AZ** (subnet ≠ multi-AZ). The subnet CIDR is a subset of the VPC CIDR.
  - AWS **reserves 5 IPs** in every subnet (first 4 + last one).
    E.g. in `10.0.0.0/24`: `.0 .1 .2 .3` and `.255` are taken → 251 usable, not 256.
  - Sizing tip: subtract the 5 reserved IPs. Need 29 usable? `/27` gives 32−5=27 (too few) → use `/26` (64−5=59).
- **Default VPC** — created automatically in every region; all subnets are public
  (have auto-assign public IP).

### Public vs private subnet

| | Public | Private |
|---|---|---|
| Route table | has a `0.0.0.0/0 → IGW` route | **no** route to IGW |
| Public IP | resources can have public/Elastic IP | private IPs only |
| Internet access | directly via IGW | outbound via **NAT**, no inbound |

> Note: A subnet becomes "public" NOT via a flag, but via a **route to the IGW** in its route table.

### Route tables

- Every subnet is associated with exactly one route table; if none is set, it uses the VPC's **main** route table.
- **Local route** — every route table has an unremovable local route for the VPC CIDR (intra-VPC communication).
- **Longest-prefix match** — the most specific route wins (e.g. `10.0.1.0/24` beats `10.0.0.0/16` for `10.0.1.50`).
- Common targets: `0.0.0.0/0 → IGW` (public), `0.0.0.0/0 → NAT` (private outbound), peering connection, Virtual Private Gateway (VPN/DX).
- Best practice: a **dedicated route table per subnet** so you don't accidentally make a subnet public via the main table.

---

## 2. Internet Gateway, NAT, Egress-only IGW

- **Internet Gateway (IGW)** — provides two-way internet access for public subnets.
  One IGW per VPC. For an instance to reach the internet you need: public IP + route to IGW + SG/NACL allow.
- **NAT Gateway** — outbound internet access for **private** subnets (IPv4).
  - AWS-managed, scales from 5 Gbps up to **100 Gbps**, **lives in a single AZ** → for HA put a NAT in each AZ.
  - Placed in a **public** subnet, requires an **Elastic IP**. Security groups do **not** apply to a NAT Gateway.
  - Costs money (per hour + per GB). Needs an IGW in the VPC to actually reach the internet.
- **NAT Instance** — a cheap legacy, self-managed alternative (a regular EC2 doing NAT).
  - Must **disable source/destination check**; security groups **do** apply; can double as a bastion host.
  - Not HA by default (use an ASG across AZs). Bandwidth depends on the instance type.
- **Egress-only Internet Gateway** — same idea as NAT, but for **IPv6** (outbound access,
  inbound connections blocked). IPv6 addresses in AWS are always public, so NAT for IPv6 doesn't exist.

| Need | Solution |
|---|---|
| Inbound+outbound internet (IPv4/IPv6) | Internet Gateway |
| Outbound-only internet for private (IPv4) | NAT Gateway / NAT Instance |
| Outbound-only internet for private (IPv6) | Egress-only IGW |

> Gotcha: "private subnet needs internet access without a public IP" → **NAT Gateway**,
> not IGW directly.

- **Bastion host** — a hardened EC2 in a **public** subnet used as an SSH jump host to reach
  instances in **private** subnets. Lock its SG inbound to your IP only; private instances
  accept SSH only from the bastion's SG.
- **Multi-tier pattern** — ALB in public subnet → app servers in private subnet (SG allows only the
  ALB SG) → database in private subnet (SG allows only the app SG). A chain of trust via SG references.

---

## 3. Security Groups vs Network ACL

| | Security Group | Network ACL (NACL) |
|---|---|---|
| Level | **ENI / instance** level | **subnet** level |
| Scope | applies only to resources it's attached to | applies to **all** resources in the subnet |
| Stateful? | **Stateful** (response allowed automatically) | **Stateless** (needs explicit inbound+outbound) |
| Rules | **allow** only | **allow and deny** |
| Rule evaluation | all rules together (any match = allow) | **by rule number order**, first match wins |
| Can reference | other security groups, prefix lists, CIDRs | CIDRs only |
| How many per resource | up to 5 SGs per ENI (soft) | exactly **1 NACL per subnet** (a NACL can cover many subnets) |
| Defaults | deny all inbound, allow all outbound | default NACL: allow all; custom NACL: deny all |
| Typical use | primary access control (the firewall you manage) | coarse subnet guardrail / explicit IP blocking |

> Note: To **explicitly block** a specific IP (e.g. an attacker) you need a **NACL deny**,
> because SG can't deny.
> Note: For stateless NACL, don't forget **ephemeral ports** (1024–65535) for return traffic.

### Stateful vs stateless in practice

- **SG (stateful)**: allow inbound TCP 443 → the response goes back out automatically. You do
  **not** need a matching outbound rule.
- **NACL (stateless)**: allow inbound TCP 443 **and** allow outbound on **ephemeral ports**
  (1024–65535) for the reply, or the response is dropped. The ephemeral range depends on the
  client OS (Linux 32768–60999, Windows 49152–65535) — allowing 1024–65535 covers all.

### When to use each

- Use **SGs as the primary control** — simpler, stateful, support SG-to-SG references for
  multi-tier "chain of trust" (ALB SG → app SG → DB SG).
- Add **NACLs as a secondary / defense-in-depth layer** when you must **deny** specific IPs or
  enforce a subnet-wide guardrail regardless of instance-level SGs.
- Overlapping SG rules aren't "duplicates" — SGs are cumulative (a `/32` inside an allowed `/28`
  is simply already covered).

- **SG referencing**: a security group rule can reference **another security group** (same region), enabling
  multi-tier "chain of trust": ALB SG → app SG → DB SG, instead of hardcoding IPs.
- **NACL rule numbers**: `1–32766`, lower number = higher precedence, first match wins; AWS convention is
  increments of **100**. The final `*` rule denies anything unmatched. Custom NACL denies all until you add rules.

### NACLs do NOT filter certain traffic

Regardless of your NACL rules, AWS never filters these (they always pass):

- Amazon DNS (the VPC resolver). A **custom DNS server** you run yourself **is** filtered by NACLs.
- DHCP traffic
- Amazon EC2 instance metadata (`169.254.169.254`)
- Amazon ECS task metadata endpoints
- License activation for Windows instances
- Amazon Time Sync Service (`169.254.169.123`)
- Reserved IP addresses used by the default VPC router

> Note: This overlaps with VPC Flow Logs, which also don't capture Amazon DNS, DHCP, or metadata traffic.

---

## 4. VPC connectivity: Peering, Transit Gateway, VPN, Direct Connect

- **VPC Peering** — a direct connection between two VPCs (even cross-region/cross-account).
  - **NOT transitive**: A↔B and B↔C does not give A↔C. CIDRs **must not overlap**.
  - You must update route tables on both sides.
- **Transit Gateway (TGW)** — a hub connecting many VPCs and on-prem (**hub-and-spoke**).
  - Transitive, scales to thousands of VPCs, supports multicast, cross-region (peering).
  - The right choice when many VPCs need "any-to-any" connectivity.
  - **Attachments**: VPCs, Site-to-Site VPN, Direct Connect Gateway, TGW peering (inter-region), TGW Connect (SD-WAN appliances).
  - **TGW route tables** segment traffic (e.g. prod VPCs can't reach dev, all can reach shared services).
  - **ECMP over multiple VPN tunnels** raises hybrid bandwidth beyond the ~1.25 Gbps of one tunnel.
  - Share a TGW across accounts with **AWS RAM**. Attached VPCs must not have overlapping CIDRs.
  - Billed per attachment-hour and per GB processed (peering is free per hour, but data costs).
- **Site-to-Site VPN** — an IPsec tunnel over the internet to on-prem. Fast, cheap, but
  depends on the internet (variable latency).
  - Components: **Virtual Private Gateway (VGW)** on the AWS side + **Customer Gateway (CGW)** on-prem.
  - **2 tunnels** per connection for redundancy, ~1.25 Gbps per tunnel. Enable **route propagation** on the route table.
  - **Client VPN** — a separate TLS-based VPN for individual remote users (not site-to-site).
- **Direct Connect (DX)** — a private physical line to AWS. Stable latency, high
  throughput, but takes a long time to provision (weeks).
  - **Not encrypted by default** → run a VPN over DX if you need encryption.
  - **Private VIF** → reach a VPC; **public VIF** → reach public AWS services (e.g. S3). Uses BGP.
  - **Direct Connect Gateway** → connect one DX to VPCs in multiple regions.
  - Speeds: Dedicated **1/10/100/400 Gbps**; Hosted **50 Mbps–10 Gbps**.
  - **DX + VPN** as backup — the typical pattern for reliable hybrid connectivity.
  - Fast HA backup for DX while waiting for a second line → **Site-to-Site VPN**.

| Need | Solution |
|---|---|
| 2 VPCs directly | VPC Peering |
| Many VPCs + on-prem, centralized | Transit Gateway |
| Fast/cheap hybrid connection | Site-to-Site VPN |
| Stable latency, high throughput | Direct Connect |
| Reliable hybrid (prod) | Direct Connect + VPN backup |

> Gotcha: "Transitive peering" doesn't exist — if a question needs many VPCs linked → **TGW**.

---

## 5. VPC Endpoints — private access to AWS services

Let you reach AWS services **without going to the internet** (no IGW/NAT).

- **Gateway Endpoint** — only for **S3** and **DynamoDB**.
  - Free. Works via an entry in the **route table**. Doesn't leave the region.
- **Interface Endpoint (AWS PrivateLink)** — for most other services (SQS, SNS, KMS,
  API Gateway, etc.) and for your own services.
  - Creates an **ENI with a private IP** in the subnet. Paid (per hour + per GB).

| Service | Endpoint type |
|---|---|
| S3, DynamoDB | Gateway (free) or Interface |
| Other AWS / your own services | Interface (PrivateLink) |

> Note: "Private access to S3 without NAT/internet, cheaply" → **Gateway Endpoint**.

### PrivateLink for your own services

- **Provider** puts the service behind an **NLB** (or GWLB) and creates a **VPC endpoint service**.
- **Consumers** (other VPCs/accounts) create an **interface endpoint** to it. Optional manual acceptance and allowlisted principals.
- Traffic is **one-way** (consumer → provider), stays on the AWS network, no route table changes.
- Works with **overlapping CIDRs** and scales to thousands of consumers — unlike peering or TGW, which expose the whole network.

| Need | Choose |
|---|---|
| Expose one service to many VPCs/accounts (SaaS), overlapping CIDRs | PrivateLink |
| Full network connectivity between two VPCs | VPC Peering |
| Full network connectivity across many VPCs + on-prem | Transit Gateway |

---

## 6. DNS and Route 53 (networking part)

- A VPC has a built-in DNS resolver at `VPC base +2` (`169.254.169.253` / `.2`).
- VPC flags: `enableDnsSupport` and `enableDnsHostnames` — needed for DNS names
  and for **Interface Endpoints** to work via private DNS names.
- **Hosted zones**:
  - **Public hosted zone** — routes internet DNS (resolvable publicly).
  - **Private hosted zone** — resolves names **inside associated VPCs** only (needs both VPC DNS flags on).
- **Record types**: `A` (IPv4), `AAAA` (IPv6), `CNAME` (not at zone apex), `MX`, `TXT`, `NS`.
  - **Alias record** — Route 53-specific, free, maps a name (including the **zone apex**) to an AWS
    resource (ALB, CloudFront, S3 website, API GW). Prefer Alias over CNAME for AWS targets.
- **Route 53 Resolver**:
  - **Inbound endpoint** — on-prem → resolves AWS DNS.
  - **Outbound endpoint** — AWS → resolves on-prem DNS (conditional forwarding).
- **Routing policies** (common exam picks):
  - **Simple** — one record, no health checks.
  - **Weighted** — split traffic by percentage (A/B testing, canary).
  - **Latency** — send users to the lowest-latency region.
  - **Failover** — active/passive with health checks (primary → secondary on failure).
  - **Geolocation** — route by user's location (compliance, localized content).
  - **Geoproximity** — route by geographic distance with a bias to shift traffic.
  - **Multivalue answer** — return multiple healthy IPs (simple client-side load spreading, not a substitute for an ELB).
  - **IP-based** — route by the client's source IP CIDR (e.g. route a known ISP to a specific endpoint).
- **Health checks** drive Failover/Multivalue and can monitor endpoints, other health checks (**calculated**), or **CloudWatch alarms**.
  - Health checkers live on the internet: for a **private** resource, use a CloudWatch alarm-based health check.
- Route 53 is also a **domain registrar**, supports **DNSSEC**, and has a **100% availability SLA**.
- **Route 53 Resolver DNS Firewall** blocks DNS queries to malicious/unwanted domains from VPCs.

> Note: TTL affects how fast DNS changes propagate. Alias records to AWS resources ignore manual TTL (managed by AWS).

### Route 53 Application Recovery Controller (ARC)

Coordinates failover for applications across AZs and regions, beyond plain DNS health checks.

- **Routing control** — manual on/off switches that flip Route 53 health checks, so you decide when traffic moves to the standby cell/region.
  Runs on a highly available **cluster** (data plane in 5 regions), so you can fail over even when a region's control plane is impaired.
- **Safety rules** — guardrails on routing controls (e.g. "at least one cell must stay on") so an operator can't turn everything off by mistake.
- **Readiness checks** — verify the standby has matching capacity, quotas, and configuration before you need it.
- **Zonal shift** — temporarily move traffic away from one impaired **AZ** for supported resources (ALB, NLB, EC2 Auto Scaling, EKS). Expires automatically.
- **Zonal autoshift** — AWS shifts traffic away from an AZ for you when it detects an AZ impairment.
- **Region switch** — orchestrated plans for multi-region failover (scale up standby, flip traffic, promote databases).

| Need | Choose |
|---|---|
| Automatic DNS failover based on endpoint health | Route 53 failover routing + health checks |
| Operator-controlled, highly reliable multi-region failover with guardrails | ARC routing control + safety rules |
| Move traffic away from one bad AZ quickly | ARC zonal shift / zonal autoshift |
| Verify the DR environment is actually ready | ARC readiness checks |

---

## 7. Flow Logs and network monitoring

- **VPC Flow Logs** — logs traffic **metadata** (accept/reject), NOT the payload.
  - Level: VPC / subnet / ENI. Destinations: **CloudWatch Logs**, **S3**, Amazon Data Firehose.
  - Use: diagnosing "why traffic isn't flowing", auditing, security.
  - Immutable: you **can't edit a flow log after creation** — delete and recreate.
  - Does **not** capture: Amazon DNS traffic, DHCP, or traffic to instance metadata (`169.254.169.254`).
- **Traffic Mirroring** — copies **actual packets** from an ENI for deep analysis (IDS/IPS).
  - When you need the traffic content itself, not just metadata.

> Note: "Why are packets dropped / who is blocking traffic" → **Flow Logs** (look for REJECT).
> Gotcha: Flow Logs don't show packet contents → if you need the payload, use **Traffic Mirroring**.

---

## 8. Elastic Load Balancing

| | ALB | NLB | GWLB |
|---|---|---|---|
| OSI layer | **7** (HTTP/HTTPS, gRPC, WebSocket) | **4** (TCP, UDP, TLS) | **3** (IP packets, GENEVE 6081) |
| Routing | path, host, header, query string, method, source IP | port/protocol | to a fleet of virtual appliances |
| Static IP | **no** (DNS name only) | **yes**, one per AZ, can use **Elastic IPs** | — |
| Performance | high | **millions of req/s, ultra-low latency** | — |
| Client source IP | `X-Forwarded-For` header | **preserved** | preserved |
| Targets | instances, IPs, **Lambda**, containers (dynamic ports) | instances, IPs, **ALB** | appliance instances/IPs |
| Use | web apps, microservices, path-based routing | gaming, IoT, non-HTTP, static IP, PrivateLink | inline firewalls, IDS/IPS, DPI |

- **Classic Load Balancer** is legacy — never the right answer for new designs.
- **Listeners + rules + target groups**. Health checks per target group; unhealthy targets get no traffic.
- **TLS termination** with ACM certs; **SNI** lets one ALB/NLB serve multiple certificates/domains.
- **Cross-zone load balancing**: ALB **on** by default (no charge); NLB/GWLB **off** by default (inter-AZ data charges if enabled).
- **Sticky sessions**: ALB uses cookies; NLB sticks by source IP.
- **Deregistration delay** (connection draining) lets in-flight requests finish before a target is removed.
- ALB extras: **WAF** integration, built-in **authentication** (Cognito/OIDC), redirects (HTTP→HTTPS), fixed responses.
- Internet-facing ELBs live in **public subnets**; targets can stay in **private subnets**.
- Pair with an **Auto Scaling group** across multiple AZs for HA.

> Gotcha: "Need a static IP / allowlist for clients" → **NLB** (Elastic IPs) or **Global Accelerator** in front of an ALB.
> Gotcha: "Route `/api` and `/images` to different services" → **ALB** path-based routing.
> Gotcha: "Insert third-party firewalls transparently into traffic" → **GWLB**.

---

## 9. CloudFront and Global Accelerator

### CloudFront (CDN)

- Caches content at **edge locations** worldwide → lower latency, less load on origins.
- **Origins**: S3 bucket, ALB, EC2, API Gateway, any custom HTTP server. **Origin groups** give origin failover.
- **Cache behaviors** by path pattern, TTLs, cache policies; **invalidations** to purge content.
- Securing S3 origins: **Origin Access Control (OAC)** (replaces legacy OAI) + bucket policy, so users can't bypass CloudFront.
- Restricting content: **signed URLs** (one file) or **signed cookies** (many files), **geo restriction** (allow/deny countries).
- Security: **AWS WAF**, **Shield Standard** included, HTTPS with **ACM cert in us-east-1**, field-level encryption.
- Edge compute: **CloudFront Functions** (lightweight header/URL rewrites) vs **Lambda@Edge** (heavier logic, network calls). See below.
- Works for static **and** dynamic content (keeps connections warm to origin over the AWS backbone).

### CloudFront Functions vs Lambda@Edge

CloudFront has four trigger points: **viewer request → origin request → origin response → viewer response**.
Viewer events run on every request; origin events run only on cache misses.

| | CloudFront Functions | Lambda@Edge |
|---|---|---|
| Runtime | JavaScript only | Node.js, Python |
| Triggers | **viewer request/response only** | all four (viewer + origin) |
| Runs at | 400+ edge locations | regional edge caches |
| Max duration | **< 1 ms** | 5 s (viewer), 30 s (origin) |
| Memory / package | 2 MB / 10 KB | 128 MB–10 GB / 1 MB (viewer), 50 MB (origin) |
| Network / file access | **no** | **yes** |
| Request body access | no | yes |
| Scale / cost | millions of req/s, ~1/6 the price | thousands of req/s, higher cost |
| Deployed from | CloudFront | **us-east-1**, replicated to edges |

- **CloudFront Functions**: header manipulation, URL rewrites/redirects, cache-key normalization, simple token (JWT) validation, A/B via cookie.
  Can read a **CloudFront KeyValueStore** for small lookup data.
- **Lambda@Edge**: call external services (auth, databases), generate dynamic responses, modify origin responses (e.g. image resizing), inspect the request body.

> Gotcha: "Simple, high-volume URL rewrite/header change at the lowest cost and latency" → **CloudFront Functions**.
> Gotcha: "Needs a network call or runs at origin request/response" → **Lambda@Edge**.

### Global Accelerator

- Gives **2 static anycast IPs** that route users over the **AWS global network** to the nearest healthy regional endpoint.
- Endpoints: ALB, NLB, EC2, Elastic IPs. Fast **regional failover** (seconds, no DNS caching issues).
- Works for **TCP/UDP**, so it fits non-HTTP workloads (gaming, IoT, VoIP). **No caching**.

| Need | Choose |
|---|---|
| Cache static/dynamic web content near users | CloudFront |
| Static IPs + fast multi-region failover, TCP/UDP | Global Accelerator |
| Serve private S3 content only via the CDN | CloudFront + OAC |
| Time-limited access to premium content | CloudFront signed URLs/cookies |

---

## 10. Quick recap (TL;DR)

- VPC = region; subnet = one AZ; AWS reserves **5 IPs** per subnet.
- Public subnet = **route to IGW**.
- Outbound internet for private: IPv4 → **NAT Gateway**, IPv6 → **Egress-only IGW**.
- NAT Gateway — **per-AZ**, in a public subnet, with an Elastic IP, up to 100 Gbps (no SG).
- **SG** = stateful, allow only, instance level, can reference other SGs. **NACL** = stateless, allow+deny, subnet level.
- Block a specific IP → **NACL deny**.
- Route tables: unremovable **local route**, **longest-prefix match** wins, one RT per subnet (best practice).
- Many VPCs "any-to-any" → **Transit Gateway** (peering is not transitive).
- Private access to S3/DynamoDB without NAT → **Gateway Endpoint** (free).
- Other services privately → **Interface Endpoint / PrivateLink**.
- Hybrid: fast/cheap → **Site-to-Site VPN** (VGW+CGW, 2 tunnels); stable/high-throughput → **Direct Connect** (not encrypted by default).
- Traffic diagnostics → **VPC Flow Logs** (metadata), contents → **Traffic Mirroring**.
- Expose one service to many VPCs, overlapping CIDRs → **PrivateLink** (NLB + endpoint service).
- **ALB** = L7 routing, **NLB** = L4, static IPs, extreme performance, **GWLB** = inline appliances.
- **CloudFront** = CDN + OAC/signed URLs; **Global Accelerator** = 2 static anycast IPs, TCP/UDP, fast failover.
- Edge logic: simple, viewer-only, sub-ms → **CloudFront Functions**; network calls / origin events → **Lambda@Edge**.
- Controlled multi-region failover with guardrails → **Route 53 ARC**; bad AZ → **zonal shift**.
- Route 53: Alias at zone apex, routing policies, health checks (CloudWatch alarm for private resources).

## 11. Questions

See [`questions.md`](questions.md)
