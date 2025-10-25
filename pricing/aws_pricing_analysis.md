# AWS Pricing Analysis for Intelligent Document Processing (IDP) Application

## Executive Summary

This document provides a comprehensive cost analysis for the Intelligent Document Processing (IDP) application built on AWS serverless architecture. The solution processes documents through OCR, classification, and summarization using AWS Textract, Comprehend, Lambda, API Gateway, S3, and DynamoDB.

**Key Cost Drivers:**
- AWS Textract (OCR processing): Primary cost component
- AWS Lambda (compute): Secondary cost component  
- AWS Comprehend (NLP processing): Moderate cost component
- Storage and API costs: Minimal impact

## Architecture Overview

The IDP application uses the following AWS services:
- **AWS Lambda**: 5 functions for document processing pipeline
- **Amazon API Gateway**: RESTful API endpoints
- **Amazon S3**: Document storage
- **Amazon DynamoDB**: Results persistence (On-Demand billing)
- **Amazon Textract**: OCR and form analysis
- **Amazon Comprehend**: Document classification and summarization

## Pricing Model Assumptions

- **Region**: US East (N. Virginia) - us-east-1
- **Billing Model**: On-Demand pricing for all services
- **Usage Pattern**: Typical business document processing workload
- **Document Types**: Mixed format documents (PDFs, images, forms)
- **Free Tier**: Included where applicable (first 12 months)

## Service-by-Service Cost Analysis

### 1. AWS Lambda Functions

**Configuration:**
- 5 Lambda functions with varying memory allocations
- Node.js 18.x runtime
- Estimated execution times based on processing complexity

**Pricing Structure:**
- **Requests**: $0.20 per 1M requests
- **Compute (GB-seconds)**: 
  - First 6B GB-seconds: $0.0000166667 per GB-second
  - Next 9B GB-seconds: $0.0000150000 per GB-second
  - Over 15B GB-seconds: $0.0000133334 per GB-second

**Function Details:**
1. **DocumentUploadHandler** (512 MB, 5s avg): File validation and S3 upload
2. **OCRProcessor** (1024 MB, 30s avg): Textract integration and processing
3. **ClassificationProcessor** (512 MB, 10s avg): Document categorization
4. **SummarizationProcessor** (512 MB, 15s avg): Content summarization
5. **ResultsRetriever** (256 MB, 2s avg): Data retrieval and formatting

### 2. Amazon Textract (Primary Cost Driver)

**Pricing Structure (per page):**
- **Detect Document Text**: $0.0015 per page (0-1M pages), $0.0006 per page (1M+ pages)
- **Analyze Document - Forms**: $0.050 per page (0-1M pages), $0.040 per page (1M+ pages)
- **Analyze Document - Tables**: $0.015 per page (0-1M pages), $0.010 per page (1M+ pages)

**Expected Usage:**
- Forms analysis for structured document processing
- Text extraction for all document types
- Table analysis for documents containing tabular data

### 3. Amazon Comprehend

**Pricing Structure:**
- **Entity Detection**: $0.0001 per unit (0-10M), $0.00005 per unit (10M-50M), $0.000025 per unit (50M+)
- **Sentiment Analysis**: $0.0001 per unit (0-10M), $0.00005 per unit (10M-50M), $0.000025 per unit (50M+)
- **Key Phrase Detection**: $0.0001 per unit (0-10M), $0.00005 per unit (10M-50M), $0.000025 per unit (50M+)
- **Custom Classification**: $0.0005 per unit

### 4. Amazon S3 Storage

**Pricing Structure:**
- **Standard Storage**: 
  - First 50 TB: $0.023 per GB/month
  - Next 450 TB: $0.022 per GB/month
  - Over 500 TB: $0.021 per GB/month
- **Request Pricing**: Minimal for typical usage patterns

### 5. Amazon DynamoDB

**On-Demand Pricing:**
- **Read Request Units**: $0.125 per million RRUs
- **Write Request Units**: $0.625 per million WRUs
- **Storage**: $0.25 per GB/month (first 25 GB free)

### 6. Amazon API Gateway

**REST API Pricing:**
- **First 333M requests/month**: $3.50 per million requests
- **Next 667M requests/month**: $2.80 per million requests
- **Next 19B requests/month**: $2.38 per million requests
- **Over 20B requests/month**: $1.51 per million requests

## Usage Scenarios and Cost Estimates

### Scenario 1: Low Volume (100 documents/month)

**Assumptions:**
- 100 documents processed monthly
- Average 3 pages per document (300 pages total)
- 50% forms, 30% text-only, 20% tables
- 1,000 API calls per month
- 500 MB storage usage

**Monthly Cost Breakdown:**
- **Textract**: ~$12.75
  - Forms (150 pages): $7.50
  - Text (90 pages): $0.135
  - Tables (60 pages): $0.90
- **Lambda**: ~$0.50
  - Requests (500): $0.0001
  - Compute: ~$0.50
- **Comprehend**: ~$0.30
  - Classification (300 units): $0.15
  - Sentiment (300 units): $0.03
  - Key phrases (300 units): $0.03
- **S3**: ~$0.01 (0.5 GB storage)
- **DynamoDB**: ~$0.05 (minimal reads/writes)
- **API Gateway**: ~$0.004 (1K requests)

**Total Monthly Cost: ~$13.61**
**Annual Cost: ~$163.32**

### Scenario 2: Medium Volume (1,000 documents/month)

**Assumptions:**
- 1,000 documents processed monthly
- Average 3 pages per document (3,000 pages total)
- 50% forms, 30% text-only, 20% tables
- 10,000 API calls per month
- 2 GB storage usage

**Monthly Cost Breakdown:**
- **Textract**: ~$127.50
  - Forms (1,500 pages): $75.00
  - Text (900 pages): $1.35
  - Tables (600 pages): $9.00
- **Lambda**: ~$5.00
  - Requests (5,000): $0.001
  - Compute: ~$5.00
- **Comprehend**: ~$3.00
  - Classification (3,000 units): $1.50
  - Sentiment (3,000 units): $0.30
  - Key phrases (3,000 units): $0.30
- **S3**: ~$0.05 (2 GB storage)
- **DynamoDB**: ~$0.50 (moderate reads/writes)
- **API Gateway**: ~$0.035 (10K requests)

**Total Monthly Cost: ~$136.09**
**Annual Cost: ~$1,633.08**

### Scenario 3: High Volume (10,000 documents/month)

**Assumptions:**
- 10,000 documents processed monthly
- Average 3 pages per document (30,000 pages total)
- 50% forms, 30% text-only, 20% tables
- 100,000 API calls per month
- 10 GB storage usage

**Monthly Cost Breakdown:**
- **Textract**: ~$1,275.00
  - Forms (15,000 pages): $750.00
  - Text (9,000 pages): $13.50
  - Tables (6,000 pages): $90.00
- **Lambda**: ~$50.00
  - Requests (50,000): $0.01
  - Compute: ~$50.00
- **Comprehend**: ~$30.00
  - Classification (30,000 units): $15.00
  - Sentiment (30,000 units): $3.00
  - Key phrases (30,000 units): $3.00
- **S3**: ~$0.25 (10 GB storage)
- **DynamoDB**: ~$5.00 (high reads/writes)
- **API Gateway**: ~$0.35 (100K requests)

**Total Monthly Cost: ~$1,360.60**
**Annual Cost: ~$16,327.20**

## Cost Optimization Recommendations

### Immediate Optimizations

1. **Textract Usage Optimization**
   - Implement document pre-processing to reduce page counts
   - Use appropriate Textract APIs (avoid Forms API for simple text)
   - Batch processing to reduce per-document overhead

2. **Lambda Optimization**
   - Right-size memory allocations based on actual usage
   - Implement connection pooling for DynamoDB
   - Use Lambda Provisioned Concurrency for consistent performance (if needed)

3. **Storage Optimization**
   - Implement S3 lifecycle policies for document archival
   - Use S3 Intelligent Tiering for automatic cost optimization
   - Compress documents before storage when possible

### Long-term Optimizations

1. **Reserved Capacity**
   - Consider DynamoDB Reserved Capacity for predictable workloads
   - Evaluate Savings Plans for Lambda compute usage

2. **Architecture Improvements**
   - Implement caching layer to reduce repeated processing
   - Use Step Functions for complex workflows (may reduce Lambda costs)
   - Consider Amazon Bedrock for advanced document understanding

3. **Monitoring and Alerting**
   - Set up CloudWatch billing alarms
   - Implement cost allocation tags
   - Regular cost reviews and optimization cycles

## Free Tier Benefits (First 12 Months)

- **Lambda**: 1M requests and 400,000 GB-seconds per month
- **DynamoDB**: 25 GB storage, 25 RCUs, 25 WCUs
- **S3**: 5 GB standard storage, 20,000 GET requests, 2,000 PUT requests
- **API Gateway**: 1M API calls per month
- **Textract**: 1,000 pages per month for Detect Document Text

**Estimated Free Tier Savings**: $50-100/month for low-volume scenarios

## Cost Monitoring and Governance

### Recommended Practices

1. **Budget Setup**
   - Create AWS Budgets with alerts at 50%, 80%, and 100% thresholds
   - Set up separate budgets for each service category

2. **Cost Allocation**
   - Implement consistent tagging strategy
   - Use Cost Categories for department/project allocation
   - Regular cost and usage reports

3. **Performance Monitoring**
   - Track cost per document processed
   - Monitor processing times and optimize accordingly
   - Set up automated scaling policies

## Conclusion

The IDP application's primary cost driver is Amazon Textract, representing 85-95% of total costs depending on document complexity. The serverless architecture provides excellent cost efficiency for variable workloads, with costs scaling directly with usage.

**Key Takeaways:**
- Textract costs dominate the pricing model
- Lambda and other services provide minimal cost impact
- Free tier provides significant savings for initial deployment
- Cost optimization should focus on document processing efficiency

**Recommended Next Steps:**
1. Implement cost monitoring and alerting
2. Start with low-volume scenario and scale based on actual usage
3. Focus optimization efforts on Textract usage patterns
4. Consider document pre-processing to reduce processing costs

---

*This analysis is based on AWS pricing as of October 2025 and actual costs may vary based on specific usage patterns, document complexity, and regional pricing differences.*
