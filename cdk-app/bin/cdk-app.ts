#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { IdpStack } from '../lib/cdk-app-stack';

const app = new cdk.App();
new IdpStack(app, 'IdpStack-102520251351', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});