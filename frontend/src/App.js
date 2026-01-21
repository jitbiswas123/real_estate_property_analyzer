import React, { useState } from 'react';
import './App.css';
import PropertyForm from './components/PropertyForm';
import AnalysisResults from './components/AnalysisResults';
import ComparativeChart from './components/ComparativeChart';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function App() {
  const [analysis, setAnalysis] = useState(null);
  const [marketAverage, setMarketAverage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async (propertyData) => {
    setLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      // Save property to database
      await axios.post(`${API_URL}/api/properties`, propertyData);

      // Get updated market average
      const propertiesResponse = await axios.get(`${API_URL}/api/properties`);
      setMarketAverage(propertiesResponse.data.marketAverage);

      // Get AI analysis
      const analysisResponse = await axios.post(`${API_URL}/api/analyze`, propertyData);
      setAnalysis({
        ...analysisResponse.data.analysis,
        userPrice: propertyData.price
      });
    } catch (err) {
      let errorMessage = 'Failed to analyze property. Please try again.';
      
      if (err.response?.data) {
        // Use detailed error message from backend
        errorMessage = err.response.data.error || err.response.data.message || errorMessage;
        
        // Add additional context for specific error types
        if (err.response.status === 401) {
          errorMessage = 'Authentication Error: ' + errorMessage;
        } else if (err.response.status === 429) {
          errorMessage = 'Rate Limit/Quota: ' + errorMessage;
        } else if (err.response.status === 503) {
          errorMessage = 'Service Unavailable: ' + errorMessage;
        }
      } else if (err.request) {
        errorMessage = 'Unable to connect to the server. Please make sure the backend is running on port 5000.';
      }
      
      setError(errorMessage);
      console.error('Analysis error:', err);
      console.error('Error details:', err.response?.data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <div className="container">
        <header className="app-header">
          <h1>Real Estate Property Analysis</h1>
          <p className="subtitle">AI-Powered Market Insights</p>
        </header>

        <PropertyForm onAnalyze={handleAnalyze} loading={loading} />

        {error && (
          <div className="error-message">
            <p>{error}</p>
          </div>
        )}

        {analysis && (
          <>
            <AnalysisResults analysis={analysis} />
            <ComparativeChart 
              userPrice={analysis.userPrice}
              estimatedPrice={analysis.estimatedMarketValue}
              marketAverage={marketAverage}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default App;

