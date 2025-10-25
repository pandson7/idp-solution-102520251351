import React, { useState } from 'react';
import './App.css';
import DocumentUpload from './components/DocumentUpload';
import ProcessingStatus from './components/ProcessingStatus';
import ResultsDisplay from './components/ResultsDisplay';

const API_BASE_URL = 'https://yhbhmujuok.execute-api.us-east-1.amazonaws.com/prod';

interface ProcessingResults {
  documentId: string;
  status: string;
  progress: number;
  tasks: {
    OCR?: {
      status: string;
      results?: any;
      timestamp?: string;
      errorMessage?: string;
    };
    CLASSIFICATION?: {
      status: string;
      results?: any;
      timestamp?: string;
      errorMessage?: string;
    };
    SUMMARIZATION?: {
      status: string;
      results?: any;
      timestamp?: string;
      errorMessage?: string;
    };
  };
}

function App() {
  const [currentDocumentId, setCurrentDocumentId] = useState<string | null>(null);
  const [processingResults, setProcessingResults] = useState<ProcessingResults | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleUploadSuccess = (documentId: string) => {
    setCurrentDocumentId(documentId);
    setIsProcessing(true);
    setProcessingResults(null);
  };

  const handleProcessingComplete = (results: ProcessingResults) => {
    setProcessingResults(results);
    setIsProcessing(false);
  };

  const handleReset = () => {
    setCurrentDocumentId(null);
    setProcessingResults(null);
    setIsProcessing(false);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Intelligent Document Processing</h1>
        <p>Upload documents for OCR, classification, and summarization</p>
      </header>

      <main className="App-main">
        {!currentDocumentId && !isProcessing && !processingResults && (
          <DocumentUpload 
            apiBaseUrl={API_BASE_URL}
            onUploadSuccess={handleUploadSuccess}
          />
        )}

        {currentDocumentId && isProcessing && (
          <ProcessingStatus
            documentId={currentDocumentId}
            apiBaseUrl={API_BASE_URL}
            onProcessingComplete={handleProcessingComplete}
          />
        )}

        {processingResults && (
          <ResultsDisplay
            results={processingResults}
            onReset={handleReset}
          />
        )}
      </main>
    </div>
  );
}

export default App;
