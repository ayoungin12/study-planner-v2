import React, { useState } from 'react';
import { X, ChevronLeft, ChevronRight } from 'react-feather';

const TaskCalendar = ({ tasks, isOpen, onClose, onDateClick }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  if (!isOpen) return null;

  // Group tasks by date
  const getTasksByDate = () => {
    const tasksByDate = {};
    
    tasks.forEach(task => {
      if (task.date) {
        const dateStr = task.date;
        if (!tasksByDate[dateStr]) {
          tasksByDate[dateStr] = [];
        }
        tasksByDate[dateStr].push(task);
      }
    });
    
    return tasksByDate;
  };

  const tasksByDate = getTasksByDate();

  // Generate calendar grid
  const generateCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // Get first day of month and how many days in month
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay(); // 0 = Sunday
    
    // Get days from previous month to fill grid
    const prevMonth = new Date(year, month - 1, 0);
    const daysInPrevMonth = prevMonth.getDate();
    
    const calendarDays = [];
    
    // Add previous month days
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const day = daysInPrevMonth - i;
      const date = new Date(year, month - 1, day);
      calendarDays.push({
        day,
        date,
        isCurrentMonth: false,
        isToday: false
      });
    }
    
    // Add current month days
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const isToday = date.toDateString() === today.toDateString();
      calendarDays.push({
        day,
        date,
        isCurrentMonth: true,
        isToday
      });
    }
    
    // Add next month days to complete grid (42 days = 6 weeks)
    const remainingDays = 42 - calendarDays.length;
    for (let day = 1; day <= remainingDays; day++) {
      const date = new Date(year, month + 1, day);
      calendarDays.push({
        day,
        date,
        isCurrentMonth: false,
        isToday: false
      });
    }
    
    return calendarDays;
  };

  // Navigate months
  const goToPrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Handle day click
  const handleDayClick = (dayData) => {
    if (!dayData.isCurrentMonth) return;
    
    const dateStr = dayData.date.toLocaleDateString('en-US', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
    
    const tasksForDate = tasksByDate[dateStr];
    
    if (tasksForDate && tasksForDate.length > 0) {
      onDateClick(dateStr, tasksForDate);
    }
  };

  // Get task count for a day
  const getTaskCount = (dayData) => {
    if (!dayData.isCurrentMonth) return 0;
    
    const dateStr = dayData.date.toLocaleDateString('en-US', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric' 
    });
    
    const tasksForDate = tasksByDate[dateStr];
    return tasksForDate ? tasksForDate.length : 0;
  };

  const calendarDays = generateCalendarDays();
  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <div className="calendar-modal-overlay" onClick={onClose}>
      <div className="calendar-modal" onClick={(e) => e.stopPropagation()}>
        <div className="calendar-header">
          <h2>Task Calendar</h2>
          <button className="calendar-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        
        <div className="custom-calendar">
          {/* Month Navigation */}
          <div className="calendar-nav">
            <button onClick={goToPrevMonth} className="nav-btn">
              <ChevronLeft size={20} />
            </button>
            <h3 className="month-title">{monthName}</h3>
            <button onClick={goToNextMonth} className="nav-btn">
              <ChevronRight size={20} />
            </button>
          </div>
          
          {/* Weekday Headers */}
          <div className="weekday-headers">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="weekday-header">{day}</div>
            ))}
          </div>
          
          {/* Calendar Grid */}
          <div className="calendar-grid">
            {calendarDays.map((dayData, index) => {
              const taskCount = getTaskCount(dayData);
              const displayCount = taskCount > 9 ? '9+' : taskCount.toString();
              
              return (
                <div
                  key={index}
                  className={`calendar-day ${!dayData.isCurrentMonth ? 'other-month' : ''} ${dayData.isToday ? 'today' : ''} ${taskCount > 0 ? 'has-tasks' : ''}`}
                  onClick={() => handleDayClick(dayData)}
                >
                  <span className="day-number">{dayData.day}</span>
                  {taskCount > 0 && (
                    <div className="task-badge">
                      {displayCount}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskCalendar;