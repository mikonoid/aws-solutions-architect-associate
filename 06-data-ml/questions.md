# 06 — Data & ML: practice questions

> Format: question → options → correct answer with why the others are wrong.
> Try to answer first, then expand the answer.

---

### Q1. Clickstream events must be processed in real time by three independent applications (fraud, recommendations, analytics). A bug in one app may require reprocessing the last 3 days of events. What do you use?

- A. An SQS standard queue with three consumers
- B. Kinesis Data Streams with retention increased to 3+ days
- C. Amazon Data Firehose delivering to S3
- D. SNS topic with email subscriptions

<details><summary>Answer</summary>

**B.** **KDS** lets many consumers read the same records independently and **replay** them within the retention window (24 h default, up to 365 days).

- A — each message goes to one consumer and is deleted after processing; no replay.
- C — near real-time delivery only, no replay or multiple independent readers.
- D — push fan-out without storage or replay.
</details>

---

### Q2. A company wants to ingest JSON clickstream data and store it in S3 as Parquet for Athena, with the least operational overhead and no custom consumer code. What do you choose?

- A. Kinesis Data Streams with a KCL application on EC2 that writes Parquet
- B. Amazon MSK with MSK Connect
- C. An EMR cluster running Spark Streaming
- D. Amazon Data Firehose with record format conversion to Parquet

<details><summary>Answer</summary>

**D.** **Firehose** is fully managed delivery to S3 and can convert JSON to **Parquet/ORC** using a Glue Data Catalog schema.

- A — works but requires writing and running consumer code.
- B — Kafka cluster plus connectors is more to manage.
- C — cluster management, far more overhead.
</details>

---

### Q3. A Kinesis data stream in provisioned mode returns `ProvisionedThroughputExceededException`. Monitoring shows one shard is very busy while others are idle. The partition key is the country code. What fixes the root cause?

- A. Use a high-cardinality partition key (for example, device ID) so records spread across shards
- B. Increase the stream retention period
- C. Enable server-side encryption
- D. Add enhanced fan-out consumers

<details><summary>Answer</summary>

**A.** A low-cardinality key creates a **hot shard**. A better-distributed key spreads writes; adding shards alone won't help if one key dominates.

- B — retention doesn't affect write throughput.
- C — security only.
- D — enhanced fan-out increases **read** throughput, not write.
</details>

---

### Q4. Six consumer applications read from the same Kinesis data stream and are lagging because they compete for read throughput. Each needs the full shard throughput with low latency. What do you do?

- A. Increase the Lambda batch size
- B. Replace the stream with Amazon Data Firehose
- C. Register the consumers with enhanced fan-out
- D. Switch to an SQS FIFO queue

<details><summary>Answer</summary>

**C.** Standard consumers **share 2 MB/s per shard**. **Enhanced fan-out** gives each consumer its own **2 MB/s per shard** via push.

- A — doesn't add read capacity.
- B — Firehose delivers to destinations, it doesn't serve six custom consumers.
- D — a queue delivers each message to one consumer only.
</details>

---

### Q5. A team queries CSV logs in S3 with Athena. Most queries filter by date, and the bill is growing. Which two actions reduce cost the most? (Choose two.)

- A. Move the data to S3 Glacier Flexible Retrieval
- B. Convert the data to compressed Parquet
- C. Increase the number of Athena workgroups
- D. Partition the data by date (for example, `year/month/day`)
- E. Query the data from QuickSight instead of the Athena console

<details><summary>Answer</summary>

**B, D.** Athena charges **per TB scanned**. **Columnar + compressed** formats read only needed columns, and **partitioning** skips irrelevant dates.

- A — Athena can't query Glacier Flexible Retrieval objects directly.
- C — workgroups can cap or track spend, but more of them don't reduce scanned data.
- E — QuickSight still runs Athena queries that scan the same data.
</details>

---

### Q6. A company runs Apache Kafka on premises with many producers and consumers that use Kafka APIs. It wants to move to AWS with minimal code changes and without managing Kafka infrastructure. What do you choose?

- A. Amazon MSK (Provisioned or Serverless)
- B. Kinesis Data Streams
- C. Amazon SQS
- D. Amazon MQ

<details><summary>Answer</summary>

**A.** **MSK** is managed Apache Kafka — existing Kafka clients work as-is.

- B — different API; producers and consumers must be rewritten.
- C — queue, not a Kafka-compatible stream.
- D — managed ActiveMQ/RabbitMQ, not Kafka.
</details>

---

### Q7. A nightly Spark job on Amazon EMR is too expensive. Input and output live in S3. The job can tolerate losing some compute capacity, but the cluster must not fail. How do you cut cost?

- A. Run the primary node on Spot Instances
- B. Run all core nodes on Spot Instances
- C. Keep primary and core nodes On-Demand and add task nodes on Spot Instances
- D. Replace EMR with Amazon Redshift

<details><summary>Answer</summary>

**C.** **Task nodes** run compute only and hold **no HDFS data**, so Spot interruptions only slow the job.

- A — losing the primary node terminates the cluster.
- B — core nodes store HDFS data; interruptions risk data loss and failures.
- D — a warehouse, not a Spark processing engine.
</details>

---

### Q8. A data lake in S3 is used by several teams. HR may see all columns of the `employees` table, while analysts must not see the `salary` column, and regional managers may see only rows for their region. Which service provides this most simply?

- A. S3 bucket policies with prefix conditions
- B. IAM policies on the Glue Data Catalog
- C. Amazon Macie
- D. AWS Lake Formation with column-level and row-level permissions

<details><summary>Answer</summary>

**D.** **Lake Formation** grants fine-grained **column, row, and cell-level** permissions on catalog tables, enforced by Athena, Redshift Spectrum, EMR, and Glue.

- A — works at object level, not columns or rows.
- B — controls access to catalog metadata, not data filtering.
- C — discovers sensitive data, doesn't enforce access.
</details>

---

### Q9. A daily AWS Glue ETL job reads new files that land in an S3 prefix, but each run reprocesses all historical files. What fixes this with the least effort?

- A. Add a Glue crawler before the job
- B. Enable Glue job bookmarks
- C. Move the files to a new prefix after each run with a Lambda function
- D. Run the job on EMR instead

<details><summary>Answer</summary>

**B.** **Job bookmarks** track already-processed data so each run handles only new files.

- A — crawlers update schema/partitions, they don't track processing state.
- C — works but adds custom code.
- D — doesn't solve the incremental problem by itself.
</details>

---

### Q10. A company has terabytes of semi-structured data in S3 with an unknown schema. Analysts want to run SQL queries on it without loading it into a database or managing servers. What do you do?

- A. Run an AWS Glue crawler to populate the Data Catalog, then query with Amazon Athena
- B. Load the data into RDS for PostgreSQL
- C. Launch an EMR cluster with Hive and keep it running
- D. Use S3 Select on each object

<details><summary>Answer</summary>

**A.** The **crawler** infers schema into the **Glue Data Catalog**; **Athena** runs serverless SQL directly on S3.

- B — requires loading data and managing a database.
- C — cluster to manage and pay for continuously.
- D — works on single objects only; no joins or catalog.
</details>

---

### Q11. Business analysts need to clean and normalize CSV datasets (remove duplicates, fix formats, fill missing values) before analysis. They don't write code. What do you recommend?

- A. AWS Glue ETL jobs written in PySpark
- B. Amazon EMR notebooks
- C. AWS Glue DataBrew
- D. Amazon Athena CTAS queries

<details><summary>Answer</summary>

**C.** **DataBrew** is a **visual, no-code** data-prep tool with built-in transformations and reusable recipes.

- A — requires code.
- B — requires code and cluster knowledge.
- D — requires SQL and isn't designed for interactive cleaning.
</details>

---

### Q12. A SaaS company wants to embed interactive dashboards in its web app. Each customer must see only its own data, and the company does not want to run BI servers. What do you choose?

- A. Grafana on EC2 with one dashboard per customer
- B. Amazon OpenSearch Dashboards with a shared login
- C. Athena query results exported to S3 per customer
- D. Amazon QuickSight with embedded dashboards and row-level security

<details><summary>Answer</summary>

**D.** **QuickSight** is serverless BI with **embedding** and **row-level security** to restrict data per user/tenant.

- A — servers to manage and per-customer duplication.
- B — shared login doesn't isolate tenants; aimed at log analytics.
- C — not interactive dashboards.
</details>

---

### Q13. A SageMaker model receives a few requests per hour with long idle gaps. The team wants to avoid paying for idle instances and can tolerate occasional cold-start latency. Which inference option fits?

- A. Real-time endpoint on a large instance
- B. Serverless inference
- C. Batch transform every minute
- D. Multi-AZ real-time endpoint with auto scaling minimum of 2

<details><summary>Answer</summary>

**B.** **Serverless inference** scales with traffic and you pay only for use; cold starts are the trade-off.

- A, D — instances are billed while idle.
- C — for offline datasets, not on-demand requests.
</details>

---

### Q14. Every night a retailer needs predictions for 50 million customer records stored in S3. No one needs results in real time. What is the most cost-effective SageMaker option?

- A. Real-time endpoint called in a loop
- B. Serverless inference
- C. Batch transform
- D. SageMaker Ground Truth

<details><summary>Answer</summary>

**C.** **Batch transform** runs predictions over a whole S3 dataset and shuts down — no persistent endpoint.

- A — endpoint runs all the time and needs custom orchestration.
- B — designed for intermittent request traffic, not bulk offline scoring.
- D — data labeling, not inference.
</details>

---

### Q15. An insurance company receives thousands of scanned claim forms as PDFs. It must extract field names with values and tables into a database automatically. What do you use?

- A. Amazon Rekognition text detection
- B. Amazon Comprehend
- C. Amazon Transcribe
- D. Amazon Textract

<details><summary>Answer</summary>

**D.** **Textract** extracts text, **forms (key-value pairs)**, and **tables** from documents.

- A — detects short text in images (signs, plates), not document structure.
- B — analyzes text you already have; doesn't read scans.
- C — speech to text.
</details>

---

### Q16. A contact center records customer calls as audio files in S3. Management wants text transcripts and the sentiment of each conversation, using managed AI services only. Which two services do you combine? (Choose two.)

- A. Amazon Transcribe
- B. Amazon Polly
- C. Amazon Comprehend
- D. Amazon Lex
- E. Amazon Translate

<details><summary>Answer</summary>

**A, C.** **Transcribe** converts speech to text; **Comprehend** detects sentiment in the text. (Transcribe **Call Analytics** can also provide call sentiment directly.)

- B — text-to-speech, the opposite direction.
- D — builds chatbots, doesn't analyze recordings.
- E — translation only.
</details>

---

### Q17. A Textract pipeline processes loan documents. When extraction confidence is low, a person must verify the results before they are stored. What is the most managed approach?

- A. Send all documents to a team by email
- B. Amazon Augmented AI (A2I) human review workflow triggered on low confidence
- C. SageMaker Ground Truth labeling jobs for every document
- D. Amazon Comprehend custom classification

<details><summary>Answer</summary>

**B.** **A2I** has built-in Textract integration: route low-confidence predictions to a private, vendor, or Mechanical Turk workforce.

- A — manual and unscalable.
- C — Ground Truth is for labeling training data, not reviewing live predictions.
- D — classifies text, no human review.
</details>

---

### Q18. A construction company wants to automatically check photos from site cameras to see whether workers wear helmets and face covers, without building an ML model. What do you use?

- A. Amazon Rekognition PPE detection
- B. Amazon Textract
- C. SageMaker training a custom CNN
- D. Amazon Comprehend

<details><summary>Answer</summary>

**A.** **Rekognition** has built-in **PPE detection** (head, face, hand covers).

- B — documents, not scenes.
- C — unnecessary effort when a pre-trained API exists.
- D — text NLP.
</details>

---

### Q19. A hotel wants a chatbot on its website and phone line that books rooms. It must collect check-in date, nights, and room type, then call a booking backend. What do you use?

- A. Amazon Polly with SSML
- B. Amazon Comprehend with custom entities
- C. Amazon Lex with slots and Lambda fulfillment, integrated with Amazon Connect for the phone line
- D. Amazon Transcribe streaming

<details><summary>Answer</summary>

**C.** **Lex** handles the conversation: **intents**, **slots** for required values, **Lambda** for fulfillment; **Connect** provides the phone channel.

- A — only speaks text.
- B — extracts entities from text, no dialog management.
- D — only converts speech to text.
</details>

---

### Q20. An e-learning app uses Amazon Polly. It mispronounces company-specific acronyms, and the same fix must apply across all lessons without editing each text. What do you do?

- A. Switch to Amazon Transcribe custom vocabulary
- B. Use Amazon Translate custom terminology
- C. Record the acronyms manually and splice the audio
- D. Upload a Polly pronunciation lexicon and apply it to synthesis requests

<details><summary>Answer</summary>

**D.** **Lexicons** define how specific words are pronounced and apply to any text. (SSML works too, but per-text.)

- A — improves speech recognition, not speech synthesis.
- B — affects translations, not pronunciation.
- C — manual and unscalable.
</details>

---

### Q21. A retailer translates its product catalog into five languages with Amazon Translate. Brand and product names must always be translated the same way (or left unchanged). What do you use?

- A. Amazon Comprehend entity recognition
- B. Amazon Translate custom terminology
- C. A Lambda function that replaces words after translation
- D. Amazon Polly lexicons

<details><summary>Answer</summary>

**B.** **Custom terminology** forces consistent translations of specific terms, in real-time and batch jobs.

- A — finds entities but doesn't control translation.
- C — fragile custom code.
- D — affects speech pronunciation only.
</details>

---

### Q22. IoT sensors send data to a Kinesis data stream. The company needs (1) real-time detection of abnormal readings over 1-minute windows and (2) all raw data archived to S3 with minimal operational overhead. Which two services do you add? (Choose two.)

- A. AWS Glue crawler
- B. Amazon Managed Service for Apache Flink reading from the stream
- C. Amazon QuickSight with SPICE
- D. Amazon Data Firehose with the stream as source, delivering to S3
- E. AWS Lake Formation

<details><summary>Answer</summary>

**B, D.** **Managed Service for Apache Flink** (formerly Kinesis Data Analytics) does real-time windowed processing. **Firehose** reads from KDS and delivers to S3 without code.

- A — catalogs data at rest, not real-time processing.
- C — BI dashboards, not stream processing or archiving.
- E — governance and permissions, not ingestion.
</details>

---

### Q23. Several teams query the same S3 data with Athena. Finance wants each team's costs tracked separately, query history kept apart, and a limit on how much data a single query can scan. What do you configure?

- A. A separate S3 bucket per team
- B. Athena Federated Query
- C. Athena workgroups with per-query data usage limits
- D. AWS Budgets only

<details><summary>Answer</summary>

**C.** **Workgroups** separate teams, query history, and result locations, and enforce **data scan limits** with cost tracking.

- A — duplicates data and doesn't cap queries.
- B — queries non-S3 sources via connectors.
- D — alerts on spend, doesn't limit individual queries or separate history.
</details>

---

### Q24. A city streams live video from traffic cameras and wants to detect and search for specific faces in near real time, with the video stored for later playback. What architecture fits?

- A. Kinesis Video Streams feeding Amazon Rekognition Video stream processors
- B. Kinesis Data Streams feeding Amazon Textract
- C. Amazon Data Firehose delivering video frames to Amazon Comprehend
- D. Upload video to S3 and use Amazon Transcribe

<details><summary>Answer</summary>

**A.** **Kinesis Video Streams** ingests, stores, and plays back video; **Rekognition Video** analyzes streams against a face collection.

- B — KDS is for data records, and Textract reads documents.
- C — Comprehend analyzes text, not video.
- D — Transcribe handles audio speech only.
</details>

---

### Q25. Application logs must be loaded into an Amazon Redshift table within a few minutes of being produced. The team wants a fully managed solution with no servers or custom loaders. What should they use?

- A. Amazon Data Firehose with Amazon Redshift as the destination
- B. A cron job on EC2 that runs `COPY` every five minutes
- C. AWS DMS with a Redshift target endpoint
- D. AWS Glue DataBrew recipes scheduled every five minutes

<details><summary>Answer</summary>

**A.** **Amazon Data Firehose** buffers incoming records and loads them into Redshift automatically (staging in S3 and issuing `COPY`), with no infrastructure to manage.

- B — custom code and a server to operate.
- C — DMS migrates databases, not log streams.
- D — DataBrew prepares data visually; it is not a streaming loader.
</details>

---

### Q26. Analysts use Athena to query a data lake in S3. They also need to join that data with live customer records in DynamoDB and an RDS for MySQL database, without copying the data first. What should they use?

- A. AWS Glue ETL jobs that copy the tables to S3 every hour
- B. Redshift Spectrum
- C. Athena Federated Query with data source connectors
- D. Amazon QuickSight SPICE

<details><summary>Answer</summary>

**C.** **Athena Federated Query** uses Lambda-based connectors to query DynamoDB, RDS, and other sources in place, and join them with S3 data in one SQL query.

- A — copies data and adds latency.
- B — Spectrum queries S3 from Redshift, not DynamoDB.
- D — SPICE is a QuickSight in-memory cache, not a federated query engine.
</details>

---

### Q27. A data team runs Apache Spark jobs a few times a day. They want to stop managing EMR clusters, instance types, and scaling, and pay only while jobs run. What should they choose?

- A. A long-running EMR cluster with Spot task nodes
- B. Amazon EMR Serverless
- C. Amazon Athena with SQL views
- D. AWS Glue DataBrew

<details><summary>Answer</summary>

**B.** **EMR Serverless** runs Spark and Hive jobs without provisioning clusters; capacity scales automatically and you pay for resources used by the job.

- A — still a cluster to manage and pay for between jobs.
- C — SQL only, not existing Spark code.
- D — a visual data preparation tool, not a Spark runtime.
</details>

---

### Q28. A company stores customer support tickets as text in S3. Before sharing them with an analytics vendor, it must detect and redact personal data such as names, addresses, and phone numbers. Which service fits with the LEAST effort?

- A. Amazon Textract
- B. Amazon Rekognition
- C. Amazon Translate
- D. Amazon Comprehend PII detection and redaction

<details><summary>Answer</summary>

**D.** **Amazon Comprehend** can detect PII entities in text and produce redacted output, including in asynchronous batch jobs over S3.

- A — extracts text from documents and images; it does not classify PII in plain text.
- B — image and video analysis.
- C — translation only.
</details>

---

### Q29. A machine learning team needs thousands of images labeled with bounding boxes to train a model. They want a managed workflow that uses human labelers and can use automated labeling to reduce cost. What should they use?

- A. Amazon SageMaker Ground Truth
- B. Amazon Augmented AI (A2I)
- C. Amazon Rekognition Custom Labels without training data
- D. AWS Glue DataBrew

<details><summary>Answer</summary>

**A.** **SageMaker Ground Truth** manages labeling jobs with private, vendor, or public workforces and can use **automated data labeling** to label part of the dataset.

- B — A2I adds human review to predictions in production, not training-data labeling.
- C — Custom Labels needs labeled training data.
- D — DataBrew cleans tabular data.
</details>

---

### Q30. Consumers of a Kinesis data stream sometimes have bugs, and the team needs to reprocess records from up to 5 days ago after deploying a fix. The stream uses default settings. What should they change?

- A. Switch the stream to on-demand capacity mode
- B. Add enhanced fan-out consumers
- C. Increase the stream's data retention period to at least 5 days
- D. Add more shards to the stream

<details><summary>Answer</summary>

**C.** Kinesis Data Streams keeps records for **24 hours by default**; the **retention period** can be extended (up to 365 days), and consumers can then replay from an earlier position.

- A — capacity mode does not change retention.
- B — improves read throughput, not history.
- D — adds throughput, not retention.
</details>

---

### Q31. QuickSight dashboards built directly on Athena queries load slowly, and every dashboard view runs new Athena queries that add cost. Data only needs refreshing once an hour. What should the team do?

- A. Increase the Athena workgroup query limit
- B. Import the datasets into QuickSight SPICE and schedule hourly refreshes
- C. Convert the dashboards into paginated reports
- D. Move the data from S3 into DynamoDB

<details><summary>Answer</summary>

**B.** **SPICE** is QuickSight's in-memory engine: dashboards read from SPICE instead of querying Athena each time, and **scheduled refreshes** keep data current.

- A — does not reduce the number of queries.
- C — does not remove the per-view query cost.
- D — DynamoDB is not an analytics source for this use case.
</details>

---

### Q32. An online retailer wants personalized product recommendations on its website based on users' browsing and purchase history. The team has no machine learning experience. Which service should they use?

- A. Amazon Comprehend
- B. Amazon SageMaker with a custom-built algorithm
- C. Amazon Lex
- D. Amazon Personalize

<details><summary>Answer</summary>

**D.** **Amazon Personalize** is a managed recommendation service: you provide interaction, item, and user data, and it trains and hosts recommendation models without ML expertise.

- A — text analytics.
- B — possible but requires ML expertise.
- C — conversational bots.
</details>

---

### Q33. A team is choosing between Kinesis Data Streams and Amazon SQS for an event pipeline. Which **two** statements describe Kinesis Data Streams? (Choose two.)

- A. Multiple consumer applications can read the same records independently
- B. A record is removed from the stream as soon as one consumer processes it
- C. Records are ordered within a shard and can be replayed during the retention period
- D. Failed records are moved to a dead-letter queue automatically
- E. Each record can be delayed individually for up to 15 minutes

<details><summary>Answer</summary>

**A and C.** Kinesis keeps records for the retention period, so **many consumers** can read the same data, and records are **ordered per shard** and replayable.

- B — this describes SQS, where messages are deleted after processing.
- D — DLQs are an SQS feature (Lambda event sources can add failure destinations, but the stream itself does not).
- E — per-message delay is an SQS feature.
</details>

---

### Q34. A startup wants to use Apache Kafka APIs for a new event-driven application but does not want to choose broker sizes, manage storage, or plan partitions per broker. What is the MOST suitable option?

- A. Amazon MSK Serverless
- B. Amazon MSK provisioned cluster with broker autoscaling
- C. Apache Kafka on EC2 in an Auto Scaling group
- D. Amazon Kinesis Data Streams with the Kafka client library

<details><summary>Answer</summary>

**A.** **MSK Serverless** offers Kafka-compatible clusters that scale compute and storage automatically, with no broker sizing or capacity management.

- B — still requires choosing broker types and counts.
- C — self-managed, the most operational work.
- D — Kinesis is not Kafka-API compatible.
</details>
