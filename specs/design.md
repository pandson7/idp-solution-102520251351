# Technical Design Document

## Architecture Overview

The Intelligent Document Processing (IDP) application follows a serverless architecture using AWS services for document processing and storage. The system consists of a React frontend for user interaction, AWS Lambda functions for processing logic, S3 for document storage, and DynamoDB for results persistence.

## System Components

### Frontend Layer
- **Technology**: React.js application hosted locally
- **Responsibilities**: 
  - Document upload interface
  - Processing status display
  - Results visualization
  - User interaction handling

### API Layer
- **Technology**: AWS API Gateway with Lambda integration
- **Responsibilities**:
  - RESTful API endpoints
  - Request routing and validation
  - CORS handling
  - Authentication (if required)

### Processing Layer
- **Technology**: AWS Lambda functions (Node.js runtime)
- **Components**:
  - Document Upload Handler
  - OCR Processing Function
  - Classification Function
  - Summarization Function
  - Results Retrieval Function

### Storage Layer
- **Document Storage**: AWS S3 bucket for uploaded files
- **Data Storage**: DynamoDB table for processing results
- **Configuration**: No RDS or Aurora databases

## AWS Services Architecture

```
[React Frontend] 
       ↓
[API Gateway] 
       ↓
[Lambda Functions]
       ↓
[S3 Storage] ← → [DynamoDB] ← → [Textract/Comprehend]
```

## Data Flow Sequence

1. **Document Upload**:
   - User uploads document via React frontend
   - API Gateway receives upload request
   - Lambda function stores document in S3
   - Processing pipeline is triggered

2. **OCR Processing**:
   - Lambda function retrieves document from S3
   - AWS Textract extracts text and key-value pairs
   - Results formatted as JSON and stored in DynamoDB

3. **Classification Processing**:
   - Lambda function retrieves OCR results from DynamoDB
   - AWS Comprehend or custom logic classifies document
   - Classification result stored in DynamoDB

4. **Summarization Processing**:
   - Lambda function retrieves document content
   - AWS Comprehend generates summary
   - Summary stored in DynamoDB

5. **Results Display**:
   - Frontend polls for processing completion
   - Lambda function retrieves all results from DynamoDB
   - Results displayed in React interface

## Database Schema (DynamoDB)

### Table: DocumentProcessing
- **Partition Key**: documentId (String)
- **Sort Key**: taskType (String) - Values: "OCR", "CLASSIFICATION", "SUMMARIZATION"
- **Attributes**:
  - documentId: Unique identifier for uploaded document
  - taskType: Type of processing task
  - status: Processing status (PENDING, PROCESSING, COMPLETED, FAILED)
  - results: JSON object containing task results
  - timestamp: Processing completion timestamp
  - errorMessage: Error details if processing fails

## API Endpoints

### POST /upload
- **Purpose**: Upload document and initiate processing
- **Request**: Multipart form data with document file
- **Response**: Document ID and processing status

### GET /status/{documentId}
- **Purpose**: Check processing status
- **Response**: Current status of all processing tasks

### GET /results/{documentId}
- **Purpose**: Retrieve processing results
- **Response**: OCR data, classification, and summary

## Lambda Functions Design

### 1. DocumentUploadHandler
- **Runtime**: Node.js 18.x
- **Memory**: 512 MB
- **Timeout**: 30 seconds
- **Responsibilities**:
  - Validate uploaded file format
  - Store document in S3
  - Initialize DynamoDB records
  - Trigger OCR processing

### 2. OCRProcessor
- **Runtime**: Node.js 18.x
- **Memory**: 1024 MB
- **Timeout**: 5 minutes
- **Responsibilities**:
  - Call AWS Textract for text extraction
  - Format results as key-value pairs JSON
  - Handle markdown-wrapped JSON
  - Store results in DynamoDB
  - Trigger classification processing

### 3. ClassificationProcessor
- **Runtime**: Node.js 18.x
- **Memory**: 512 MB
- **Timeout**: 2 minutes
- **Responsibilities**:
  - Analyze document content
  - Classify into predefined categories
  - Store classification in DynamoDB
  - Trigger summarization processing

### 4. SummarizationProcessor
- **Runtime**: Node.js 18.x
- **Memory**: 512 MB
- **Timeout**: 2 minutes
- **Responsibilities**:
  - Generate document summary
  - Store summary in DynamoDB
  - Update overall processing status

### 5. ResultsRetriever
- **Runtime**: Node.js 18.x
- **Memory**: 256 MB
- **Timeout**: 30 seconds
- **Responsibilities**:
  - Query DynamoDB for all task results
  - Format response for frontend consumption

## Security Considerations

- S3 bucket with appropriate IAM policies
- Lambda execution roles with minimal required permissions
- API Gateway with request validation
- DynamoDB access controls
- No authentication required for prototype

## Deployment Strategy

- **Infrastructure as Code**: AWS CDK for resource provisioning
- **Deployment**: Simple CDK deployment without CI/CD pipeline
- **Local Development**: React dev server for frontend, AWS services for backend

## Performance Considerations

- Lambda cold start optimization
- DynamoDB read/write capacity planning
- S3 storage class optimization
- API Gateway caching (if needed)

## Error Handling

- Graceful degradation for processing failures
- Retry mechanisms for transient errors
- Comprehensive error logging
- User-friendly error messages in frontend

## Monitoring and Logging

- CloudWatch logs for Lambda functions
- CloudWatch metrics for performance monitoring
- DynamoDB metrics tracking
- S3 access logging

## Classification Categories

The system will classify documents into the following predefined categories:
1. Dietary Supplement
2. Stationery
3. Kitchen Supplies
4. Medicine
5. Driver License
6. Invoice
7. W2
8. Other (default for unrecognized documents)
