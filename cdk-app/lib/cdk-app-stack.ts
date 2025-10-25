import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

export class IdpStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const suffix = '102520251351';

    // S3 Bucket for document storage
    const documentBucket = new s3.Bucket(this, `DocumentBucket-${suffix}`, {
      bucketName: `idp-documents-${suffix}`,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      cors: [{
        allowedMethods: [s3.HttpMethods.GET, s3.HttpMethods.POST, s3.HttpMethods.PUT],
        allowedOrigins: ['*'],
        allowedHeaders: ['*'],
      }],
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // DynamoDB Table for processing results
    const processingTable = new dynamodb.Table(this, `ProcessingTable-${suffix}`, {
      tableName: `DocumentProcessing-${suffix}`,
      partitionKey: { name: 'documentId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'taskType', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PROVISIONED,
      readCapacity: 5,
      writeCapacity: 5,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Enable auto scaling
    processingTable.autoScaleReadCapacity({
      minCapacity: 1,
      maxCapacity: 10,
    });
    processingTable.autoScaleWriteCapacity({
      minCapacity: 1,
      maxCapacity: 10,
    });

    // IAM Role for Lambda functions
    const lambdaRole = new iam.Role(this, `LambdaRole-${suffix}`, {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
      inlinePolicies: {
        S3Access: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['s3:GetObject', 's3:PutObject', 's3:DeleteObject'],
              resources: [documentBucket.arnForObjects('*')],
            }),
          ],
        }),
        DynamoDBAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['dynamodb:PutItem', 'dynamodb:GetItem', 'dynamodb:UpdateItem', 'dynamodb:Query'],
              resources: [processingTable.tableArn],
            }),
          ],
        }),
        TextractAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['textract:DetectDocumentText', 'textract:AnalyzeDocument'],
              resources: ['*'],
            }),
          ],
        }),
        BedrockAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['bedrock:InvokeModel'],
              resources: [
                'arn:aws:bedrock:*:*:inference-profile/global.anthropic.claude-sonnet-4-20250514-v1:0',
                'arn:aws:bedrock:*::foundation-model/anthropic.claude-sonnet-4-20250514-v1:0'
              ],
            }),
          ],
        }),
        LambdaInvokeAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: ['lambda:InvokeFunction'],
              resources: [
                `arn:aws:lambda:us-east-1:438431148052:function:idp-ocr-processor-${suffix}`,
                `arn:aws:lambda:us-east-1:438431148052:function:idp-classification-processor-${suffix}`,
                `arn:aws:lambda:us-east-1:438431148052:function:idp-summarization-processor-${suffix}`,
                `arn:aws:lambda:us-east-1:438431148052:function:idp-results-retriever-${suffix}`
              ],
            }),
          ],
        }),
      },
    });

    // Lambda Functions
    const uploadHandler = new lambda.Function(this, `UploadHandler-${suffix}`, {
      functionName: `idp-upload-handler-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('../src/lambda/upload'),
      environment: {
        BUCKET_NAME: documentBucket.bucketName,
        TABLE_NAME: processingTable.tableName,
      },
      role: lambdaRole,
      timeout: cdk.Duration.seconds(30),
      memorySize: 512,
    });

    const ocrProcessor = new lambda.Function(this, `OCRProcessor-${suffix}`, {
      functionName: `idp-ocr-processor-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('../src/lambda/ocr'),
      environment: {
        BUCKET_NAME: documentBucket.bucketName,
        TABLE_NAME: processingTable.tableName,
      },
      role: lambdaRole,
      timeout: cdk.Duration.minutes(5),
      memorySize: 1024,
    });

    const classificationProcessor = new lambda.Function(this, `ClassificationProcessor-${suffix}`, {
      functionName: `idp-classification-processor-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('../src/lambda/classification'),
      environment: {
        TABLE_NAME: processingTable.tableName,
      },
      role: lambdaRole,
      timeout: cdk.Duration.minutes(2),
      memorySize: 512,
    });

    const summarizationProcessor = new lambda.Function(this, `SummarizationProcessor-${suffix}`, {
      functionName: `idp-summarization-processor-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('../src/lambda/summarization'),
      environment: {
        TABLE_NAME: processingTable.tableName,
      },
      role: lambdaRole,
      timeout: cdk.Duration.minutes(2),
      memorySize: 512,
    });

    const resultsRetriever = new lambda.Function(this, `ResultsRetriever-${suffix}`, {
      functionName: `idp-results-retriever-${suffix}`,
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('../src/lambda/results'),
      environment: {
        TABLE_NAME: processingTable.tableName,
      },
      role: lambdaRole,
      timeout: cdk.Duration.seconds(30),
      memorySize: 256,
    });

    // API Gateway
    const api = new apigateway.RestApi(this, `IdpApi-${suffix}`, {
      restApiName: `idp-api-${suffix}`,
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'X-Amz-Date', 'Authorization', 'X-Api-Key'],
      },
    });

    // API Endpoints
    const uploadIntegration = new apigateway.LambdaIntegration(uploadHandler);
    api.root.addResource('upload').addMethod('POST', uploadIntegration);

    const statusResource = api.root.addResource('status');
    const statusIntegration = new apigateway.LambdaIntegration(resultsRetriever);
    statusResource.addResource('{documentId}').addMethod('GET', statusIntegration);

    const resultsResource = api.root.addResource('results');
    const resultsIntegration = new apigateway.LambdaIntegration(resultsRetriever);
    resultsResource.addResource('{documentId}').addMethod('GET', resultsIntegration);

    // Outputs
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'API Gateway URL',
    });

    new cdk.CfnOutput(this, 'BucketName', {
      value: documentBucket.bucketName,
      description: 'S3 Bucket Name',
    });
  }
}
