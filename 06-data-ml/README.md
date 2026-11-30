# 06 — Data & ML

> The exam rarely goes deep on analytics or ML internals. It asks you to pick the
> right managed service from a short scenario: real-time streaming vs buffered
> delivery, serverless ETL vs clusters, SQL on S3, BI dashboards, and which
> pre-trained AI API matches the input (image, audio, text, document).

---

## 1. Kinesis Data Streams (KDS)

Real-time, durable, ordered stream. **You** write producers and consumers.

- Capacity unit = **shard**:
  - Write: **1 MB/s or 1,000 records/s** per shard.
  - Read: **2 MB/s per shard, shared** by all standard consumers (5 `GetRecords` calls/s per shard).
  - **Enhanced fan-out**: each registered consumer gets its **own 2 MB/s per shard**, pushed over HTTP/2 (`SubscribeToShard`). Use for many consumers or lower latency.
- **Partition key** → shard. **Ordering is guaranteed per shard** (same key = same shard = in order).
- **Retention: 24 hours default, up to 365 days.** Data is immutable; consumers can **replay** from any point in the window.
- Capacity modes:
  - **On-demand** — scales automatically, pay per GB; for unknown/spiky traffic.
  - **Provisioned** — you choose shard count and reshard (split/merge); cheaper for steady traffic.
- Security: KMS encryption at rest, TLS in transit, IAM, VPC interface endpoint.

### Producing and consuming

| Side | Options |
|---|---|
| Producers | AWS SDK (`PutRecord`/`PutRecords`), **KPL** (Kinesis Producer Library: batching, aggregation, retries), Kinesis Agent (log files), CloudWatch Logs subscriptions, IoT rules |
| Consumers | **Lambda** (event source mapping), **KCL** apps on EC2/ECS (checkpoints and shard leases in a **DynamoDB** table), Firehose, Managed Service for Apache Flink |

- Lambda reads in batches per shard; tune batch size and **parallelization factor** (up to 10 batches per shard); on failure use bisect batch, retries, and an on-failure destination.
- `ProvisionedThroughputExceededException` → hot shard or too few shards: use a better-distributed partition key, add shards, or switch to on-demand; producers retry with backoff.

> Exam trigger: "real-time", "multiple consumers read the same data", "replay", "ordering per device/user" → **Kinesis Data Streams**.

---

## 2. Amazon Data Firehose

Formerly **Kinesis Data Firehose** (renamed 2024). Fully managed **delivery** service — no shards, no consumer code.

- **Near real-time**: buffers by size or time before writing, so not sub-second.
- Sources: Direct PUT (SDK, agent), **Kinesis Data Streams**, **MSK**, CloudWatch Logs, EventBridge, IoT, WAF logs.
- Destinations: **S3**, **Redshift** (staged in S3, then `COPY`), **OpenSearch** (and Serverless), **Splunk**, **HTTP endpoints** and partners (Datadog, New Relic, MongoDB, ...), **Snowflake**, **Apache Iceberg tables**.
- Optional **Lambda transformation**; **record format conversion** JSON → **Parquet/ORC** (schema from Glue Data Catalog); compression; dynamic partitioning on S3.
- Failed records go to an S3 backup bucket. Serverless auto scaling, pay per GB ingested.
- **No data storage and no replay** — it is a pipe, not a stream you can re-read.

> Gotcha: "Load streaming data into S3/Redshift/OpenSearch with the least operational overhead" → **Firehose**. "Sub-second" or "replay" → KDS.

---

## 3. Managed Service for Apache Flink and Kinesis Video Streams

**Managed Service for Apache Flink** — formerly **Kinesis Data Analytics** (renamed 2023).

- Run Apache Flink apps (Java, Scala, Python, SQL) for **real-time stream processing**: windowed aggregations, joins, anomaly detection.
- Reads from KDS / MSK; writes to KDS, Firehose, S3, etc. Serverless scaling, checkpoints/snapshots for state.
- The legacy "Kinesis Data Analytics for SQL applications" is being retired; Flink is the path forward.

**Kinesis Video Streams** — ingest, store, and play back **video/audio** from cameras and devices.

- Consumers: **Rekognition Video**, SageMaker, custom apps; HLS playback; WebRTC for two-way real-time media.

---

## 4. Amazon MSK — Managed Streaming for Apache Kafka

- Managed **Apache Kafka** (brokers across AZs, AWS-managed control plane). Topics/partitions instead of shards.
- **MSK Provisioned** — you choose broker type/count and storage (EBS, tiered storage for long retention).
- **MSK Serverless** — no broker sizing; capacity managed automatically.
- **MSK Connect** — managed **Kafka Connect** connectors (sources/sinks such as S3, databases).
- Retention and message size are **configurable** (Kafka settings), unlike fixed Kinesis limits.

> Exam trigger: "existing Kafka applications", "migrate on-prem Kafka", "Kafka APIs/open-source tooling" → **MSK**. AWS-native, simplest stream → **Kinesis**.

---

## 5. Streaming and messaging: which one?

| | Kinesis Data Streams | Amazon Data Firehose | Amazon MSK | SQS |
|---|---|---|---|---|
| Model | Stream (shards) | Managed delivery pipe | Kafka stream (partitions) | Queue |
| Latency | Real-time (~ms) | Near real-time (buffered) | Real-time | Low, polling |
| Ordering | Per shard (partition key) | n/a | Per partition | FIFO queues only |
| Replay / retention | **Yes**, 24 h – 365 days | **No** | **Yes**, configurable | No (deleted after processing), up to 14 days |
| Consumers | Many, independent | Destinations only | Many consumer groups | Each message processed by one consumer |
| Ops effort | Low (on-demand) / shards | **Lowest** | Medium (Serverless: low) | Lowest |
| Typical use | Clickstreams, IoT, logs, multiple apps | Stream → S3/Redshift/OpenSearch/Splunk | Kafka workloads | Decoupling, work queues |

See the full messaging comparison (SQS, SNS, EventBridge) in [`../05-application-integration/README.md`](../05-application-integration/README.md).

---

## 6. AWS Glue and Glue DataBrew

**Glue** — serverless **ETL** and data integration (Spark, Python shell, Ray). Pay per DPU-hour, per second.

- **Data Catalog** — central, Hive-compatible **metadata store** (databases, tables, partitions). Used by **Athena, Redshift Spectrum, EMR, Lake Formation**.
- **Crawlers** — scan S3/JDBC sources, **infer schema**, create/update tables and partitions. Can run on a schedule.
- **Job bookmarks** — remember what was already processed, so reruns handle **only new data**.
- **Glue Studio** — visual job authoring and monitoring. **Streaming ETL** — continuous jobs reading Kinesis/MSK.
- **Glue Data Quality** — define rules, measure and alert on data quality in pipelines and the catalog.
- Triggers and workflows orchestrate crawlers and jobs.

**Glue DataBrew** — **visual, no-code** data preparation for analysts: profiling, 250+ built-in transformations, reusable recipes.

> Exam trigger: "serverless ETL", "convert CSV to Parquet", "discover schema of S3 data" → **Glue (job / crawler)**. "Clean data without writing code" → **DataBrew**.

---

## 7. Amazon EMR

Managed **big-data clusters**: Hadoop, **Spark**, Hive, Presto/Trino, HBase, Flink, Hudi, Iceberg. You keep control of the frameworks and tuning.

| Node | Role | Spot? |
|---|---|---|
| **Primary** (formerly master) | Coordinates cluster, tracks tasks | No (losing it kills the cluster) |
| **Core** | Runs tasks **and stores HDFS data** | Risky (data loss) — use On-Demand/RI |
| **Task** | Compute only, **no HDFS** | **Yes — ideal for Spot** |

- **EMRFS** — use **S3** as persistent storage, so clusters can be **transient** (spin up, process, terminate).
- **EMR Serverless** — run Spark/Hive jobs without managing clusters.
- **EMR on EKS** — run Spark jobs on an existing EKS cluster.

> Gotcha: Glue = serverless ETL with minimal ops. EMR = full control of Hadoop/Spark ecosystem, custom configs, long-running big-data clusters.

---

## 8. AWS Lake Formation

- Builds and secures a **data lake on S3**; uses the **Glue Data Catalog** underneath (blueprints for ingestion).
- **Fine-grained permissions**: database, table, **column**, **row**, and **cell-level** (data filters) — instead of complex S3 bucket policies.
- **LF-Tags** — tag-based access control that scales to many tables.
- **Cross-account sharing** of catalog resources (via AWS RAM), central governance account pattern.
- Enforced by integrated engines: **Athena, Redshift Spectrum, EMR, Glue, QuickSight**.

> Exam trigger: "data lake", "column-level/row-level access for different teams", "share tables across accounts centrally" → **Lake Formation**.

---

## 9. Amazon Athena

- **Serverless SQL** (Trino/Presto-based) directly on **S3** data. Schema from the Glue Data Catalog.
- **Pay per TB scanned** (10 MB minimum per query). Results written to S3.
- Reduce cost and speed up queries: **columnar formats (Parquet/ORC)**, **compression**, **partitioning** (e.g., `year/month/day`), larger files. CTAS can convert data to Parquet.
- **Federated Query** — Lambda-based connectors to query DynamoDB, RDS, Redshift, CloudWatch Logs, on-prem DBs, etc.
- **Workgroups** — separate users/teams, query history, and **per-query or per-workgroup data scan limits** for cost control.
- Typical use: ad-hoc queries on **CloudTrail, ALB, VPC Flow Logs, S3 access logs**; BI via QuickSight.

> Gotcha: Athena = ad-hoc, serverless queries on S3. Complex, repeated BI over huge joined datasets → **Redshift** (see [`../04-databases/README.md`](../04-databases/README.md#4-redshift)). Log search and dashboards → **OpenSearch** ([`../04-databases/README.md`](../04-databases/README.md#7-opensearch-service)).

---

## 10. Amazon QuickSight

- **Serverless BI**: dashboards and visualizations, pay per user/session; Standard and Enterprise editions.
- **SPICE** — in-memory engine; import data for fast, scalable dashboards.
- Sources: Athena, Redshift, RDS/Aurora, S3, OpenSearch, SaaS apps, on-prem DBs.
- **Row-level security** (and column-level in Enterprise) — users see only their rows.
- **Embedding** dashboards into your own apps (including for anonymous users).
- **ML Insights** — anomaly detection, forecasting, auto-narratives. **Natural-language Q&A** (Amazon Q in QuickSight, formerly QuickSight Q).

---

## 11. Amazon SageMaker AI

End-to-end ML platform: **build, train, deploy**. In Dec 2024 the original service was renamed **SageMaker AI**; "Amazon SageMaker" is now the umbrella for data + AI with **SageMaker Unified Studio**.

| Feature | Purpose |
|---|---|
| **Studio** | Web IDE for the full ML workflow |
| **Ground Truth** | **Data labeling** with human workers (+ automated labeling) |
| **Canvas** / **Autopilot** | **No-code** ML / AutoML (Autopilot is now part of Canvas) |
| **JumpStart** | Pre-trained and foundation models, solution templates |
| **Feature Store** | Store and share features (online + offline) |
| **Model Monitor** | Detect **data/model drift** in production |
| **Clarify** | **Bias detection** and explainability |

Inference options:

| Option | Choose when |
|---|---|
| **Real-time endpoint** | Low latency, steady traffic |
| **Serverless inference** | Intermittent/spiky traffic, tolerates cold starts, no instances |
| **Asynchronous inference** | Large payloads, long processing, queue requests; can scale to zero |
| **Batch transform** | Offline predictions over a whole dataset in S3, no persistent endpoint |

> Gotcha: Use SageMaker when you need a **custom model**. If a pre-trained AI service does the job, prefer it (less effort).

---

## 12. AI services (pre-trained, API-based)

- **Rekognition** — images and video: labels/objects, **faces** (detect, compare, search collections), celebrity recognition, **content moderation**, **PPE detection**, text in images, **Custom Labels** (train on your own images). Streaming video via Kinesis Video Streams.
- **Polly** — **text-to-speech**. **SSML** controls pauses/emphasis/pronunciation; **lexicons** customize how words are spoken; neural (and other) voice engines.
- **Lex** — **chatbots** (voice and text; same tech as Alexa). **Intents**, utterances, **slots**; **Lambda** for validation/fulfillment; integrates with **Amazon Connect** contact centers.
- **Comprehend** — **NLP**: sentiment, entities, key phrases, language, **PII** detection/redaction, **topic modeling**, **custom classification** and entities. **Comprehend Medical** extracts medical info/PHI.
- **Transcribe** — **speech-to-text** (batch and streaming): **speaker diarization**, **custom vocabulary**, **PII redaction**, **Call Analytics**, **Transcribe Medical**.
- **Translate** — neural machine translation, **custom terminology**, real-time and **batch** (documents in S3).
- **Textract** — extract **text, forms (key-value), tables** from scanned documents/PDFs; **AnalyzeExpense** (invoices, receipts), **AnalyzeID** (identity documents).
- **Forecast** — time-series forecasting. **Closed to new customers since July 2024**; AWS points to **SageMaker Canvas**. Exams may still list it for "forecast demand".
- **Fraud Detector** — managed fraud detection (online payments, fake accounts) from your historical data.
- **Augmented AI (A2I)** — **human review** of low-confidence ML predictions. Built-in for Textract and Rekognition, custom for others. Workforce: **Mechanical Turk**, **private**, or **vendor**.

> Gotcha: **Textract** = documents (forms, tables, structure). **Rekognition text detection** = short text in photos/video (signs, plates).

### Which one?

| Input → goal | Service |
|---|---|
| Image/video → objects, faces, unsafe content | Rekognition |
| Text → speech | Polly |
| Speech/audio → text | Transcribe |
| Text → another language | Translate |
| Text → sentiment, entities, PII, topics | Comprehend (Medical for clinical text) |
| Scanned document → text, forms, tables | Textract |
| User conversation → chatbot / IVR | Lex (+ Connect) |
| Historical time series → future values | Forecast (legacy) / SageMaker Canvas |
| Transactions/sign-ups → fraud score | Fraud Detector |
| Low-confidence prediction → human check | Augmented AI (A2I) |
| Custom model, your data | SageMaker AI |

---

## 13. Quick picker

| Need | Choose |
|---|---|
| Real-time stream, multiple consumers, replay | Kinesis Data Streams |
| Load streaming data to S3/Redshift/OpenSearch/Splunk, no code | Amazon Data Firehose |
| Real-time analytics/aggregations on a stream | Managed Service for Apache Flink |
| Video from cameras for ML/playback | Kinesis Video Streams |
| Managed Kafka / migrate Kafka | Amazon MSK (Serverless for no sizing) |
| Serverless ETL, schema discovery, catalog | Glue (jobs, crawlers, Data Catalog) |
| No-code data cleaning | Glue DataBrew |
| Hadoop/Spark with full control | EMR (Spot task nodes, EMRFS) |
| Data lake with column/row-level permissions | Lake Formation |
| Ad-hoc SQL on S3, pay per query | Athena (Parquet + partitions) |
| Dashboards for business users | QuickSight |
| Build/train/deploy custom models | SageMaker AI |
| Human review of ML output | Augmented AI (A2I) |

## 14. Quick recap

- KDS shard: 1 MB/s or 1,000 rec/s in, 2 MB/s out (shared); enhanced fan-out = 2 MB/s per consumer. Retention 24 h – 365 days, replay.
- Firehose = buffered, near real-time, serverless delivery; Lambda transform, Parquet/ORC; no replay.
- Flink (ex-Kinesis Data Analytics) = stream processing. MSK = Kafka. SQS = queue, no replay.
- Glue = serverless ETL + Data Catalog + crawlers + bookmarks. EMR = clusters; task nodes on Spot.
- Lake Formation = fine-grained data lake security on top of Glue Catalog.
- Athena cost: Parquet/ORC + compression + partitions. QuickSight = BI with SPICE and RLS.
- SageMaker AI = custom ML; pick pre-trained AI services when they fit.

## 15. Questions

See [`questions.md`](questions.md)
