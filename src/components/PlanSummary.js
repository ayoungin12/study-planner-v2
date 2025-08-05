import React, { useState } from 'react';
import { sampleTasks, researchPaperTemplate, researchPaperPhases } from '../data';
import { Trash2, Info, Calendar } from 'react-feather';
import TaskCalendar from './Calendar';
import TaskDetailModal from './TaskDetailModal';

function PlanSummary({ selectedGoal, selectedHours, targetDate, onBack, onGoalUpdate, onFinalize }) {
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [editedGoal, setEditedGoal] = useState(selectedGoal);

  const [expandedPhases, setExpandedPhases] = useState(new Set([1])); // Start with first phase expanded
  const [expandedSteps, setExpandedSteps] = useState(new Set()); // Track which steps are expanded
  const [editingPhase, setEditingPhase] = useState(null);
  const [editedPhaseNames, setEditedPhaseNames] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);

  const [draggedTask, setDraggedTask] = useState(null);
  const [dragOverTask, setDragOverTask] = useState(null);
  const [showTaskEditModal, setShowTaskEditModal] = useState(false);
  const [taskEditData, setTaskEditData] = useState({});
  const [showExampleModal, setShowExampleModal] = useState(false);
  const [currentExample, setCurrentExample] = useState(null);
  
  // Calendar modal states
  const [showCalendar, setShowCalendar] = useState(false);
  const [showTaskDetailModal, setShowTaskDetailModal] = useState(false);
  const [selectedDateTasks, setSelectedDateTasks] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');

  // Undo/Redo state management
  const [undoHistory, setUndoHistory] = useState([]);
  const [redoHistory, setRedoHistory] = useState([]);
  const [hasChanges, setHasChanges] = useState(false);

  // Calculate number of days from today to target date
  const calculateDays = () => {
    const today = new Date();
    const target = new Date(targetDate);
    const timeDiff = target.getTime() - today.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  };

  const numberOfDays = calculateDays();
  const totalAvailableHours = selectedHours * numberOfDays;

  // Generate personalized tasks based on the goal
  const generatePersonalizedTasks = () => {
    if (selectedGoal.toLowerCase().includes('research paper') || selectedGoal.toLowerCase().includes('write a paper')) {
      return distributeResearchPaperTasks();
    }
    // For other goals, return generic tasks for now
    return sampleTasks;
  };

  const distributeResearchPaperTasks = () => {
    const today = new Date();
    const dailyMinutes = selectedHours * 60;
    const totalAvailableDays = numberOfDays;
    let taskId = 1;

    // Separate final submission step from other steps
    const finalStep = researchPaperTemplate.find(step => step.id === 11);
    const otherSteps = researchPaperTemplate.filter(step => step.id !== 11);

    // Group non-final subtasks by phase for logical sequencing
    const phaseGroups = {};
    otherSteps.forEach(step => {
      const phaseId = step.phase;
      if (!phaseGroups[phaseId]) {
        phaseGroups[phaseId] = [];
      }
      step.subtasks.forEach((subtask, index) => {
        phaseGroups[phaseId].push({
          ...subtask,
          stepTitle: step.title,
          stepId: step.id,
          phase: step.phase,
          isFirstInStep: index === 0
        });
      });
    });

    // Calculate total work and working days needed (excluding final step)
    const totalMinutes = Object.values(phaseGroups).flat().reduce((sum, task) => sum + task.timeEstimate, 0);
    const workingDaysNeeded = Math.ceil(totalMinutes / dailyMinutes);
    
    // Reserve the last day for final submission, use remaining days for other work
    const availableDaysForWork = Math.max(1, totalAvailableDays - 1);
    const daySpacing = Math.floor(availableDaysForWork / workingDaysNeeded);
    const distributedTasks = [];
    
    // Create working days with proper spacing (excluding final day)
    const workingDays = [];
    for (let i = 0; i < workingDaysNeeded; i++) {
      const dayOffset = Math.floor(i * daySpacing);
      const adjustedOffset = Math.min(dayOffset, availableDaysForWork - (workingDaysNeeded - i));
      workingDays.push(adjustedOffset);
    }
    
    // Distribute tasks across working days, respecting daily time limits
    const phases = Object.keys(phaseGroups).sort();
    let currentWorkingDayIndex = 0;
    let currentDayMinutesUsed = 0;
    
    phases.forEach(phaseId => {
      const phaseTasks = phaseGroups[phaseId];
      
      phaseTasks.forEach((subtask) => {
        // Check if we need to move to the next working day
        if (currentDayMinutesUsed + subtask.timeEstimate > dailyMinutes && currentDayMinutesUsed > 0) {
          currentWorkingDayIndex++;
          currentDayMinutesUsed = 0;
        }
        
        // Ensure we don't exceed available working days
        if (currentWorkingDayIndex >= workingDays.length) {
          currentWorkingDayIndex = workingDays.length - 1;
        }
        
        const dayOffset = workingDays[currentWorkingDayIndex];
        const workDate = new Date(today);
        workDate.setDate(today.getDate() + dayOffset);
        
        const formattedDate = workDate.toLocaleDateString('en-US', { 
          day: 'numeric', 
          month: 'short', 
          year: 'numeric' 
        });

        distributedTasks.push({
          id: taskId++,
          title: subtask.title,
          description: subtask.isFirstInStep ? `Part of: ${subtask.stepTitle}` : "",
          stepTitle: subtask.stepTitle,
          date: formattedDate,
          duration: `${subtask.timeEstimate} ${subtask.unit}`,
          originalTaskId: subtask.stepId,
          subtaskId: subtask.id,
          phase: subtask.phase,
          dayOffset: dayOffset,
          workingDay: currentWorkingDayIndex + 1,
          example: subtask.example
        });
        
        currentDayMinutesUsed += subtask.timeEstimate;
      });
    });

    // Add final submission tasks for the target date (last day)
    if (finalStep) {
      const finalDate = new Date(today);
      finalDate.setDate(today.getDate() + (totalAvailableDays - 1));
      
      const finalFormattedDate = finalDate.toLocaleDateString('en-US', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
      });

      finalStep.subtasks.forEach((subtask, index) => {
        distributedTasks.push({
          id: taskId++,
          title: subtask.title,
          description: index === 0 ? `Part of: ${finalStep.title}` : "",
          stepTitle: finalStep.title,
          date: finalFormattedDate,
          duration: `${subtask.timeEstimate} ${subtask.unit}`,
          originalTaskId: finalStep.id,
          subtaskId: subtask.id,
          phase: finalStep.phase,
          dayOffset: totalAvailableDays - 1,
          workingDay: workingDaysNeeded + 1,
          example: subtask.example
        });
      });
    }

    return distributedTasks;
  };

  const [tasks, setTasks] = useState(() => generatePersonalizedTasks());

  const calculateTotalHours = () => {
    if (selectedGoal.toLowerCase().includes('research paper') || selectedGoal.toLowerCase().includes('write a paper')) {
      // For research papers, sum up all subtask minutes and convert to hours
      const totalMinutes = researchPaperTemplate.reduce((sum, step) => {
        return sum + step.subtasks.reduce((stepSum, subtask) => {
          return stepSum + subtask.timeEstimate;
        }, 0);
      }, 0);
      return Math.round(totalMinutes / 60 * 10) / 10; // Round to 1 decimal place
    } else {
      // For other goals, sum up the task durations
      return tasks.reduce((sum, task) => {
        const timeStr = task.duration.replace(/\D/g, '');
        return sum + parseInt(timeStr || 0);
      }, 0);
    }
  };

  const formatTargetDate = (dateString) => {
    if (!dateString) return 'Due date';
    
    // Handle both ISO format (YYYY-MM-DD) and already formatted dates
    if (dateString.includes('-') && dateString.length === 10) {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
      });
    }
    
    // Already formatted, return as is
    return dateString;
  };

  const handleDeleteTask = (taskId) => {
    // This function is kept for backward compatibility but redirects to the confirmation modal
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      handleDeleteClick(task);
    }
  };

  const handleAddTask = () => {
    const newTask = {
      id: Date.now(),
      title: "New Task",
      description: "Add your task description here",
      date: formatTargetDate(targetDate),
      duration: "1 hrs"
    };
    setTasks([...tasks, newTask]);
  };

  const togglePhase = (phaseId) => {
    const newExpanded = new Set(expandedPhases);
    if (newExpanded.has(phaseId)) {
      newExpanded.delete(phaseId);
    } else {
      newExpanded.add(phaseId);
    }
    setExpandedPhases(newExpanded);
  };

  const toggleStep = (stepId) => {
    const newExpanded = new Set(expandedSteps);
    if (expandedSteps.has(stepId)) {
      newExpanded.delete(stepId);
    } else {
      newExpanded.add(stepId);
    }
    setExpandedSteps(newExpanded);
  };

  const handleEditGoal = () => {
    setIsEditingGoal(true);
    setEditedGoal(selectedGoal);
  };

  const handleSaveGoal = () => {
    if (editedGoal.trim() && editedGoal !== selectedGoal && onGoalUpdate) {
      saveStateToHistory(); // Save state before goal change
      onGoalUpdate(editedGoal.trim());
    }
    setIsEditingGoal(false);
  };

  const handleCancelEdit = () => {
    setEditedGoal(selectedGoal);
    setIsEditingGoal(false);
  };

  const handleGoalKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSaveGoal();
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };



  const handleEditPhaseName = (phaseId, currentName) => {
    setEditingPhase(phaseId);
    setEditedPhaseNames(prev => ({
      ...prev,
      [phaseId]: editedPhaseNames[phaseId] || currentName
    }));
  };

  const handleSavePhaseName = (phaseId) => {
    // Phase name is saved in local state, could be persisted to backend
    saveStateToHistory(); // Save state before phase name change
    setEditingPhase(null);
  };

  const handleCancelPhaseEdit = (phaseId, originalName) => {
    setEditedPhaseNames(prev => ({
      ...prev,
      [phaseId]: originalName
    }));
    setEditingPhase(null);
  };

  const handlePhaseNameKeyPress = (e, phaseId, originalName) => {
    if (e.key === 'Enter') {
      handleSavePhaseName(phaseId);
    } else if (e.key === 'Escape') {
      handleCancelPhaseEdit(phaseId, originalName);
    }
  };

  const getPhaseDisplayName = (phase) => {
    return editedPhaseNames[phase.id] || phase.name;
  };

  // Delete confirmation handlers
  const handleDeleteClick = (task) => {
    setTaskToDelete(task);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (taskToDelete) {
      saveStateToHistory(); // Save state before deletion
      setTasks(tasks.filter(task => task.id !== taskToDelete.id));
      setShowDeleteModal(false);
      setTaskToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setTaskToDelete(null);
  };

  // Task editing handlers
  const handleTaskEdit = (task) => {
    setTaskEditData({
      id: task.id,
      title: task.title,
      description: task.description || '',
      date: task.date,
      duration: task.duration,
      timeEstimate: extractTimeEstimate(task.duration),
      unit: extractTimeUnit(task.duration)
    });
    setShowTaskEditModal(true);
  };

  const extractTimeEstimate = (durationString) => {
    const match = durationString.match(/(\d+)/);
    return match ? parseInt(match[1]) : 30;
  };

  const extractTimeUnit = (durationString) => {
    if (durationString.includes('hour')) return 'hours';
    if (durationString.includes('min')) return 'min';
    return 'min';
  };

  const convertToDateInputValue = (dateString) => {
    try {
      // Handle different date formats
      let date;
      if (dateString.includes(',')) {
        // Format like "Dec 15, 2024"
        date = new Date(dateString);
      } else {
        // Other formats, try to parse
        date = new Date(dateString);
      }
      
      if (isNaN(date.getTime())) {
        return '';
      }
      
      return date.toISOString().split('T')[0];
    } catch (error) {
      return '';
    }
  };

  const saveTaskEdit = () => {
    if (taskEditData.title.trim()) {
      saveStateToHistory(); // Save state before editing
      const updatedDuration = `${taskEditData.timeEstimate} ${taskEditData.unit}`;
      
      setTasks(tasks.map(task => 
        task.id === taskEditData.id 
          ? { 
              ...task, 
              title: taskEditData.title, 
              description: taskEditData.description,
              date: taskEditData.date,
              duration: updatedDuration
            }
          : task
      ));
    }
    setShowTaskEditModal(false);
    setTaskEditData({});
  };

  const cancelTaskEdit = () => {
    setShowTaskEditModal(false);
    setTaskEditData({});
  };

  const handleTaskKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      saveTaskEdit();
    } else if (e.key === 'Escape') {
      cancelTaskEdit();
    }
  };

  // Drag and drop handlers
  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragEnter = (e, task) => {
    e.preventDefault();
    setDragOverTask(task);
  };

  const handleDragLeave = (e) => {
    // Only clear if we're actually leaving the task area
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setDragOverTask(null);
    }
  };

  const handleDrop = (e, targetTask) => {
    e.preventDefault();
    if (draggedTask && targetTask && draggedTask.id !== targetTask.id) {
      saveStateToHistory(); // Save state before reordering
      const newTasks = [...tasks];
      const dragIndex = newTasks.findIndex(task => task.id === draggedTask.id);
      const dropIndex = newTasks.findIndex(task => task.id === targetTask.id);
      
      // Remove dragged task and insert at new position
      const [draggedItem] = newTasks.splice(dragIndex, 1);
      newTasks.splice(dropIndex, 0, draggedItem);
      
      setTasks(newTasks);
    }
    setDraggedTask(null);
    setDragOverTask(null);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
    setDragOverTask(null);
  };

  // Example modal handlers
  const showExample = (task) => {
    if (task.example) {
      setCurrentExample({
        title: task.title,
        example: task.example
      });
      setShowExampleModal(true);
    }
  };

  const closeExampleModal = () => {
    setShowExampleModal(false);
    setCurrentExample(null);
  };

  // Calendar handlers
  const handleCalendarClick = () => {
    setShowCalendar(true);
  };

  const handleCalendarClose = () => {
    setShowCalendar(false);
  };

  const handleDateClick = (date, tasksForDate) => {
    setSelectedDate(date);
    setSelectedDateTasks(tasksForDate);
    setShowTaskDetailModal(true);
  };

  const handleTaskDetailClose = () => {
    setShowTaskDetailModal(false);
    setSelectedDateTasks([]);
    setSelectedDate('');
  };

  // Undo/Redo functionality
  const saveStateToHistory = () => {
    const currentState = {
      tasks: [...tasks],
      editedGoal: selectedGoal,
      editedPhaseNames: { ...editedPhaseNames },
      expandedSteps: new Set(expandedSteps)
    };
    
    setUndoHistory(prev => {
      const newHistory = [...prev, currentState];
      // Keep only last 25 states
      return newHistory.slice(-25);
    });
    
    // Clear redo history when new action is performed
    setRedoHistory([]);
    setHasChanges(true);
  };

  const undo = () => {
    if (undoHistory.length === 0) return;
    
    const currentState = {
      tasks: [...tasks],
      editedGoal: selectedGoal,
      editedPhaseNames: { ...editedPhaseNames },
      expandedSteps: new Set(expandedSteps)
    };
    
    const previousState = undoHistory[undoHistory.length - 1];
    
    // Add current state to redo history
    setRedoHistory(prev => [...prev, currentState]);
    
    // Remove last state from undo history
    setUndoHistory(prev => prev.slice(0, -1));
    
    // Restore previous state
    setTasks(previousState.tasks);
    if (previousState.editedGoal !== selectedGoal) {
      onGoalUpdate(previousState.editedGoal);
    }
    setEditedPhaseNames(previousState.editedPhaseNames);
    setExpandedSteps(previousState.expandedSteps || new Set());
    
    // Check if we still have changes
    setHasChanges(undoHistory.length > 1);
  };

  const redo = () => {
    if (redoHistory.length === 0) return;
    
    const currentState = {
      tasks: [...tasks],
      editedGoal: selectedGoal,
      editedPhaseNames: { ...editedPhaseNames },
      expandedSteps: new Set(expandedSteps)
    };
    
    const nextState = redoHistory[redoHistory.length - 1];
    
    // Add current state back to undo history
    setUndoHistory(prev => [...prev, currentState]);
    
    // Remove last state from redo history
    setRedoHistory(prev => prev.slice(0, -1));
    
    // Restore next state
    setTasks(nextState.tasks);
    if (nextState.editedGoal !== selectedGoal) {
      onGoalUpdate(nextState.editedGoal);
    }
    setEditedPhaseNames(nextState.editedPhaseNames);
    setExpandedSteps(nextState.expandedSteps || new Set());
    
    setHasChanges(true);
  };

  // Check if any modals are open
  const hasOpenModal = showDeleteModal || showTaskEditModal || showExampleModal || showCalendar || showTaskDetailModal;

  // Calculate dynamic scheduling options
  const getSchedulingText = () => {
    const totalHours = calculateTotalHours();
    const userDailyHours = selectedHours;
    const totalDaysAvailable = numberOfDays;
    
    // Calculate working days needed
    const workingDaysNeeded = Math.ceil(totalHours / userDailyHours);
    const daySpacing = Math.floor(totalDaysAvailable / workingDaysNeeded);
    
    let scheduleText = `You'll work ${workingDaysNeeded} days total, spending ${userDailyHours} hour${userDailyHours !== 1 ? 's' : ''} each working day.`;
    
    if (daySpacing > 1) {
      scheduleText += ` Working days are spaced roughly every ${daySpacing} day${daySpacing !== 1 ? 's' : ''} until your deadline.`;
    } else {
      scheduleText += ` You'll work on consecutive days to meet your deadline.`;
    }
    
    return scheduleText;
  };

  return (
    <div className="screen plan-summary">
      <div className="back-button" onClick={onBack}>
        <span>← Back</span>
      </div>
      
      <div className="screen-content">
        <div className="plan-header">
          {isEditingGoal ? (
            <div className="goal-edit-container">
              <input
                type="text"
                value={editedGoal}
                onChange={(e) => setEditedGoal(e.target.value)}
                onKeyDown={handleGoalKeyPress}
                onBlur={handleSaveGoal}
                className="goal-edit-input"
                autoFocus
                maxLength={100}
              />
              <div className="edit-actions">
                <button onClick={handleSaveGoal} className="save-btn">✓</button>
                <button onClick={handleCancelEdit} className="cancel-btn">✕</button>
              </div>
            </div>
          ) : (
            <>
          <h1>{selectedGoal}</h1>
              <div className="header-actions">
                <button 
                  onClick={handleCalendarClick} 
                  className="calendar-icon-btn"
                  title="View Calendar"
                >
                  <Calendar size={20} />
                </button>
                <div className="edit-icon" onClick={handleEditGoal}>✏️</div>
              </div>
            </>
          )}
        </div>
        <p className="subtitle">Review and edit your goals anytime to stay on track.</p>
        
        <div className="date-range">
          <span className="calendar-icon">📅</span>
          <span>Today → {formatTargetDate(targetDate)}</span>
        </div>
        
        <div className="planner-section">
          <div className="planner-header">
            <h3>Step by step planner</h3>
            <div className="total-hours">
              <span className="clock-icon">🕐</span>
              <span>{calculateTotalHours()} Hours</span>
            </div>
          </div>
          <p className="dedication-text">{getSchedulingText()}</p>
        </div>
        
        {selectedGoal.toLowerCase().includes('research paper') || selectedGoal.toLowerCase().includes('write a paper') ? (
          // Phase-organized view for research papers
          researchPaperPhases.map((phase) => {
            const phaseTasks = tasks.filter(task => {
              const originalTask = researchPaperTemplate.find(t => t.id === task.originalTaskId);
              return originalTask && originalTask.phase === phase.id;
            });

            if (phaseTasks.length === 0) return null;

            const isExpanded = expandedPhases.has(phase.id);
            const phaseMinutes = phaseTasks.reduce((sum, task) => {
              const timeStr = task.duration.replace(/\D/g, '');
              const unit = task.duration.includes('min') ? 1 : 60; // 1 for minutes, 60 for hours
              return sum + (parseInt(timeStr || 0) * unit);
            }, 0);
            const phaseHours = Math.round(phaseMinutes / 60 * 10) / 10;

            return (
              <div key={phase.id} className="quick-wins-section">
                <div className="quick-wins-header">
                  <div className="quick-wins-badge" style={{ backgroundColor: phase.color }}>
                    <span className="badge-icon">📋</span>
                    {editingPhase === phase.id ? (
                      <div className="phase-name-edit-container">
                        <input
                          type="text"
                          value={editedPhaseNames[phase.id] || phase.name}
                          onChange={(e) => setEditedPhaseNames(prev => ({
                            ...prev,
                            [phase.id]: e.target.value
                          }))}
                          onKeyDown={(e) => handlePhaseNameKeyPress(e, phase.id, phase.name)}
                          onBlur={() => handleSavePhaseName(phase.id)}
                          className="phase-name-input"
                          autoFocus
                          maxLength={50}
                        />
                        <div className="phase-edit-actions">
                          <button onClick={() => handleSavePhaseName(phase.id)} className="phase-save-btn">✓</button>
                          <button onClick={() => handleCancelPhaseEdit(phase.id, phase.name)} className="phase-cancel-btn">✕</button>
                        </div>
                      </div>
                    ) : (
                      <span 
                        className="phase-name-display"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditPhaseName(phase.id, getPhaseDisplayName(phase));
                        }}
                      >
                        {getPhaseDisplayName(phase)}
                      </span>
                    )}
                    <span className="phase-stats-badge">{phaseHours}h • {phaseTasks.length} tasks</span>
                  </div>
                  <span 
                    className={`expand-icon ${isExpanded ? 'expanded' : ''}`}
                    onClick={() => togglePhase(phase.id)}
                  >^</span>
        </div>
        
                {isExpanded && (
                  <div className="tasks-list phase-tasks-container" style={{ '--phase-bg': phase.color }}>
                    <div className="phase-description-card">
                      <p>{phase.description}</p>
                    </div>
                    {(() => {
                      // Group tasks by step
                      const tasksByStep = {};
                      phaseTasks.forEach(task => {
                        const stepTitle = task.stepTitle || 'Other Tasks';
                        if (!tasksByStep[stepTitle]) {
                          tasksByStep[stepTitle] = [];
                        }
                        tasksByStep[stepTitle].push(task);
                      });

                      return Object.entries(tasksByStep).map(([stepTitle, stepTasks]) => {
                        const stepId = stepTasks[0]?.originalTaskId || stepTitle;
                        const isStepExpanded = expandedSteps.has(stepId);
                        
                        return (
                        <div key={stepTitle} className="step-group">
                          <div 
                            className="step-header clickable" 
                            onClick={() => toggleStep(stepId)}
                          >
                            <div className="step-title-container">
                              <span className="expand-icon">{isStepExpanded ? '▼' : '▶'}</span>
                              <h5 className="step-title">{stepTitle}</h5>
                            </div>
                            <span className="step-count">{stepTasks.length} subtasks</span>
                          </div>
                          <div className={`step-subtasks ${!isStepExpanded ? 'collapsed' : ''}`}>
                            {stepTasks.map((task) => (
                              <div 
                                key={task.id} 
                                className={`subtask-item ${draggedTask?.id === task.id ? 'dragging' : ''} ${dragOverTask?.id === task.id ? 'drag-over' : ''}`}
                                draggable
                                onDragStart={(e) => handleDragStart(e, task)}
                                onDragOver={handleDragOver}
                                onDragEnter={(e) => handleDragEnter(e, task)}
                                onDragLeave={handleDragLeave}
                                onDrop={(e) => handleDrop(e, task)}
                                onDragEnd={handleDragEnd}
                                onClick={() => handleTaskEdit(task)}
                              >
                                <div className="subtask-content">
                                  {task.example && (
                                    <span className="info-icon" onClick={(e) => {
                                      e.stopPropagation();
                                      showExample(task);
                                    }}>
                                      <Info size={12} />
                                    </span>
                                  )}
                                  
                                  <div className="subtask-header">
                                    <span className="drag-handle">⋮⋮</span>
                                    <h6 className="subtask-title">{task.title}</h6>
        </div>
        
                                  <div className="subtask-meta">
                                    <div className="meta-left">
                                      <span className="task-date">{task.date}</span>
                                      <span className="subtask-duration">{task.duration}</span>
                                    </div>
                                    <span className="delete-icon" onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteClick(task);
                                    }}>
                                      <Trash2 size={11} />
                                    </span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                        );
                      });
                    })()}
                    
                    <button className="add-task-button" onClick={handleAddTask}>
                      + Add task
                    </button>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          // Regular "Quick Wins" view for other goals
        <div className="quick-wins-section">
            <div className="quick-wins-header" onClick={() => togglePhase(1)}>
            <div className="quick-wins-badge">
              <span className="badge-icon">🔴</span>
              <span>Quick Wins</span>
              <span className="edit-icon">✏️</span>
            </div>
              <span className={`expand-icon ${expandedPhases.has(1) ? 'expanded' : ''}`}>^</span>
          </div>
          
            {expandedPhases.has(1) && (
            <div className="tasks-list">
                {tasks.map((task) => {
                  return (
                    <div 
                      key={task.id} 
                      className={`task-item ${draggedTask?.id === task.id ? 'dragging' : ''} ${dragOverTask?.id === task.id ? 'drag-over' : ''}`}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task)}
                      onDragOver={handleDragOver}
                      onDragEnter={(e) => handleDragEnter(e, task)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, task)}
                      onDragEnd={handleDragEnd}
                      onClick={() => handleTaskEdit(task)}
                    >
                  <div className="task-content">
                    <div className="task-header">
                      <span className="drag-handle">⋮⋮</span>
                          
                          <h4 className="task-title">{task.title}</h4>
                          
                          <span className="delete-icon" onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteClick(task);
                          }}>🗑️</span>
                    </div>
                                                
                    <p className="task-description">{task.description}</p>
                        {task.example && (
                          <div className="task-example">
                            <span className="example-label">Example:</span> <span className="example-text">{task.example}</span>
                          </div>
                        )}
                    <div className="task-meta">
                      <span className="task-date">📅 {task.date}</span>
                      <span className="task-duration">🕐 {task.duration}</span>
                    </div>
                  </div>
                </div>
                  );
                })}
              
              <button className="add-task-button" onClick={handleAddTask}>
                + Add task
              </button>
            </div>
          )}
        </div>
        )}
        
        <button 
          className="finalize-button active"
          onClick={() => onFinalize && onFinalize(tasks)}
        >
          Finalize plan
        </button>
      </div>

      {/* Task Edit Modal */}
      {showTaskEditModal && taskEditData && (
        <div className="modal-overlay" onClick={cancelTaskEdit}>
          <div className="task-edit-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>✏️ Edit Task</h3>
              <button className="close-modal" onClick={cancelTaskEdit}>✕</button>
            </div>
            
            <div className="modal-content">
              <div className="edit-field">
                <label htmlFor="task-title">Task Title</label>
                <input
                  id="task-title"
                  type="text"
                  value={taskEditData.title || ''}
                  onChange={(e) => setTaskEditData({...taskEditData, title: e.target.value})}
                  className="edit-input"
                  placeholder="Enter task title..."
                />
              </div>

              <div className="edit-field">
                <label htmlFor="task-description">Description</label>
                <textarea
                  id="task-description"
                  value={taskEditData.description || ''}
                  onChange={(e) => setTaskEditData({...taskEditData, description: e.target.value})}
                  className="edit-textarea"
                  placeholder="Enter task description..."
                  rows="3"
                />
              </div>

              <div className="edit-row">
                <div className="edit-field">
                  <label htmlFor="task-date">Due Date</label>
                  <input
                    id="task-date"
                    type="date"
                    value={taskEditData.date ? convertToDateInputValue(taskEditData.date) : ''}
                    onChange={(e) => {
                      if (e.target.value) {
                        const date = new Date(e.target.value);
                        const formattedDate = date.toLocaleDateString('en-US', { 
                          day: 'numeric', 
                          month: 'short', 
                          year: 'numeric' 
                        });
                        setTaskEditData({...taskEditData, date: formattedDate});
                      }
                    }}
                    className="edit-input"
                  />
                </div>

                <div className="edit-field">
                  <label htmlFor="task-duration">Time Estimate</label>
                  <div className="duration-input">
                    <input
                      id="task-duration"
                      type="number"
                      value={taskEditData.timeEstimate || ''}
                      onChange={(e) => setTaskEditData({...taskEditData, timeEstimate: parseInt(e.target.value) || 0})}
                      className="edit-input duration-number"
                      min="1"
                      max="480"
                    />
                    <select
                      value={taskEditData.unit || 'min'}
                      onChange={(e) => setTaskEditData({...taskEditData, unit: e.target.value})}
                      className="edit-input duration-unit"
                    >
                      <option value="min">minutes</option>
                      <option value="hours">hours</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="modal-actions">
              <button 
                className="save-task-button"
                onClick={saveTaskEdit}
                disabled={!taskEditData.title?.trim()}
              >
                Save Changes
              </button>
              <button 
                className="cancel-button"
                onClick={cancelTaskEdit}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && taskToDelete && (
        <div className="modal-overlay" onClick={cancelDelete}>
          <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>🗑️ Delete Task</h3>
              <button className="close-modal" onClick={cancelDelete}>✕</button>
            </div>
            
            <div className="modal-content">
              <p className="modal-message">
                Are you sure you want to delete <strong>"{taskToDelete.title}"</strong>?
              </p>
              <p className="warning-text">This action cannot be undone.</p>
            </div>
            
            <div className="modal-actions">
              <button 
                className="delete-confirm-button"
                onClick={confirmDelete}
              >
                Delete
              </button>
              <button 
                className="cancel-button"
                onClick={cancelDelete}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Example Modal */}
      {showExampleModal && currentExample && (
        <div className="modal-overlay" onClick={closeExampleModal}>
          <div className="example-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>💡 Task Example</h3>
              <button className="close-modal" onClick={closeExampleModal}>✕</button>
            </div>
            
            <div className="modal-content">
              <h4 className="example-task-title">{currentExample.title}</h4>
              <div className="example-content">
                <p>{currentExample.example}</p>
              </div>
            </div>
            
            <div className="modal-actions">
              <button 
                className="got-it-button"
                onClick={closeExampleModal}
              >
                Got it!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Undo/Redo Buttons */}
      {hasChanges && !hasOpenModal && (
        <div className="floating-undo-container">
          <button 
            className={`floating-undo-btn ${undoHistory.length === 0 ? 'disabled' : ''}`}
            onClick={undo}
            disabled={undoHistory.length === 0}
            title="Undo"
          >
            ↺
          </button>
          <button 
            className={`floating-redo-btn ${redoHistory.length === 0 ? 'disabled' : ''}`}
            onClick={redo}
            disabled={redoHistory.length === 0}
            title="Redo"
          >
            ↻
          </button>
        </div>
      )}

      {/* Calendar Modal */}
      <TaskCalendar
        tasks={tasks}
        isOpen={showCalendar}
        onClose={handleCalendarClose}
        onDateClick={handleDateClick}
      />

      {/* Task Detail Modal */}
      <TaskDetailModal
        isOpen={showTaskDetailModal}
        onClose={handleTaskDetailClose}
        date={selectedDate}
        tasks={selectedDateTasks}
      />

    </div>
  );
}

export default PlanSummary;