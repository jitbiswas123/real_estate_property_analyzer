import React from 'react';
import './AnalysisResults.css';

const AnalysisResults = ({ analysis }) => {
  const getStatusColor = (status) => {
    switch (status) {
      case 'Overpriced':
        return '#e74c3c';
      case 'Underpriced':
        return '#27ae60';
      case 'Fair':
        return '#f39c12';
      default:
        return '#3498db';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="analysis-results">
      <h2 className="results-title">AI Analysis Results</h2>
      
      <div className="results-grid">
        <div className="result-card">
          <div className="result-label">Estimated Market Value</div>
          <div className="result-value primary">
            {formatCurrency(analysis.estimatedMarketValue)}
          </div>
        </div>

        <div className="result-card">
          <div className="result-label">Pricing Status</div>
          <div 
            className="result-value status"
            style={{ color: getStatusColor(analysis.pricingStatus) }}
          >
            {analysis.pricingStatus}
          </div>
        </div>

        <div className="result-card">
          <div className="result-label">Recommended Price</div>
          <div className="result-value secondary">
            {formatCurrency(analysis.recommendedPrice)}
          </div>
        </div>
      </div>

      <div className="explanation-card">
        <div className="explanation-label">Analysis Explanation</div>
        <p className="explanation-text">{analysis.explanation}</p>
      </div>
    </div>
  );
};

export default AnalysisResults;

