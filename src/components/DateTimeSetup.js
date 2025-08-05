import React, { useState } from 'react';
import { timeOptions } from '../data';

function DateTimeSetup({ selectedGoal, onBack, onTimeSetup }) {
  const [selectedHours, setSelectedHours] = useState(0);
  
  // Initialize dates - start date as today, end date as 30 days from now
  const today = new Date();
  const futureDate = new Date();
  futureDate.setDate(today.getDate() + 30);
  
  const [startDate, setStartDate] = useState(today.toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(futureDate.toISOString().split('T')[0]);

  const handleTimeSelect = (hours) => {
    setSelectedHours(hours);
  };

  const handleStartDateChange = (e) => {
    const newStartDate = e.target.value;
    setStartDate(newStartDate);
    
    // If start date is after end date, adjust end date
    if (newStartDate >= endDate) {
      const newEndDate = new Date(newStartDate);
      newEndDate.setDate(newEndDate.getDate() + 1);
      setEndDate(newEndDate.toISOString().split('T')[0]);
    }
  };

  const handleEndDateChange = (e) => {
    const newEndDate = e.target.value;
    // Only allow end date if it's after start date
    if (newEndDate > startDate) {
      setEndDate(newEndDate);
    }
  };

  const handleSeeMyPlan = () => {
    if (selectedHours > 0) {
      onTimeSetup(selectedHours, endDate);
    }
  };

  const formatDisplayDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  return (
    <div className="screen date-time-setup">
      <div className="back-button" onClick={onBack}>
        <span>← Back</span>
      </div>
      
      <div className="screen-content">
        <h1>{selectedGoal}</h1>
        <p className="subtitle">Set a timeframe to stay on track</p>
        
        <div className="target-date-section">
          <h3>Target Date</h3>
          <div className="date-selector">
            <div className="date-input-wrapper">
              <label htmlFor="start-date">Start Date</label>
              <input
                id="start-date"
                type="date"
                value={startDate}
                onChange={handleStartDateChange}
                className="date-input start-date"
                min={today.toISOString().split('T')[0]}
              />
              <div className="date-display">{formatDisplayDate(startDate)}</div>
            </div>
            <span className="arrow">→</span>
            <div className="date-input-wrapper">
              <label htmlFor="end-date">End Date</label>
              <input
                id="end-date"
                type="date"
                value={endDate}
                onChange={handleEndDateChange}
                className="date-input end-date"
                min={startDate}
              />
              <div className="date-display">{formatDisplayDate(endDate)}</div>
            </div>
          </div>
        </div>
        
        <div className="time-dedication-section">
          <h3>Daily I will dedicate</h3>
          <div className="time-options">
            {timeOptions.map((option, index) => (
              <div 
                key={index}
                className={`time-option ${selectedHours === option.value ? 'selected' : ''}`}
                onClick={() => handleTimeSelect(option.value)}
              >
                {option.label}
              </div>
            ))}
          </div>
        </div>
        
        <button 
          className={`see-plan-button ${selectedHours > 0 ? 'active' : 'inactive'}`}
          onClick={handleSeeMyPlan}
          disabled={selectedHours === 0}
        >
          See my plan →
        </button>
      </div>
    </div>
  );
}

export default DateTimeSetup;