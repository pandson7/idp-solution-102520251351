import React from 'react';

interface ResultsDisplayProps {
  results: any;
  onReset: () => void;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ results, onReset }) => {
  const ocrResults = results.tasks?.OCR?.results;
  const classificationResults = results.tasks?.CLASSIFICATION?.results;
  const summarizationResults = results.tasks?.SUMMARIZATION?.results;

  const formatKeyValuePairs = (pairs: Record<string, string>) => {
    return Object.entries(pairs).map(([key, value]) => (
      <div key={key} className="key-value-pair">
        <strong>{key}:</strong> {value}
      </div>
    ));
  };

  return (
    <div className="results-container">
      <div className="results-header">
        <h2>Processing Results</h2>
        <p>Document ID: {results.documentId}</p>
        <p className="status">Status: <span className={`status-${results.status.toLowerCase()}`}>{results.status}</span></p>
      </div>

      <div className="results-sections">
        {/* OCR Results */}
        <div className="result-section">
          <h3>📄 OCR Results</h3>
          {ocrResults ? (
            <div className="ocr-content">
              {ocrResults.fullText && (
                <div className="full-text">
                  <h4>Extracted Text:</h4>
                  <div className="text-content">{ocrResults.fullText}</div>
                </div>
              )}
              
              {ocrResults.keyValuePairs && Object.keys(ocrResults.keyValuePairs).length > 0 && (
                <div className="key-value-pairs">
                  <h4>Key-Value Pairs:</h4>
                  <div className="pairs-content">
                    {formatKeyValuePairs(ocrResults.keyValuePairs)}
                  </div>
                </div>
              )}

              {ocrResults.jsonData && (
                <div className="json-data">
                  <h4>JSON Data:</h4>
                  <pre className="json-content">
                    {JSON.stringify(ocrResults.jsonData, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          ) : (
            <p className="no-results">No OCR results available</p>
          )}
        </div>

        {/* Classification Results */}
        <div className="result-section">
          <h3>🏷️ Classification Results</h3>
          {classificationResults ? (
            <div className="classification-content">
              <div className="category">
                <strong>Category:</strong> 
                <span className="category-badge">{classificationResults.category}</span>
              </div>
              <div className="confidence">
                <strong>Confidence:</strong> {classificationResults.confidence}
              </div>
              <div className="timestamp">
                <strong>Classified at:</strong> {new Date(classificationResults.classifiedAt).toLocaleString()}
              </div>
            </div>
          ) : (
            <p className="no-results">No classification results available</p>
          )}
        </div>

        {/* Summarization Results */}
        <div className="result-section">
          <h3>📝 Summary</h3>
          {summarizationResults ? (
            <div className="summary-content">
              <div className="summary-text">
                {summarizationResults.summary}
              </div>
              <div className="summary-meta">
                <span><strong>Word Count:</strong> {summarizationResults.wordCount}</span>
                <span><strong>Generated at:</strong> {new Date(summarizationResults.summarizedAt).toLocaleString()}</span>
              </div>
            </div>
          ) : (
            <p className="no-results">No summary available</p>
          )}
        </div>
      </div>

      <div className="results-actions">
        <button className="reset-button" onClick={onReset}>
          Process Another Document
        </button>
      </div>
    </div>
  );
};

export default ResultsDisplay;
