import React, { useState, useEffect } from 'react';

interface ProcessingStatusProps {
  documentId: string;
  apiBaseUrl: string;
  onProcessingComplete: (results: any) => void;
}

const ProcessingStatus: React.FC<ProcessingStatusProps> = ({ 
  documentId, 
  apiBaseUrl, 
  onProcessingComplete 
}) => {
  const [status, setStatus] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const pollStatus = async () => {
      try {
        const response = await fetch(`${apiBaseUrl}/status/${documentId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch status');
        }
        
        const result = await response.json();
        setStatus(result);
        
        if (result.status === 'COMPLETED' || result.status === 'FAILED') {
          onProcessingComplete(result);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch status');
      }
    };

    // Poll every 2 seconds
    const interval = setInterval(pollStatus, 2000);
    
    // Initial poll
    pollStatus();

    return () => clearInterval(interval);
  }, [documentId, apiBaseUrl, onProcessingComplete]);

  const getTaskStatus = (taskType: string) => {
    if (!status?.tasks?.[taskType]) return 'PENDING';
    return status.tasks[taskType].status;
  };

  const getTaskIcon = (taskStatus: string) => {
    switch (taskStatus) {
      case 'COMPLETED': return '✅';
      case 'PROCESSING': return '⏳';
      case 'FAILED': return '❌';
      default: return '⏸️';
    }
  };

  if (error) {
    return (
      <div className="processing-container">
        <div className="error-message">
          <p>Error: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="processing-container">
      <div className="processing-header">
        <h2>Processing Document</h2>
        <p>Document ID: {documentId}</p>
      </div>

      <div className="progress-bar">
        <div 
          className="progress-fill" 
          style={{ width: `${status?.progress || 0}%` }}
        ></div>
      </div>
      <p className="progress-text">{status?.progress || 0}% Complete</p>

      <div className="task-list">
        <div className="task-item">
          <span className="task-icon">{getTaskIcon(getTaskStatus('OCR'))}</span>
          <span className="task-name">OCR Processing</span>
          <span className="task-status">{getTaskStatus('OCR')}</span>
        </div>

        <div className="task-item">
          <span className="task-icon">{getTaskIcon(getTaskStatus('CLASSIFICATION'))}</span>
          <span className="task-name">Document Classification</span>
          <span className="task-status">{getTaskStatus('CLASSIFICATION')}</span>
        </div>

        <div className="task-item">
          <span className="task-icon">{getTaskIcon(getTaskStatus('SUMMARIZATION'))}</span>
          <span className="task-name">Document Summarization</span>
          <span className="task-status">{getTaskStatus('SUMMARIZATION')}</span>
        </div>
      </div>

      <div className="processing-animation">
        <div className="spinner"></div>
        <p>Processing your document...</p>
      </div>
    </div>
  );
};

export default ProcessingStatus;
