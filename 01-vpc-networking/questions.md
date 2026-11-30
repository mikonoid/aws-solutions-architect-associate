# 01 — VPC & Networking: practice questions

> Format: question → options → **correct answer** with an explanation of why it's
> right and why the others are wrong. Try to answer first, then expand the answer.

---

### Q1. An instance in a private subnet must download data from the internet (OS updates) but must not be reachable from outside. What do you configure?

- A. Assign an Elastic IP to the instance
- B. Add a `0.0.0.0/0 → IGW` route to the subnet's route table
- C. Place a NAT Gateway in a public subnet and add a route to it
- D. Enable VPC Peering

<details><summary>Answer</summary>

**C.** A NAT Gateway gives private instances **outbound-only** internet access without
opening inbound connections. The NAT goes in a **public** subnet with an Elastic IP, and
the private subnet's route table gets `0.0.0.0/0 → nat-...`.

- A/B would make the instance publicly reachable (inbound connections) — violates the requirement.
- D — peering is unrelated to internet access.
</details>

---

### Q2. You need private (no internet, no NAT) and free read/write access to S3 from private instances. What do you choose?

- A. Interface Endpoint (PrivateLink) for S3
- B. Gateway Endpoint for S3
- C. NAT Gateway
- D. VPC Peering to a VPC that has S3

<details><summary>Answer</summary>

**B.** For **S3** and **DynamoDB** there's a **Gateway Endpoint** — free, works via a
route table entry, and never goes to the internet.

- A — an Interface Endpoint for S3 exists but is **paid**; the "free" requirement → Gateway.
- C — NAT costs money and goes through the internet.
- D — S3 doesn't live in a VPC, so peering is irrelevant.
</details>

---

### Q3. You need to explicitly block inbound traffic from a specific attacker IP at the subnet level. What do you use?

- A. Security Group deny rule
- B. Network ACL deny rule
- C. IAM policy
- D. Route table blackhole

<details><summary>Answer</summary>

**B.** A Security Group **doesn't support deny** (allow only). Explicit IP blocking is
done via a **NACL deny** rule at the subnet level (with a lower rule number so it's
evaluated before any allow).

- A — SG has no deny.
- C — IAM doesn't filter network traffic.
- D — a blackhole route affects CIDR routing; it's not a security mechanism for a single inbound IP.
</details>

---

### Q4. A company has 15 VPCs and an on-prem data center and needs centralized any-to-any connectivity. What do you choose?

- A. A full mesh of VPC Peering between all VPCs
- B. Transit Gateway
- C. A separate IGW in each VPC
- D. Direct Connect between VPCs

<details><summary>Answer</summary>

**B.** **Transit Gateway** is hub-and-spoke, transitive, scales to thousands of VPCs, and
attaches on-prem. For 15 VPCs a full peering mesh = `n(n-1)/2 = 105` connections and is
non-transitive → hard to manage.

- A — unmanageable number of peerings, not transitive.
- C — IGW is about the internet, not VPC-to-VPC connectivity.
- D — DX connects on-prem to AWS, not VPCs to each other.
</details>

---

### Q5. Engineers report packets to an instance are being dropped. You need to find out whether SG/NACL is blocking them, without changing the configuration. What do you enable?

- A. CloudTrail
- B. VPC Flow Logs
- C. Traffic Mirroring
- D. GuardDuty

<details><summary>Answer</summary>

**B.** **VPC Flow Logs** capture traffic metadata tagged **ACCEPT/REJECT** — you can see
exactly what's being rejected. It's the cheapest and standard way to diagnose reachability.

- A — CloudTrail logs **API calls**, not network traffic.
- C — Traffic Mirroring gives **packet contents** (overkill and more expensive here).
- D — GuardDuty is threat detection, not drop diagnosis.
</details>

---

### Q6. What is the maximum number of usable (available) IPs in a subnet with CIDR `/24`?

- A. 256
- B. 255
- C. 254
- D. 251

<details><summary>Answer</summary>

**D. 251.** A `/24` has 256 addresses total, but AWS **reserves 5** in every subnet
(network, VPC router, DNS, future use, broadcast) → `256 − 5 = 251`.
</details>

---

### Q7. You need a hybrid connection to on-prem with **stable low latency** and high throughput for prod. What do you choose?

- A. Site-to-Site VPN
- B. Direct Connect
- C. VPC Peering
- D. NAT Gateway

<details><summary>Answer</summary>

**B.** **Direct Connect** is a private physical line with stable latency and high
throughput (unlike VPN over the public internet).

- A — VPN is cheap/fast to launch, but latency depends on the internet.
- C/D — not hybrid on-prem solutions.

> For prod reliability, teams often combine **DX + VPN as backup**.
</details>

---

### Q8. Private instances with **IPv6** addresses need outbound-only internet access. What do you use?

- A. NAT Gateway
- B. Egress-only Internet Gateway
- C. Internet Gateway
- D. NAT Instance

<details><summary>Answer</summary>

**B.** For **IPv6**, outbound-only access is provided by an **Egress-only Internet Gateway**.
NAT (Gateway/Instance) works for **IPv4**. IPv6 addresses in AWS are globally routable,
so a regular IGW would allow inbound connections too.
</details>

---

### Q9. VPC-A is peered with VPC-B, and VPC-B is peered with VPC-C. Why can't instances in A reach instances in C?

- A. Security Groups need updating
- B. VPC Peering is not transitive — you need a direct A↔C peering or a Transit Gateway
- C. The CIDR blocks overlap
- D. An IGW is missing

<details><summary>Answer</summary>

**B.** **VPC Peering is not transitive**: traffic does not flow "through" an intermediate
VPC. You need either a direct A↔C peering or a **Transit Gateway** as a hub.
</details>

---

### Q10. A NAT Gateway is deployed in a single AZ. During an outage of that AZ, private instances in **other** AZs lost internet access. How do you fix this for HA?

- A. Increase the NAT Gateway size
- B. Deploy a separate NAT Gateway in each AZ and route locally
- C. Move the NAT Gateway into a private subnet
- D. Replace the NAT Gateway with an IGW

<details><summary>Answer</summary>

**B.** A NAT Gateway is a **zonal** resource. For resilience, create a **NAT Gateway in
each AZ**, and each private subnet's route table points to the NAT **in its own AZ**.

- A — size doesn't protect against an AZ failure.
- C — a NAT must be in a public subnet.
- D — an IGW would make the instances public, breaking privacy.
</details>

---

### Q11. A colleague created a VPC with IPv4 CIDR `10.0.0.0/24` but now needs to host more resources and is running out of IP space. He plans to create a brand-new VPC with a larger range. What's a better, reliable approach?

- A. Delete the existing subnets in the VPC and create new subnets
- B. He is thinking of the right approach (create a new, bigger VPC)
- C. Create a new VPC and connect the old VPC with the new one
- D. Expand the existing VPC by adding a secondary CIDR to it

<details><summary>Answer</summary>

**D.** A VPC supports **secondary CIDR blocks**. You can add more address space to the
existing VPC without recreating it, then add new subnets in the new range.

- A — deleting/recreating subnets doesn't add more address space (still limited by the `/24`).
- B — creating a whole new VPC is unnecessary disruption and migration effort.
- C — peering adds complexity and the CIDRs here would also need to not overlap; not the simplest reliable fix.
</details>

---

### Q12. You have a bastion host EC2 in a public subnet and want to SSH to it. The route table already has an Internet Gateway. What is the **secure and minimal** configuration for the SSH request to work?

- A. Allow SSH (port 22) on SG inbound and SG outbound; allow NACL inbound and outbound for `0.0.0.0/0`
- B. Allow SSH (port 22) on SG inbound and SG outbound; allow NACL inbound for your IP address
- C. Allow SSH (port 22) on SG inbound and NACL inbound for your IP address
- D. Allow SSH (port 22) on SG inbound; allow NACL inbound and NACL outbound for your IP address

<details><summary>Answer</summary>

**D.** Security Groups are **stateful** — allowing SSH **inbound** is enough; the return
traffic is automatically allowed (no outbound SG rule needed). NACLs are **stateless**, so
you need both **inbound and outbound** rules. Scoping to **your IP** is the secure/minimal choice.

- A — allowing NACL for `0.0.0.0/0` is not minimal/secure (opens to the whole internet).
- B — missing the NACL **outbound** rule (NACL is stateless, so return traffic would be blocked).
- C — same problem: no NACL outbound rule for the return traffic.

> Key trap: SG stateful (inbound only) vs NACL stateless (needs inbound **and** outbound,
> on ephemeral ports for the response).
</details>

---

### Q13. A MAC-address-dependent application (licensing is tied to the MAC) will run on an on-demand `r4.2xlarge` EC2 instance. How do you ensure the MAC address does **not change** even if the instance is restarted or rebooted?

- A. Assign a static MAC address to the EC2 instance while setting up the server
- B. Use a VPC with an Elastic Network Interface that has a fixed MAC address
- C. Use a VPC with a private subnet for the EC2 — the MAC will be fixed by default
- D. Use a VPC with a private subnet and configure the MAC address to be tied to that subnet

<details><summary>Answer</summary>

**B.** An **Elastic Network Interface (ENI)** keeps a **fixed MAC address** for its
lifetime. Attach an ENI to the instance; across stop/start/reboot the ENI (and its MAC)
stays the same.

- A — you can't manually assign an arbitrary static MAC in EC2.
- C — a private subnet doesn't guarantee a fixed MAC by itself.
- D — MAC addresses aren't "tied to a subnet"; they belong to the ENI.
</details>

---

### Q14. You want a direct, **private** communication mechanism to S3 from within your VPC. What feature provides this connectivity?

- A. Direct Connect
- B. S3 PrivateLink
- C. S3 VPC Endpoint
- D. S3 Peering

<details><summary>Answer</summary>

**C.** An **S3 VPC Endpoint** (Gateway Endpoint) provides direct, private access to S3
from within the VPC, without going over the internet.

- A — Direct Connect links on-prem to AWS, not a VPC-to-S3 private path.
- B — the common/expected answer here is the VPC Endpoint; while S3 does support interface
  endpoints, "S3 PrivateLink" is not the standard name for the direct S3 connectivity feature.
- D — "S3 Peering" doesn't exist.
</details>

---

### Q15. Where are security groups applied within the AWS VPC?

- A. Subnets
- B. EC2 Instances
- C. Elastic Network Interfaces
- D. Route Tables

<details><summary>Answer</summary>

**C.** Security groups are applied at the **Elastic Network Interface (ENI)** level. An
EC2 instance "has" a security group because the SG is attached to the instance's ENI.

- A — NACLs are applied at the subnet level, not SGs.
- B — effectively via the ENI, but the precise attachment point is the ENI.
- D — route tables control routing, not security filtering.
</details>

---

### Q16. You set up a peering connection between two VPCs with proper Security Groups and Route Tables, launched EC2 instances in both, but communication times out. What could be the reason?

- A. Security groups of the EC2 instances are not configured to allow traffic from the peered VPC
- B. Network ACLs have been configured not to allow traffic from the peered VPC
- C. Peered VPCs are in different regions
- D. Route tables of both VPCs only contain a specific IP range for the peering connection, and one of the EC2 instances is outside the configured IP ranges

<details><summary>Answer</summary>

**D.** The stem says SGs and route tables are configured "properly." The most likely
remaining cause is that the route tables cover only a **specific IP range**, and one EC2
instance's IP is **outside** that range, so its traffic isn't routed over the peering
connection and times out.

- A/B — the question states SGs are properly configured; NACLs aren't mentioned as misconfigured.
- C — cross-region peering is supported and wouldn't by itself cause a timeout.
</details>

---

### Q17. For route tables, what is a best practice when creating routes for multiple subnets?

- A. Put all routes into the MAIN route table so all subnets dynamically use it (fewest route tables to manage)
- B. Create a unique route table for each subnet
- C. Place a default route to the IGW in the MAIN route table and allow all subnets, minus the exceptions, to use it
- D. Place a default route to the corporate HQ over Direct Connect in the MAIN route table, minus the exceptions

<details><summary>Answer</summary>

**B.** Best practice is to **create a dedicated (custom) route table per subnet**. This
avoids accidentally making a subnet public via the MAIN route table and gives explicit,
auditable control over each subnet's routing.

- A/C — relying on the MAIN route table with a default IGW route risks unintentionally
  exposing subnets to the internet (anything using MAIN becomes public).
- D — a specific hybrid design, not a general best practice for multiple subnets.
</details>

---

### Q18. You peered VPC A↔B and VPC B↔C, and created a NAT Gateway in VPC B. You want VPC A and VPC C to use VPC B's NAT Gateway to reach the internet, but only VPC B's resources can. Why?

- A. Route tables in VPC A and VPC C are not configured to use VPC B's NAT Gateway
- B. Using another VPC's NAT Gateway is not supported in AWS
- C. VPC B's subnet containing the NAT Gateway is not configured in VPC A and VPC C route tables
- D. The NAT Gateway is not created inside VPC B's public subnet

<details><summary>Answer</summary>

**B.** You **cannot use a NAT Gateway across a VPC peering connection**. Edge-to-edge
routing through a peered VPC's NAT Gateway (also IGW, VPN, DX) is **not supported**. Each
VPC needs its own NAT Gateway for internet access.

- A/C — no route-table change makes cross-VPC NAT work; it's an architectural limitation.
- D — the stem implies VPC B's resources already reach the internet, so the NAT is placed correctly.
</details>

---

### Q19. Select **two** statements that are true about Security Groups.

- A. A Security Group has allow rules and deny rules
- B. By default, incoming traffic is allowed regardless of any rules
- C. By default, a newly created security group allows all outbound traffic
- D. A Security Group is the first layer of security

<details><summary>Answer</summary>

**C and D.** A default SG **allows all outbound** traffic, and the SG (at the instance/ENI
level) acts as the **first line of defense** for the instance.

- A — SGs are **allow-only** (no deny rules); that's NACLs.
- B — default SG **denies all inbound** until you add allow rules.
</details>

---

### Q20. A VPC was initially created with CIDR `20.0.0.0/16`. A route table shows a route for `30.0.0.0/20` pointing to a **local** target. Which statement is correct?

- A. It's a VPC peering connection route for `30.0.0.0/20`
- B. It's a VPN connection route for a remote network `30.0.0.0/20`
- C. It's a Direct Connect route for a remote network `30.0.0.0/20`
- D. `30.0.0.0/20` is a secondary CIDR range added to the VPC, with a local route

<details><summary>Answer</summary>

**D.** A **local** target means the destination is inside the VPC. Since `30.0.0.0/20` is
outside the primary `20.0.0.0/16`, it must be a **secondary CIDR block** added to the VPC
— AWS automatically adds a local route for it.

- A/B/C — peering, VPN, and DX routes point to a peering connection, VGW, etc., **not** `local`.
</details>

---

### Q21. How does a Lambda function communicate with resources inside your VPC?

- A. A VPC Gateway is configured
- B. A VPC Endpoint is configured
- C. An ENI is established for Lambda
- D. You cannot do this

<details><summary>Answer</summary>

**C.** When you enable VPC access for a Lambda function, Lambda creates an **Elastic
Network Interface (ENI)** in the chosen subnets, giving it a private IP to reach VPC
resources (RDS, ElastiCache, etc.).

- A/B — not how Lambda attaches to a VPC.
- D — Lambda can access VPC resources via VPC configuration.
</details>

---

### Q22. If VPC A is peered to VPC B, and VPC B is peered to VPC C, can VPC A and VPC C communicate directly?

- A. Yes, VPC transitive peering is enabled by default
- B. No, VPC transitive peering is not enabled by default
- C. Yes, as long as a networking service in VPC B forwards the packets on A's behalf
- D. No, VPC transitive peering is not a supported feature in AWS

<details><summary>Answer</summary>

**D.** **VPC peering is never transitive** in AWS — there's no setting to enable it. For
A↔C you need a direct peering or a **Transit Gateway**.

- A/B — it's not a toggle; it's simply unsupported.
- C — routing "through" VPC B (edge-to-edge) is not supported.
</details>

---

### Q23. Two VPCs in **different regions** (`172.10.0.0/16` and `192.168.0.0/16`) need their subnets to communicate, and the team explicitly wants **no transitive peering**. Best solution?

- A. Use VPC Peering (AWS-provided connectivity between two VPCs)
- B. Use a Software VPN appliance between the VPCs
- C. Use VPC-to-VPC routing over an IPsec VPN connection
- D. VPC-to-VPC routing in an AWS Direct Connect location

<details><summary>Answer</summary>

**A.** **Inter-Region VPC Peering** directly connects two VPCs with non-overlapping CIDRs,
is AWS-managed (no appliances), and is inherently **non-transitive** — exactly what's asked.

- B/C — software/IPsec VPN adds unnecessary management overhead when peering fits.
- D — Direct Connect is for on-prem to AWS, not the simplest VPC-to-VPC answer here.
</details>

---

### Q24. Two EC2 instances in the **same subnet** each reference the **other's security group ID**. You move Instance B to a different AZ by snapshotting and launching a new instance (new IP), reusing the same security groups. Instance B now lives in a different subnet, and communication fails. What is the most likely problem?

- A. VPC routes are misconfigured between AZs
- B. A NACL is misconfigured
- C. The security group must be modified on Instance B since it moved to a new AZ
- D. The security groups for both instances must be updated to reflect the new sources and destinations

<details><summary>Answer</summary>

**B.** Moving to another AZ means Instance B is now in a **different subnet**, so traffic
crosses subnet boundaries and the **NACLs** of both subnets now apply. A NACL on the new
subnet that doesn't allow the traffic (NACLs are stateless, so ephemeral ports must be
allowed on the return path too) breaks communication.

- A — the VPC `local` route covers every subnet in every AZ; it cannot be removed.
- C/D — security group rules that reference **another SG ID** keep working after IP or AZ
  changes, so no SG update is needed.
</details>

---

### Q25. You have an S3 **Gateway VPC Endpoint** serving some buckets. You create a new S3 bucket and reuse the endpoint, but requests from EC2 fail with **Access Denied**. Select **two** possible causes.

- A. The VPC endpoint policy is restricted to certain buckets and doesn't include the new bucket
- B. The IAM role/user doesn't have access to the new S3 bucket
- C. AWS's default DENY policy blocks IAM users/roles that already have access to the bucket
- D. You must add the new bucket hostname as destination and the endpoint ID as target in the route table

<details><summary>Answer</summary>

**A and B.** Access to S3 via an endpoint is governed by **both** the **VPC endpoint policy**
and **IAM permissions** (and the bucket policy). If the endpoint policy whitelists specific
buckets, or IAM doesn't allow the new bucket, you get Access Denied.

- C — there's no such "default DENY that blocks already-authorized users" mechanism.
- D — gateway endpoints add a **prefix-list route** automatically; you don't add per-bucket
  hostname routes manually.
</details>

---

### Q26. Select **two** statements that are true about VPCs.

- A. Subnets can span Availability Zones
- B. A VPC can have the same IP address range as another VPC in the same AWS account
- C. A VPC can span AWS Regions
- D. Secondary VPC CIDR blocks can be added after the VPC is created

<details><summary>Answer</summary>

**B and D.** Two VPCs can use the **same CIDR** (they're isolated; it only matters if you
try to peer them). You can also add **secondary CIDR blocks** to a VPC after creation.

- A — a subnet lives in exactly **one AZ**; it cannot span AZs.
- C — a VPC is **regional** and cannot span regions (use peering/TGW for cross-region).
</details>

---

### Q27. You're troubleshooting communication problems between EC2 instances in a VPC. Where can you see the **accepted and denied** firewall traffic for Security Groups and NACLs?

- A. CloudTrail
- B. CloudWatch Logs
- C. Application Load Balancer Logs
- D. VPC Flow Logs

<details><summary>Answer</summary>

**D.** **VPC Flow Logs** record IP traffic metadata with an **ACCEPT/REJECT** action, so
you can see what SGs/NACLs allowed or denied.

- A — CloudTrail logs **API activity**, not packet accept/reject.
- B — CloudWatch Logs is a **destination** for Flow Logs, but the feature that captures the
  accept/deny data is VPC Flow Logs.
- C — ALB access logs cover HTTP requests to the load balancer, not SG/NACL decisions.
</details>

---

### Q28. How is a VPC charged?

- A. By the number of subnets provisioned
- B. By the size of the VPC CIDR block
- C. By the number of routes defined
- D. A VPC does not have a fee

<details><summary>Answer</summary>

**D.** A **VPC itself is free**. You pay for resources/traffic inside it (NAT Gateways,
public IPv4 addresses including Elastic IPs (billed hourly since February 2024), data transfer, interface endpoints, etc.), but not for the VPC,
subnets, route tables, IGW, SGs, or NACLs.
</details>

---

### Q29. A VPC `10.10.0.0/16` has a public subnet and two private subnets (`10.10.2.0/24` = private-1, `10.10.3.0/24` = private-2), each private subnet with its own route table. An EC2 in private-1 cannot reach an RDS MySQL DB in private-2. Select **two** possible reasons.

- A. One private subnet route table's **local route** was changed to restrict access to within the subnet IP range
- B. The RDS security group **inbound** rule is misconfigured with `10.10.1.0/24` instead of `10.10.2.0/24`
- C. The `10.10.3.0/24` subnet's NACL is modified to **deny inbound on port 3306** from `10.10.2.0/24`
- D. The RDS security group **outbound** doesn't contain a rule for ALL traffic or port 3306 for `10.10.2.0/24`

<details><summary>Answer</summary>

**B and C.** The RDS **inbound** SG must allow the EC2's subnet (`10.10.2.0/24`); pointing
it at `10.10.1.0/24` blocks the EC2 (B). A **NACL deny** on 3306 inbound to private-2 from
private-1 also blocks it (C).

- A — the VPC **local route cannot be modified or removed**, so this isn't a valid cause.
- D — SGs are **stateful**; the RDS outbound rule is irrelevant since response traffic is
  automatically allowed for an accepted inbound connection.
</details>

---

### Q30. You created VPC `10.10.0.0/16` and subnet `10.10.1.0/24`. A `/24` has 256 addresses, but the console shows only **251 available** IPs, with no resources launched yet. Why?

- A. The first four IP addresses and the last IP address in each subnet CIDR are reserved by AWS
- B. AWS reserves 5 IPs for every VPC, taken from the first subnet you create
- C. AWS launches monitoring resources in the new VPC when the first subnet is created, reserving 5 IPs
- D. None of the above

<details><summary>Answer</summary>

**A.** AWS **reserves 5 IPs in every subnet**: the first four (`.0` network, `.1` VPC
router, `.2` DNS, `.3` future use) and the last (`.255` broadcast). `256 − 5 = 251`.

- B/C — the reservation is **per subnet**, not a per-VPC or monitoring reservation.
</details>

---

### Q31. A web application must route `/api/*` to one group of containers and `/images/*` to another, behind a single endpoint. Which load balancer?

- A. Network Load Balancer
- B. Application Load Balancer
- C. Gateway Load Balancer
- D. Classic Load Balancer

<details><summary>Answer</summary>

**B.** The **ALB** is layer 7 and supports **path-based** (and host/header) routing to different target groups.

- A — layer 4, no path routing.
- C — for inline virtual appliances.
- D — legacy, no advanced routing.
</details>

---

### Q32. A partner must allowlist your application's IP addresses in their firewall. The app handles millions of TCP connections with very low latency. What do you use?

- A. ALB with a fixed DNS name
- B. NLB with Elastic IPs per AZ
- C. CloudFront
- D. Route 53 multivalue answer

<details><summary>Answer</summary>

**B.** An **NLB** provides one static IP per AZ (can be Elastic IPs) and extreme TCP performance.

- A — ALB has no static IPs (DNS only, IPs change).
- C — edge IP ranges are large and change.
- D — DNS, not static entry IPs.
</details>

---

### Q33. Security requires that all traffic entering a VPC passes through a fleet of third-party firewall appliances, transparently and with automatic scaling. What do you use?

- A. NAT Gateway
- B. Gateway Load Balancer with GWLB endpoints
- C. ALB with WAF
- D. Network ACLs

<details><summary>Answer</summary>

**B.** **GWLB** distributes traffic (GENEVE) across virtual appliances and is inserted into routing via **GWLB endpoints**.

- A — outbound internet only.
- C — WAF is HTTP-layer filtering, not third-party appliances.
- D — stateless rules, not a firewall fleet.
</details>

---

### Q34. A SaaS provider wants to expose one API to hundreds of customer VPCs. Many customers use the same CIDR `10.0.0.0/16`. Traffic must not cross the internet. What do you choose?

- A. VPC Peering with each customer
- B. Transit Gateway shared with all customers
- C. PrivateLink: NLB + VPC endpoint service; customers create interface endpoints
- D. Public ALB with WAF

<details><summary>Answer</summary>

**C.** **PrivateLink** exposes a single service, works with **overlapping CIDRs**, and doesn't open full network access.

- A/B — require non-overlapping CIDRs and expose whole networks.
- D — goes over the internet.
</details>

---

### Q35. A company has 50 VPCs across accounts. Prod VPCs must not talk to dev VPCs, but all must reach a shared-services VPC and on-prem over VPN. What fits?

- A. Full mesh VPC peering
- B. Transit Gateway with separate TGW route tables, shared via AWS RAM
- C. PrivateLink for each VPC pair
- D. One big VPC with NACLs

<details><summary>Answer</summary>

**B.** **TGW route tables** segment traffic (prod/dev isolation, shared services reachable), and **RAM** shares the TGW across accounts.

- A — 1,225 peerings, unmanageable, non-transitive (no VPN sharing).
- C — per-service, not full network routing.
- D — breaks account boundaries; bad blast radius.
</details>

---

### Q36. A Site-to-Site VPN tunnel limits hybrid bandwidth to about 1.25 Gbps. Direct Connect isn't an option yet. How can you get more bandwidth?

- A. Increase the VGW size
- B. Terminate multiple VPN connections on a Transit Gateway and use ECMP
- C. Enable cross-zone load balancing
- D. Add a NAT Gateway

<details><summary>Answer</summary>

**B.** **TGW supports ECMP** across multiple VPN tunnels, aggregating bandwidth. A VGW doesn't support ECMP for this.

- A — VGW has no sizes.
- C/D — unrelated.
</details>

---

### Q37. Static website files are in a private S3 bucket. Users worldwide must get low latency, and nobody should access the bucket directly. What do you configure?

- A. Make the bucket public and enable Transfer Acceleration
- B. CloudFront with Origin Access Control and a bucket policy allowing only CloudFront
- C. Global Accelerator in front of S3
- D. S3 pre-signed URLs for every visitor

<details><summary>Answer</summary>

**B.** **CloudFront** caches at the edge; **OAC** + bucket policy restricts S3 access to CloudFront only.

- A — public bucket violates the requirement; Transfer Acceleration is for uploads.
- C — no caching, S3 isn't a GA endpoint.
- D — impractical for a public website.
</details>

---

### Q38. A video platform wants only paying subscribers to access many premium video files through CloudFront, without changing every URL. What do you use?

- A. CloudFront signed URLs
- B. CloudFront signed cookies
- C. Geo restriction
- D. S3 bucket ACLs

<details><summary>Answer</summary>

**B.** **Signed cookies** grant access to **multiple files** without changing URLs. Signed URLs are for individual files.

- A — one URL per file.
- C — restricts by country, not subscription.
- D — legacy and bypassed by the CDN design.
</details>

---

### Q39. A multiplayer game uses UDP, runs in two regions, and needs static IPs plus failover between regions in seconds. What do you use?

- A. CloudFront
- B. Route 53 failover routing
- C. AWS Global Accelerator with NLB endpoints in both regions
- D. ALB with cross-zone load balancing

<details><summary>Answer</summary>

**C.** **Global Accelerator** gives 2 static anycast IPs, supports **UDP**, and fails over regions quickly without DNS caching delays.

- A — HTTP(S) CDN, not UDP game traffic.
- B — DNS failover depends on TTL/client caching.
- D — single region, layer 7.
</details>

---

### Q40. You need `example.com` (the zone apex) to point to an ALB. A CNAME is rejected. What do you use?

- A. An A record with the ALB's current IP
- B. A Route 53 Alias record to the ALB
- C. An MX record
- D. A TXT record

<details><summary>Answer</summary>

**B.** **Alias records** work at the zone apex, track the ALB's changing IPs, and are free for AWS targets.

- A — ALB IPs change.
- C/D — wrong record types.
</details>

---

### Q41. Users in Germany must be served from `eu-central-1` for compliance, everyone else from `us-east-1`. Which Route 53 routing policy?

- A. Latency
- B. Weighted
- C. Geolocation
- D. Multivalue answer

<details><summary>Answer</summary>

**C.** **Geolocation** routes by the user's location (country/continent) — the right choice for compliance and localization.

- A — routes to lowest latency, which may not respect country boundaries.
- B — percentage split.
- D — returns multiple IPs.
</details>

---

### Q42. Route 53 failover must detect when a database in a private subnet becomes unhealthy. Route 53 health checkers can't reach it. What do you do?

- A. Make the database public
- B. Create a CloudWatch alarm on the DB metric and a Route 53 health check based on that alarm
- C. Use a calculated health check only
- D. Use latency-based routing

<details><summary>Answer</summary>

**B.** Health checkers run on the internet. For **private** resources, use a **CloudWatch alarm–based** health check.

- A — insecure.
- C — calculated checks combine other checks; they still need a source.
- D — no health detection by itself.
</details>

---

### Q43. A site behind CloudFront must normalize query strings and add security headers on every request, at millions of requests per second and the lowest cost. No network calls are needed. What do you use?

- A. Lambda@Edge on origin request
- B. CloudFront Functions on viewer request/response
- C. Lambda behind an ALB
- D. API Gateway

<details><summary>Answer</summary>

**B.** **CloudFront Functions** run at every edge location in under 1 ms, are the cheapest option, and are built for header/URL manipulation.

- A — works, but slower, more expensive, and overkill without network calls.
- C/D — not edge processing.
</details>

---

### Q44. On a cache miss, CloudFront must call an external authorization service and resize images returned by the origin. Which edge option?

- A. CloudFront Functions
- B. Lambda@Edge
- C. CloudFront geo restriction
- D. Origin Access Control

<details><summary>Answer</summary>

**B.** **Lambda@Edge** supports **origin request/response** triggers, network access, and larger memory/time limits.

- A — viewer events only, no network access, < 1 ms.
- C/D — access controls, not compute.
</details>

---

### Q45. A multi-region active/passive application needs failover that operators trigger deliberately, keeps working even if the primary region's control plane is impaired, and prevents turning off both regions by mistake. What do you use?

- A. Route 53 failover routing with endpoint health checks
- B. Route 53 Application Recovery Controller routing controls with safety rules
- C. Global Accelerator traffic dials only
- D. Weighted routing set to 50/50

<details><summary>Answer</summary>

**B.** **ARC routing controls** are highly reliable on/off switches on a multi-region cluster; **safety rules** block unsafe states.

- A — automatic, not operator-controlled, and has no guardrails.
- C — shifts traffic, but no safety rules or readiness checks.
- D — active/active split, not controlled failover.
</details>

---

### Q46. One AZ is degraded (high error rate) but not fully down. You want to quickly move ALB traffic away from that AZ and have it return automatically later. What do you use?

- A. Delete the subnet from the ALB
- B. Route 53 ARC zonal shift
- C. Change the NACL to deny traffic
- D. Disable cross-zone load balancing

<details><summary>Answer</summary>

**B.** **Zonal shift** moves traffic away from one AZ for supported resources (ALB, NLB, ASG, EKS) and expires automatically. **Zonal autoshift** lets AWS do it for you.

- A — manual, disruptive, easy to forget to revert.
- C — blunt, breaks other traffic.
- D — doesn't steer traffic away from the AZ.
</details>

---

### Q47. A company has a Route 53 private hosted zone associated with its VPC. Servers in the on-premises data center, connected over Direct Connect, must resolve records in that private zone using their existing DNS servers. What should a solutions architect configure?

- A. A Route 53 Resolver outbound endpoint with a forwarding rule to the on-premises DNS servers
- B. A public hosted zone with the same domain name and identical records
- C. A Route 53 Resolver inbound endpoint, with on-premises DNS servers forwarding the domain to its IP addresses
- D. An EC2 instance running a DNS proxy in a public subnet, behind an Elastic IP

<details><summary>Answer</summary>

**C.** A **Route 53 Resolver inbound endpoint** places ENIs in the VPC that accept DNS queries from on-premises. Conditional forwarders on the on-premises DNS servers send queries for the private domain to those IPs.

- A — outbound endpoints are for the opposite direction (VPC resolving on-premises names).
- B — exposes internal records publicly and duplicates management.
- D — self-managed, not highly available, and exposed to the internet unnecessarily.
</details>

---

### Q48. Before a go-live, a network team must confirm that an EC2 instance in one subnet can reach an RDS instance on port 5432 through the configured route tables, security groups, and network ACLs. They want an answer that identifies the blocking component, without sending any test traffic. What should they use?

- A. VPC Reachability Analyzer
- B. VPC Flow Logs with an Athena query
- C. VPC Traffic Mirroring to a packet capture appliance
- D. Amazon CloudWatch Synthetics canaries

<details><summary>Answer</summary>

**A.** **Reachability Analyzer** performs static configuration analysis between a source and destination, reports whether the path is reachable, and names the blocking component (for example an SG rule or NACL entry). No packets are sent.

- B — Flow Logs only record traffic that actually flows; they need real traffic.
- C — mirrors real packets; requires traffic and an analysis appliance.
- D — sends synthetic requests and doesn't explain which component blocks the path.
</details>

---

### Q49. A company uses a single AWS Direct Connect connection for its hybrid workloads. Leadership wants connectivity to continue if the Direct Connect link fails, but at the lowest additional cost, and accepts reduced performance during failover. What should a solutions architect recommend?

- A. Order a second Direct Connect connection at the same Direct Connect location
- B. Add VPC peering between the VPC and the on-premises network
- C. Replace Direct Connect with Global Accelerator endpoints
- D. Configure an AWS Site-to-Site VPN as a backup path over the internet

<details><summary>Answer</summary>

**D.** A **Site-to-Site VPN** used as a backup to Direct Connect is the low-cost resiliency option. With BGP, the Direct Connect path is preferred and traffic fails over to the VPN when the link goes down.

- A — more resilient for performance, but much more expensive (and same location is a single point of failure).
- B — VPC peering only connects VPCs, not on-premises networks.
- C — Global Accelerator fronts application endpoints and is not a private hybrid network link.
</details>

---

### Q50. Dozens of security groups across several VPCs in one account must allow SSH only from the company's office CIDR ranges. The list of office ranges changes several times a year, and updating every security group is error-prone. What is the most operationally efficient solution?

- A. Add a network ACL to every subnet with the office ranges and remove the SSH rules from security groups
- B. Create a customer-managed prefix list with the office CIDRs and reference it in the security group rules
- C. Use a Lambda function that rewrites every security group whenever an engineer edits a spreadsheet
- D. Allow SSH from `0.0.0.0/0` and rely on key-pair authentication

<details><summary>Answer</summary>

**B.** A **customer-managed prefix list** groups CIDR blocks into one object that security groups and route tables can reference. Updating the list updates every rule that uses it. The list can also be shared with other accounts through AWS RAM.

- A — NACLs are stateless, still need per-subnet updates, and don't replace SG rules.
- C — custom automation that's fragile compared to a native feature.
- D — violates least privilege and exposes SSH to the internet.
</details>

---

### Q51. Instances in private subnets reach the internet through NAT gateways. Security now requires that outbound HTTPS be allowed only to an approved list of domain names, with stateful inspection and a managed, highly available service. What should a solutions architect implement?

- A. Deploy AWS Network Firewall with a stateful domain-list rule group and route the outbound traffic through the firewall endpoints
- B. Add outbound rules to the instances' security groups that reference the approved domain names
- C. Add network ACL deny rules for all IP addresses that don't belong to the approved domains
- D. Enable VPC Flow Logs and terminate instances that connect to unapproved domains

<details><summary>Answer</summary>

**A.** **AWS Network Firewall** is a managed, stateful firewall. Its domain-list rule groups can filter HTTPS by SNI/hostname. Routing tables send the egress traffic through the firewall endpoints in dedicated firewall subnets.

- B — security groups accept only CIDRs, prefix lists, or SG references, not domain names.
- C — NACLs are stateless, IP-based, and impractical for changing domain IPs.
- D — detective only, after the connection has already happened.
</details>

---

### Q52. A company runs HTTP microservices owned by different teams in many VPCs and accounts, and several VPCs have overlapping CIDRs. Teams want service-to-service connectivity with IAM-based authorization and request-level routing, without managing peering, Transit Gateway routes, or load balancers between them. What should they use?

- A. VPC peering in a full mesh between all VPCs
- B. Transit Gateway with a separate route table per team
- C. Amazon VPC Lattice with a service network shared across accounts
- D. Internet-facing ALBs protected by AWS WAF

<details><summary>Answer</summary>

**C.** **Amazon VPC Lattice** connects services across VPCs and accounts through a service network. It works with overlapping CIDRs, supports IAM auth policies, and does path/header-based routing without peering or TGW routing.

- A — peering doesn't support overlapping CIDRs and a full mesh is hard to manage.
- B — overlapping CIDRs still break routing, and it provides no IAM request authorization.
- D — sends internal traffic over the internet and adds load balancers to manage.
</details>

---

### Q53. Applications on EC2 instances in private subnets with no NAT gateway must call Amazon SQS. The SDK uses the default regional SQS endpoint name, and the security team has already allowed HTTPS from the VPC CIDR. Which **two** steps are required so the calls succeed privately? (Choose two.)

- A. Create a gateway VPC endpoint for SQS and add it to the private route tables
- B. Create an interface VPC endpoint for SQS in the private subnets with a security group that allows HTTPS
- C. Add a route to the internet gateway in the private subnets' route table
- D. Create a VPC peering connection to the SQS service VPC
- E. Enable private DNS on the endpoint, with DNS resolution and DNS hostnames enabled on the VPC

<details><summary>Answer</summary>

**B and E.** SQS is reached privately through an **interface endpoint (PrivateLink)**. **Private DNS** makes the default SQS hostname resolve to the endpoint's private IPs, so the SDK needs no code changes. This requires the VPC DNS attributes to be enabled.

- A — gateway endpoints exist only for S3 and DynamoDB.
- C — would make the subnets public and send traffic over the internet.
- D — you can't peer with an AWS service's VPC.
</details>

---

### Q54. A central networking team wants to own and manage a single VPC (subnets, route tables, gateways), while several application accounts in the same AWS Organization launch their EC2 instances and RDS databases directly into its subnets. Application teams must not be able to change the network configuration. What should they use?

- A. VPC peering from each application account's VPC to the central VPC
- B. A Transit Gateway attachment from each application account
- C. Cross-account IAM roles that let application teams manage the central VPC
- D. VPC sharing using AWS Resource Access Manager (RAM)

<details><summary>Answer</summary>

**D.** **VPC sharing** through **AWS RAM** lets the owner account share subnets with other accounts in the organization. Participants launch resources into the shared subnets but can't modify the VPC, subnets, or route tables they don't own.

- A — each account would still need its own VPC; resources don't live in the central VPC.
- B — connects separate VPCs, it doesn't let accounts deploy into one VPC.
- C — gives application teams the ability to change the network, which is what must be avoided.
</details>

---

### Q55. A security team runs an intrusion detection system on EC2 and must analyze the full packet contents (payloads) of traffic to and from a set of production instances, without installing agents on them. What should a solutions architect configure?

- A. VPC Flow Logs delivered to Amazon S3
- B. VPC Traffic Mirroring with the IDS instances, behind an NLB, as the mirror target
- C. AWS CloudTrail data events for EC2
- D. Route 53 Resolver query logging

<details><summary>Answer</summary>

**B.** **VPC Traffic Mirroring** copies packets from source ENIs, payloads included, to a target such as an ENI or a **Network Load Balancer** in front of IDS appliances. No agents are needed on the sources.

- A — Flow Logs capture only metadata (IPs, ports, action), not payloads.
- C — CloudTrail records API calls, not network packets.
- D — logs DNS queries only.
</details>

---

### Q56. A company has one AWS Direct Connect connection at a single location. It must reach VPCs in `us-east-1`, `eu-west-1`, and `ap-southeast-2` over that connection using one private virtual interface, without ordering more connections. What should a solutions architect use?

- A. A Direct Connect gateway associated with the virtual private gateways (or a Transit Gateway) of the VPCs
- B. Inter-region VPC peering from the VPC where the Direct Connect connection terminates
- C. A public virtual interface to reach the VPCs' private IP addresses
- D. Site-to-Site VPN connections from each VPC to the Direct Connect location

<details><summary>Answer</summary>

**A.** A **Direct Connect gateway** is a global resource. One private VIF to it can reach VPCs in multiple regions (and accounts) through their virtual private gateways, or through a Transit Gateway via a transit VIF.

- B — peering is non-transitive, so on-premises traffic can't pass through one VPC to another.
- C — a public VIF reaches public AWS endpoints, not private VPC addresses.
- D — adds VPN tunnels over the internet and doesn't use the Direct Connect link.
</details>
