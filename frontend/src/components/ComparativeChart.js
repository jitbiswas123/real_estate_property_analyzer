import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import './ComparativeChart.css';

const ComparativeChart = ({ userPrice, estimatedPrice, marketAverage }) => {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const data = [
    {
      name: 'Prices',
      'Listed Price': userPrice,
      'AI Estimated Value': estimatedPrice,
      'Market Average': marketAverage > 0 ? marketAverage : 0
    }
  ];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {`${entry.name}: ${formatCurrency(entry.value)}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="comparative-chart-container">
      <h2 className="chart-title">Comparative Market Analysis</h2>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart
          data={data}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis 
            tickFormatter={(value) => {
              if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
              if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
              return `$${value}`;
            }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar 
            dataKey="Listed Price" 
            fill="#e74c3c" 
            radius={[8, 8, 0, 0]}
          />
          <Bar 
            dataKey="AI Estimated Value" 
            fill="#3498db" 
            radius={[8, 8, 0, 0]}
          />
          {marketAverage > 0 && (
            <Bar 
              dataKey="Market Average" 
              fill="#27ae60" 
              radius={[8, 8, 0, 0]}
            />
          )}
        </BarChart>
      </ResponsiveContainer>
      <div className="chart-legend-info">
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: '#e74c3c' }}></span>
          <span>Listed Price: The price you entered</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: '#3498db' }}></span>
          <span>AI Estimated Value: AI-calculated market value</span>
        </div>
        {marketAverage > 0 && (
          <div className="legend-item">
            <span className="legend-color" style={{ backgroundColor: '#27ae60' }}></span>
            <span>Market Average: Average of all stored properties</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComparativeChart;

