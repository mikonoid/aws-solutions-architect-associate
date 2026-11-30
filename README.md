# AWS Solutions Architect Associate (SAA-C03) — Prep & Cheatsheets

My notes, topic deep-dives, and practice questions for the
**AWS Certified Solutions Architect – Associate (SAA-C03)** exam.

> Format: for each topic — short theory → key exam facts →
> common scenarios/gotchas → practice questions with explanations.

## Exam simulator

**Live:** https://mikonoid.github.io/aws-solutions-architect-associate/

A static, no-backend exam simulator built from the Markdown question banks in this repo
([`simulator/`](simulator/)):

- **Practice by topic** — pick one topic (e.g. Storage) and a number of questions.
- **Full mock exams** — 5 timed, 65-question exams in the official domain mix, plus a random full exam.
- **Custom exam** — combine topics, filter by exam domain, or retry only questions you missed.
- **My question sets** — import your own questions from a `.json` or `.md` file. They stay in your
  browser (localStorage) and are never uploaded.
- Practice mode (check each answer) or exam mode (timer, score at the end), flags, resume, per-topic progress.

Run locally:

```bash
python3 simulator/build_questions.py   # regenerates simulator/questions.js from */questions.md and mock-exams/
cd simulator && python3 -m http.server 8000   # open http://localhost:8000
```

`build_questions.py --check` validates every question without writing the file. The GitHub Pages
workflow ([`.github/workflows/pages.yml`](.github/workflows/pages.yml)) rebuilds and deploys on every push to `main`.

## How to use the notes

1. Each topic is a numbered folder (`01-...`, `02-...`).
2. Each folder contains:
   - `README.md` — topic notes (theory + exam facts).
   - `questions.md` — practice questions with answers and explanations.
3. Create a new topic from the [`templates/topic-template.md`](templates/topic-template.md) template.

## Topics

| #  | Topic | Notes | Questions | Count |
|----|-------|-------|-----------|------:|
| 01 | VPC & Networking (VPC, NAT, endpoints, TGW, DX/VPN, Route 53, CloudFront) | [notes](01-vpc-networking/README.md) | [questions](01-vpc-networking/questions.md) | 56 |
| 02 | Compute (EC2, Lambda, ECS/EKS/Fargate, Beanstalk) | [notes](02-compute/README.md) | [questions](02-compute/questions.md) | 40 |
| 03 | Storage (S3, EBS, EFS, FSx, Storage Gateway, Backup) | [notes](03-storage/README.md) | [questions](03-storage/questions.md) | 26 |
| 04 | Databases (RDS, Aurora, DynamoDB, ElastiCache, Redshift) | [notes](04-databases/README.md) | [questions](04-databases/questions.md) | 28 |
| 05 | Application Integration (Auto Scaling, ELB, API Gateway, SNS/SQS, EventBridge, Step Functions) | [notes](05-application-integration/README.md) | [questions](05-application-integration/questions.md) | 34 |
| 06 | Data & ML (Kinesis, MSK, Glue, EMR, Athena, Lake Formation, SageMaker, AI services) | [notes](06-data-ml/README.md) | [questions](06-data-ml/questions.md) | 34 |
| 07 | Migration & Transfer (MGN, DMS, DataSync, Transfer Family, Snow Family, DRS) | [notes](07-migration-transfer/README.md) | [questions](07-migration-transfer/questions.md) | 40 |
| 08 | Management & Governance (CloudFormation, CloudWatch, Organizations, Control Tower, Systems Manager) | [notes](08-management-governance/README.md) | [questions](08-management-governance/questions.md) | 36 |
| 09 | Security Services (IAM, Identity Center, Cognito, KMS, GuardDuty, WAF, Shield) | [notes](09-security/README.md) | [questions](09-security/questions.md) | 40 |
| 10 | Designing for Security | [notes](10-design-security/README.md) | [questions](10-design-security/questions.md) | 40 |
| 11 | Designing for Reliability | [notes](11-design-reliability/README.md) | [questions](11-design-reliability/questions.md) | 38 |
| 12 | Designing for Performance | [notes](12-design-performance/README.md) | [questions](12-design-performance/questions.md) | 36 |
| 13 | Designing for Cost Optimization | [notes](13-design-cost/README.md) | [questions](13-design-cost/questions.md) | 36 |

**Total:** 484 topic questions + 325 mock exam questions = 809 questions in the simulator.

**Mock exams:** [5 full-length original exams](mock-exams/README.md) (65 questions each).

All notes and questions are original study material written for this repo; they are not copied
from AWS exams, exam dumps, or paid courses.

## About the exam (quick reference)

- **Code:** SAA-C03
- **Questions:** 65 (~15 unscored pretest questions)
- **Time:** 130 minutes
- **Passing score:** 720 / 1000
- **Format:** multiple choice (1 answer) / multiple response (2+ answers)
- **Exam domains:**
  | Domain | Weight |
  |--------|--------|
  | Design Secure Architectures | 30% |
  | Design Resilient Architectures | 26% |
  | Design High-Performing Architectures | 24% |
  | Design Cost-Optimized Architectures | 20% |

## Resources

- [AWS Exam Guide (SAA-C03)](https://d1.awsstatic.com/training-and-certification/docs-sa-assoc/AWS-Certified-Solutions-Architect-Associate_Exam-Guide.pdf)
- [AWS Sample Questions](https://d1.awsstatic.com/training-and-certification/docs-sa-assoc/AWS-Certified-Solutions-Architect-Associate_Sample-Questions.pdf)
- [AWS Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html)
- [AWS service FAQs](https://aws.amazon.com/faqs/)
