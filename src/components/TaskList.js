import React, { useState, useEffect } from 'react';
import { Info, Calendar, Trash2 } from 'react-feather';
import { researchPaperPhases, researchPaperTemplate } from '../data';
import TaskCalendar from './Calendar';
import TaskDetailModal from './TaskDetailModal';

function TaskList({ tasks, selectedGoal, startDate, endDate, onBack, onDateChange }) {
  const [completedTasks, setCompletedTasks] = useState(new Set());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDays, setSelectedDays] = useState(new Set()); // No default selection
  const [animatingDates, setAnimatingDates] = useState(new Set());
  const [removingDates, setRemovingDates] = useState(new Set());
  const [localStartDate, setLocalStartDate] = useState(startDate);
  const [localEndDate, setLocalEndDate] = useState(endDate);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animatedStartDate, setAnimatedStartDate] = useState(startDate);
  const [animatedEndDate, setAnimatedEndDate] = useState(endDate);
  const [animatedDays, setAnimatedDays] = useState(() => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const timeDiff = end.getTime() - start.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  });
  const [showExampleModal, setShowExampleModal] = useState(false);
  const [currentExample, setCurrentExample] = useState(null);
  const [expandedExamples, setExpandedExamples] = useState(new Set());
  
  // Calendar modal states
  const [showCalendar, setShowCalendar] = useState(false);
  const [showTaskDetailModal, setShowTaskDetailModal] = useState(false);
  const [selectedDateTasks, setSelectedDateTasks] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');

  // Schedule confirmation states
  const [scheduleConfirmed, setScheduleConfirmed] = useState(false);
  const [showDayPicker, setShowDayPicker] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState('');
  const [durationCarouselIndex, setDurationCarouselIndex] = useState(2); // Start at "1.5 hours" (index 2)
  
  // Track individual dates that should be visible
  const [visibleDates, setVisibleDates] = useState(new Set());
  
  // Plan generation state
  const [planGenerated, setPlanGenerated] = useState(false);
  const [generatedTasks, setGeneratedTasks] = useState([]);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  
  // Plan execution state
  const [planStarted, setPlanStarted] = useState(false);
  
  // Animation states
  const [timelineExpanded, setTimelineExpanded] = useState(false);
  const [subgroupsAdded, setSubgroupsAdded] = useState(new Set());
  const [tasksAdded, setTasksAdded] = useState(new Set());
  const [currentSubgroups, setCurrentSubgroups] = useState({});
  const [animationPhase, setAnimationPhase] = useState('idle'); // 'expanding', 'adding-subgroups', 'adding-tasks', 'complete'
  
  // Auto-scroll states
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true);
  const [lastScrollPosition, setLastScrollPosition] = useState(0);
  
  // Task expansion state
  const [expandedTaskId, setExpandedTaskId] = useState(null);
  const [editingField, setEditingField] = useState(null); // {taskId, field}
  const [editingValue, setEditingValue] = useState('');

  // Add new task state
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    date: '',
    duration: '1 hour',
    stepTitle: 'Custom Task',
    notes: ''
  });
  const [isCreatingNewCategory, setIsCreatingNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [selectedCategoryColor, setSelectedCategoryColor] = useState(0);
  const [customCategoryColors, setCustomCategoryColors] = useState({});
  
  // Drag and drop states
  const [draggedTask, setDraggedTask] = useState(null);
  const [dragOverTask, setDragOverTask] = useState(null);
  
  // Undo/Redo state management
  const [undoHistory, setUndoHistory] = useState([]);
  const [redoHistory, setRedoHistory] = useState([]);
  const [hasChanges, setHasChanges] = useState(false);
  
  // Delete functionality
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  
  // Streaming text animation states
  const [streamingText, setStreamingText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  
  // Streaming messages
  const streamingMessages = [
    "breaking the work up into stages",
    "accounting for day and time preferences", 
    "creating actionable tasks"
  ];

  // Duration options for carousel
  const durationOptions = [
    '15 min', '30 min', '45 min', '1 hour', '1.25 hours', 
    '1.5 hours', '1.75 hours', '2 hours', '2.25 hours', 
    '2.5 hours', '3 hours', '3.5 hours', '4 hours', '4+ hours'
  ];

  // Convert duration string to minutes
  const durationToMinutes = (duration) => {
    if (!duration) return 0;
    
    const durationStr = duration.toLowerCase();
    
    if (durationStr.includes('min')) {
      return parseInt(durationStr);
    } else if (durationStr.includes('hour')) {
      const hours = parseFloat(durationStr);
      return hours * 60;
    } else if (durationStr === 'final milestone') {
      return 0; // Final submission doesn't count toward daily time
    }
    
    // Fallback parsing
    return 0;
  };

  // Calculate daily time usage and remaining time
  const calculateDailyTimeUsage = (dateString) => {
    // Get daily time allocation in minutes
    let dailyMinutes = 0;
    if (selectedDuration === '15 min') dailyMinutes = 15;
    else if (selectedDuration === '30 min') dailyMinutes = 30;
    else if (selectedDuration === '45 min') dailyMinutes = 45;
    else if (selectedDuration === '1 hour') dailyMinutes = 60;
    else if (selectedDuration === '1.25 hours') dailyMinutes = 75;
    else if (selectedDuration === '1.5 hours') dailyMinutes = 90;
    else if (selectedDuration === '1.75 hours') dailyMinutes = 105;
    else if (selectedDuration === '2 hours') dailyMinutes = 120;
    else if (selectedDuration === '2.25 hours') dailyMinutes = 135;
    else if (selectedDuration === '2.5 hours') dailyMinutes = 150;
    else if (selectedDuration === '3 hours') dailyMinutes = 180;
    else if (selectedDuration === '3.5 hours') dailyMinutes = 210;
    else if (selectedDuration === '4 hours') dailyMinutes = 240;
    else if (selectedDuration === '4+ hours') dailyMinutes = 270;
    
    // Calculate used time for this date
    const tasksOnDate = generatedTasks.filter(task => {
      const taskDateString = task.dateObj.toISOString().split('T')[0];
      return taskDateString === dateString && !task.isSubmission;
    });
    
    const usedMinutes = tasksOnDate.reduce((total, task) => {
      return total + durationToMinutes(task.duration);
    }, 0);
    
    const remainingMinutes = Math.max(0, dailyMinutes - usedMinutes);
    
    return {
      dailyMinutes,
      usedMinutes,
      remainingMinutes,
      hasRemainingTime: remainingMinutes > 0
    };
  };

  // Format remaining time for display
  const formatRemainingTime = (minutes) => {
    if (minutes < 60) {
      return `${minutes} min${minutes !== 1 ? 's' : ''}`;
    } else {
      const hours = Math.floor(minutes / 60);
      const remainingMins = minutes % 60;
      if (remainingMins === 0) {
        return `${hours} hour${hours !== 1 ? 's' : ''}`;
      } else {
        return `${hours}h ${remainingMins}m`;
      }
    }
  };

  // Convert remaining minutes to dropdown-compatible duration format
  const convertToDropdownDuration = (minutes) => {
    // Map common values to exact dropdown options
    const durationMap = {
      15: '15 min',
      30: '30 min',
      45: '45 min',
      60: '1 hour',
      75: '1.25 hours',
      90: '1.5 hours',
      105: '1.75 hours',
      120: '2 hours',
      150: '2.5 hours',
      180: '3 hours',
      210: '3.5 hours',
      240: '4 hours'
    };

    // Return exact match if available
    if (durationMap[minutes]) {
      return durationMap[minutes];
    }

    // Find closest match for odd values
    if (minutes < 60) {
      // For minutes, round to nearest 15-minute increment
      const rounded = Math.round(minutes / 15) * 15;
      return durationMap[Math.max(15, Math.min(45, rounded))] || '30 min';
    } else {
      // For hours, find closest match
      const hours = minutes / 60;
      if (hours <= 1.125) return '1 hour';
      else if (hours <= 1.375) return '1.25 hours';
      else if (hours <= 1.625) return '1.5 hours';
      else if (hours <= 1.875) return '1.75 hours';
      else if (hours <= 2.25) return '2 hours';
      else if (hours <= 2.75) return '2.5 hours';
      else if (hours <= 3.25) return '3 hours';
      else if (hours <= 3.75) return '3.5 hours';
      else return '4 hours';
    }
  };

  // Get unique categories from existing tasks
  const getExistingCategories = () => {
    const categories = new Set();
    
    // Add categories from generated tasks
    generatedTasks.forEach(task => {
      if (task.stepTitle && task.stepTitle !== 'Final Submission') {
        categories.add(task.stepTitle);
      }
    });
    
    // Add any custom categories that have been created (even if no tasks use them yet)
    Object.keys(customCategoryColors).forEach(categoryName => {
      categories.add(categoryName);
    });
    
    // For custom goals, ensure "Planning and organization" is always available
    const isWritePaperGoal = selectedGoal === 'Write a paper';
    if (!isWritePaperGoal) {
      categories.add('Planning and organization');
    }
    
    // Convert to sorted array
    return Array.from(categories).sort();
  };

  // 8 color options for custom categories
  const categoryColorOptions = [
    { bg: 'rgba(52, 152, 219, 0.1)', text: '#3498db', border: '#3498db' },     // Blue
    { bg: 'rgba(46, 204, 113, 0.1)', text: '#2ecc71', border: '#2ecc71' },     // Green
    { bg: 'rgba(241, 196, 15, 0.1)', text: '#f1c40f', border: '#f39c12' },     // Yellow/Orange
    { bg: 'rgba(231, 76, 60, 0.1)', text: '#e74c3c', border: '#e74c3c' },      // Red
    { bg: 'rgba(155, 89, 182, 0.1)', text: '#9b59b6', border: '#9b59b6' },     // Purple
    { bg: 'rgba(52, 73, 94, 0.1)', text: '#34495e', border: '#34495e' },       // Dark Gray
    { bg: 'rgba(230, 126, 34, 0.1)', text: '#e67e22', border: '#e67e22' },     // Orange
    { bg: 'rgba(26, 188, 156, 0.1)', text: '#1abc9c', border: '#1abc9c' }      // Turquoise
  ];

  // Get phase color based on step title
  const getPhaseColor = (stepTitle) => {
    if (!stepTitle) return { bg: 'rgba(108, 92, 231, 0.1)', text: '#6c5ce7', border: '#6c5ce7' };
    
    // Check if this is a custom category with assigned color
    if (customCategoryColors[stepTitle] !== undefined) {
      return categoryColorOptions[customCategoryColors[stepTitle]];
    }
    
    // Map step titles to phases using the research paper phases
    const phaseColors = {
      1: categoryColorOptions[0], // Blue
      2: categoryColorOptions[1], // Green  
      3: categoryColorOptions[2], // Yellow/Orange
      4: categoryColorOptions[3]  // Red
    };
    
    // Define step title to phase mapping
    const stepToPhase = {
      'Planning and organization': 1,
      'Choose Your Topic': 1,
      'Preliminary Research': 2,
      'Refine Topic & Thesis': 2,
      'Create a Detailed Outline': 3,
      'Write the Introduction': 3,
      'Write the Body Paragraphs': 3,
      'Address Counterarguments': 3,
      'Write the Conclusion': 3,
      'Cite Your Sources': 4,
      'Proofread and Revise': 4,
      'Final Submission': 4
    };
    
    const phase = stepToPhase[stepTitle] || 1;
    return phaseColors[phase] || phaseColors[1];
  };

  // Handle task click for expansion
  const handleTaskClick = (task) => {
    // If we're currently editing a field, just save and exit edit mode
    if (editingField) {
      handleFieldBlur();
      return;
    }
    
    if (expandedTaskId === task.id) {
      // Collapse if already expanded
      setExpandedTaskId(null);
    } else {
      // Expand this task
      setExpandedTaskId(task.id);
    }
  };

  // Inline editing functions
  const handleFieldClick = (e, task, field) => {
    e.stopPropagation(); // Prevent task card click
    setEditingField({ taskId: task.id, field });
    
    if (field === 'date') {
      // For date, we'll use the display format
      setEditingValue(task.date);
    } else if (field === 'duration') {
      setEditingValue(task.duration);
    } else if (field === 'title') {
      setEditingValue(task.title);
    }
  };

  const handleFieldChange = (e) => {
    setEditingValue(e.target.value);
  };

  const handleFieldSubmit = (e) => {
    e.preventDefault();
    if (!editingField || !editingValue.trim()) return;

    saveStateToHistory(); // Save state before editing

    const updatedTasks = generatedTasks.map(task => {
      if (task.id === editingField.taskId) {
        if (editingField.field === 'date') {
          return { ...task, date: editingValue.trim() };
        } else if (editingField.field === 'duration') {
          return { ...task, duration: editingValue.trim() };
        } else if (editingField.field === 'title') {
          return { ...task, title: editingValue.trim() };
        }
      }
      return task;
    });

    setGeneratedTasks(updatedTasks);
    setEditingField(null);
    setEditingValue('');
  };

  const handleFieldBlur = () => {
    handleFieldSubmit({ preventDefault: () => {} });
  };

  // Add click outside handler for editing
  useEffect(() => {
    const handleClickOutside = (event) => {
      // If we're editing and clicked outside the editing field
      if (editingField && !event.target.closest('.inline-edit-input')) {
        handleFieldBlur();
      }
    };

    if (editingField) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [editingField]);

  const handleFieldKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleFieldSubmit(e);
    } else if (e.key === 'Escape') {
      setEditingField(null);
      setEditingValue('');
    }
  };

  // Drag and drop handlers (using working implementation from PlanSummary.js)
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
      
      const newTasks = [...generatedTasks];
      const dragIndex = newTasks.findIndex(task => task.id === draggedTask.id);
      const dropIndex = newTasks.findIndex(task => task.id === targetTask.id);
      
      // Remove dragged task and insert at new position
      const [draggedItem] = newTasks.splice(dragIndex, 1);
      newTasks.splice(dropIndex, 0, draggedItem);
      
      setGeneratedTasks(newTasks);
    }
    setDraggedTask(null);
    setDragOverTask(null);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
    setDragOverTask(null);
  };

  // Undo/Redo functionality
  const saveStateToHistory = () => {
    const currentState = {
      tasks: [...generatedTasks],
      expandedTaskId: expandedTaskId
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
      tasks: [...generatedTasks],
      expandedTaskId: expandedTaskId
    };
    
    const previousState = undoHistory[undoHistory.length - 1];
    
    // Add current state to redo history
    setRedoHistory(prev => [...prev, currentState]);
    
    // Remove last state from undo history
    setUndoHistory(prev => prev.slice(0, -1));
    
    // Restore previous state
    setGeneratedTasks(previousState.tasks);
    setExpandedTaskId(previousState.expandedTaskId);
    
    // Check if we still have changes
    setHasChanges(undoHistory.length > 1);
  };

  const redo = () => {
    if (redoHistory.length === 0) return;
    
    const currentState = {
      tasks: [...generatedTasks],
      expandedTaskId: expandedTaskId
    };
    
    const nextState = redoHistory[redoHistory.length - 1];
    
    // Add current state back to undo history
    setUndoHistory(prev => [...prev, currentState]);
    
    // Remove last state from redo history
    setRedoHistory(prev => prev.slice(0, -1));
    
    // Restore next state
    setGeneratedTasks(nextState.tasks);
    setExpandedTaskId(nextState.expandedTaskId);
    
    setHasChanges(true);
  };

  // Delete confirmation handlers
  const handleDeleteClick = (task) => {
    setTaskToDelete(task);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (taskToDelete) {
      saveStateToHistory(); // Save state before deletion
      setGeneratedTasks(generatedTasks.filter(task => task.id !== taskToDelete.id));
      setShowDeleteModal(false);
      setTaskToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setTaskToDelete(null);
  };

  // Add new task functions
  const openAddTaskModal = () => {
    setNewTask({
      title: '',
      date: '',
      duration: '1 hour',
      stepTitle: 'Custom Task'
    });
    setShowAddTaskModal(true);
  };

  const openAddTaskModalWithDefaults = (dateOrWorkingDates, remainingMinutes = null) => {
    let targetDate, defaultDuration, defaultTitle, defaultNotes, defaultCategory;
    
    if (typeof dateOrWorkingDates === 'string') {
      // Called from remaining time card with specific date and time
      targetDate = dateOrWorkingDates;
      defaultDuration = convertToDropdownDuration(remainingMinutes);
      defaultTitle = '';
      defaultNotes = '';
      defaultCategory = 'Custom Task';
    } else {
      // Called from plan generation with working dates array (original behavior)
      const workingDates = dateOrWorkingDates;
      const firstWorkingDay = workingDates.length > 0 ? workingDates[0] : new Date(startDate);
      targetDate = firstWorkingDay.toISOString().split('T')[0];
      defaultDuration = '15 min';
      defaultTitle = 'Create a plan';
      defaultNotes = 'Break down your goal into specific, actionable tasks. Consider what needs to be done, when, and in what order.';
      defaultCategory = 'Planning and organization';
    }
    
    setNewTask({
      title: defaultTitle,
      date: targetDate,
      duration: defaultDuration,
      stepTitle: defaultCategory,
      notes: defaultNotes
    });
    setShowAddTaskModal(true);
  };

  const closeAddTaskModal = () => {
    setShowAddTaskModal(false);
    setIsCreatingNewCategory(false);
    setNewCategoryName('');
    setSelectedCategoryColor(0);
    setNewTask({
      title: '',
      date: '',
      duration: '1 hour',
      stepTitle: 'Custom Task',
      notes: ''
    });
  };

  const handleNewTaskChange = (field, value) => {
    if (field === 'stepTitle' && value === 'CREATE_NEW') {
      setIsCreatingNewCategory(true);
      setNewCategoryName('');
      return;
    }
    
    setNewTask(prev => ({ ...prev, [field]: value }));
  };

  const handleCreateNewCategory = () => {
    if (newCategoryName.trim()) {
      const categoryName = newCategoryName.trim();
      
      // Store the color mapping for this custom category
      setCustomCategoryColors(prev => ({
        ...prev,
        [categoryName]: selectedCategoryColor
      }));
      
      setNewTask(prev => ({
        ...prev,
        stepTitle: categoryName
      }));
      
      setIsCreatingNewCategory(false);
      setNewCategoryName('');
      setSelectedCategoryColor(0); // Reset to first color
    }
  };

  const handleCancelNewCategory = () => {
    setIsCreatingNewCategory(false);
    setNewCategoryName('');
    setSelectedCategoryColor(0); // Reset to first color
  };

  const addNewTask = () => {
    if (!newTask.title.trim() || !newTask.date) {
      alert('Please fill in both title and date');
      return;
    }

    saveStateToHistory(); // Save state for undo

    const newTaskId = Math.max(...generatedTasks.map(t => t.id), 0) + 1;
    const dateObj = new Date(newTask.date);
    
    const taskToAdd = {
      id: newTaskId,
      title: newTask.title.trim(),
      date: newTask.date,
      dateObj: dateObj,
      duration: newTask.duration,
      stepTitle: newTask.stepTitle,
      example: newTask.notes.trim() || 'Custom task added by user',
      isSubmission: false
    };

    const updatedTasks = [...generatedTasks, taskToAdd].sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime());
    setGeneratedTasks(updatedTasks);
    
    closeAddTaskModal();

    // Auto-scroll to show the new task
    setTimeout(() => {
      const taskElement = document.getElementById(`task-${newTaskId}`);
      if (taskElement) {
        taskElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  // Plan execution functions
  const startPlan = () => {
    console.log('🚀 startPlan called - setting planStarted to true');
    setPlanStarted(true);
    console.log('🚀 planStarted state updated');
  };

  const toggleTaskCompletion = (taskId) => {
    const newCompletedTasks = new Set(completedTasks);
    if (newCompletedTasks.has(taskId)) {
      newCompletedTasks.delete(taskId);
    } else {
      newCompletedTasks.add(taskId);
    }
    setCompletedTasks(newCompletedTasks);
    saveStateToHistory();
  };

  // Helper functions for new task list layout
  const getTodayString = () => {
    return new Date().toISOString().split('T')[0];
  };

  const getTasksForToday = () => {
    const todayString = getTodayString();
    return generatedTasks.filter(task => 
      task.dateObj.toISOString().split('T')[0] === todayString
    );
  };

  const getUpcomingTasks = (limit = 3) => {
    const todayString = getTodayString();
    return generatedTasks
      .filter(task => task.dateObj.toISOString().split('T')[0] > todayString)
      .sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime())
      .slice(0, limit);
  };

  const getTasksByDate = () => {
    const todayString = getTodayString();
    const tasksByDate = {};
    
    generatedTasks
      .filter(task => task.dateObj.toISOString().split('T')[0] > todayString)
      .forEach(task => {
        const dateKey = task.dateObj.toISOString().split('T')[0];
        if (!tasksByDate[dateKey]) {
          tasksByDate[dateKey] = [];
        }
        tasksByDate[dateKey].push(task);
      });
    
    return tasksByDate;
  };

  // Render a remaining time card
  const renderRemainingTimeCard = (dateString, remainingMinutes) => {
    return (
      <div 
        key={`remaining-${dateString}`}
        className="task-card remaining-time-card"
        onClick={() => openAddTaskModalWithDefaults(dateString, remainingMinutes)}
      >
        <div className="task-title remaining-time-title">
          {formatRemainingTime(remainingMinutes)} remaining
        </div>
        <div className="task-description remaining-time-description">
          Add another task
        </div>
      </div>
    );
  };

  // Render a task card
  const renderTaskCard = (task) => {
    const isExpanded = expandedTaskId === task.id;
    const isCompleted = completedTasks.has(task.id);
    
    console.log(`🔘 Rendering task card for "${task.title}":`, {
      taskId: task.id,
      planStarted,
      isCompleted,
      isExpanded,
      completedTasksSet: Array.from(completedTasks)
    });
    
    return (
      <div 
        key={task.id}
        id={`task-${task.id}`}
        className={`task-card simple ${isExpanded ? 'expanded' : ''} ${isCompleted ? 'completed' : ''} ${planStarted ? 'with-completion' : ''} ${draggedTask?.id === task.id ? 'dragging' : ''} ${dragOverTask?.id === task.id ? 'drag-over' : ''}`}
        draggable={true}
        onDragStart={(e) => handleDragStart(e, task)}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDragEnter={(e) => handleDragEnter(e, task)}
        onDragLeave={handleDragLeave}
        onDrop={(e) => handleDrop(e, task)}
        onClick={() => handleTaskClick(task)}
      >
        {(() => {
          console.log(`🎯 Completion circle condition for "${task.title}":`, {
            planStarted,
            shouldShowCircle: planStarted,
            taskId: task.id
          });
          
          if (planStarted) {
            console.log(`✅ Rendering completion circle for "${task.title}"`);
            return (
              <div className="task-completion-circle" onClick={(e) => {
                console.log(`🔘 Completion circle clicked for "${task.title}"`);
                e.stopPropagation();
                toggleTaskCompletion(task.id);
              }}>
                {isCompleted && <span className="completion-checkmark">✓</span>}
              </div>
            );
          } else {
            console.log(`❌ NOT rendering completion circle for "${task.title}" - planStarted is false`);
            return null;
          }
        })()}
        <div className="task-card-header">
          <div className="task-title simple">
            {isExpanded && editingField?.taskId === task.id && editingField?.field === 'title' ? (
              <input
                type="text"
                value={editingValue}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
                onKeyDown={handleFieldKeyDown}
                onClick={(e) => e.stopPropagation()}
                className="inline-edit-input task-title-input"
                autoFocus
              />
            ) : (
              <span 
                className={isExpanded ? "editable-field" : ""}
                onClick={isExpanded ? (e) => handleFieldClick(e, task, 'title') : undefined}
              >
                {task.title}
              </span>
            )}
          </div>
          {isExpanded && (
            <span className="delete-icon" onClick={(e) => {
              e.stopPropagation();
              handleDeleteClick(task);
            }}>
              <Trash2 size={16} />
            </span>
          )}
        </div>
        
        <div 
          className="task-group-pill"
          style={{
            backgroundColor: getPhaseColor(task.stepTitle).bg,
            color: getPhaseColor(task.stepTitle).text,
            borderColor: getPhaseColor(task.stepTitle).border
          }}
        >
          {task.stepTitle}
        </div>

        {isExpanded && (
          <div className="task-details-expanded">
            <div className="task-date-inline">
              <strong>Date:</strong> 
              {editingField?.taskId === task.id && editingField?.field === 'date' ? (
                <input
                  type="date"
                  value={editingValue}
                  onChange={handleFieldChange}
                  onBlur={handleFieldBlur}
                  onKeyDown={handleFieldKeyDown}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-edit-input"
                  autoFocus
                />
              ) : (
                <span 
                  className="editable-field"
                  onClick={(e) => handleFieldClick(e, task, 'date')}
                >
                  {task.date}
                </span>
              )}
            </div>
            
            <div className="task-duration-inline">
              <strong>Duration:</strong> 
              {editingField?.taskId === task.id && editingField?.field === 'duration' ? (
                <input
                  type="text"
                  value={editingValue}
                  onChange={handleFieldChange}
                  onBlur={handleFieldBlur}
                  onKeyDown={handleFieldKeyDown}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-edit-input"
                  autoFocus
                />
              ) : (
                <span 
                  className="editable-field"
                  onClick={(e) => handleFieldClick(e, task, 'duration')}
                >
                  {task.duration}
                </span>
              )}
            </div>

            {task.example && (
              <div className="task-example-inline">
                <div className="example-header">Example:</div>
                <div className="example-text">{task.example}</div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // Auto-scroll functions
  const scrollToElement = (elementId, behavior = 'smooth') => {
    console.log(`📜 scrollToElement called: ${elementId}, autoScrollEnabled: ${autoScrollEnabled}`);
    if (!autoScrollEnabled) {
      console.log(`📜 Auto-scroll disabled, skipping scroll to ${elementId}`);
      return;
    }
    
    const element = document.getElementById(elementId);
    if (element) {
      console.log(`📜 Scrolling to element: ${elementId}`);
      element.scrollIntoView({ 
        behavior, 
        block: 'center',
        inline: 'nearest'
      });
    } else {
      console.log(`📜 Element not found: ${elementId}`);
    }
  };

  const scrollToBottom = () => {
    console.log(`📜 scrollToBottom called, autoScrollEnabled: ${autoScrollEnabled}`);
    if (!autoScrollEnabled) {
      console.log(`📜 Auto-scroll disabled, skipping scroll to bottom`);
      return;
    }
    
    console.log(`📜 Scrolling to bottom, height: ${document.documentElement.scrollHeight}`);
    window.scrollTo({
      top: document.documentElement.scrollHeight,
      behavior: 'smooth'
    });
  };

  const scrollToTop = () => {
    console.log(`📜 scrollToTop called, autoScrollEnabled: ${autoScrollEnabled}`);
    if (!autoScrollEnabled) {
      console.log(`📜 Auto-scroll disabled, skipping scroll to top`);
      return;
    }
    
    console.log(`📜 Scrolling to top`);
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Detect user scroll and disable auto-scroll
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollPosition = window.scrollY;
      const scrollDiff = Math.abs(currentScrollPosition - lastScrollPosition);
      
      // Debug logging
      console.log(`📜 Scroll event: current=${currentScrollPosition}, last=${lastScrollPosition}, diff=${scrollDiff}, autoEnabled=${autoScrollEnabled}`);
      
      // If user scrolled manually (significant change), disable auto-scroll
      // Only disable if it's a large scroll and not during animation phases
      if (scrollDiff > 100 && autoScrollEnabled && animationPhase === 'idle') {
        console.log('🔒 User scrolled manually, disabling auto-scroll');
        setAutoScrollEnabled(false);
      }
      
      setLastScrollPosition(currentScrollPosition);
    };

    console.log('📜 Adding scroll event listener');
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      console.log('📜 Removing scroll event listener');
      window.removeEventListener('scroll', handleScroll);
    };
  }, [lastScrollPosition, autoScrollEnabled]);

  // Re-enable auto-scroll when animation starts
  useEffect(() => {
    if (animationPhase === 'expanding') {
      console.log('🎬 Animation starting, enabling auto-scroll');
      setAutoScrollEnabled(true);
      setLastScrollPosition(window.scrollY);
    } else if (animationPhase === 'adding-subgroups') {
      console.log('🎬 Subgroup phase starting, ensuring auto-scroll enabled');
      setAutoScrollEnabled(true);
      setLastScrollPosition(window.scrollY);
    } else if (animationPhase === 'adding-tasks') {
      console.log('🎬 Task phase starting, ensuring auto-scroll enabled');
      setAutoScrollEnabled(true);
      setLastScrollPosition(window.scrollY);
    }
  }, [animationPhase]);

  // Calculate total hours based on selected duration and working days
  const calculateTotalHours = () => {
    if (!selectedDuration) return '';
    
    const workingDaysCount = Array.from(selectedDays).reduce((total, day) => {
      return total + getDatesForDay(day).length;
    }, 0);
    
    // Parse duration to hours
    let hoursPerDay = 0;
    if (selectedDuration === '15 min') hoursPerDay = 0.25;
    else if (selectedDuration === '30 min') hoursPerDay = 0.5;
    else if (selectedDuration === '45 min') hoursPerDay = 0.75;
    else if (selectedDuration === '1 hour') hoursPerDay = 1;
    else if (selectedDuration === '1.25 hours') hoursPerDay = 1.25;
    else if (selectedDuration === '1.5 hours') hoursPerDay = 1.5;
    else if (selectedDuration === '1.75 hours') hoursPerDay = 1.75;
    else if (selectedDuration === '2 hours') hoursPerDay = 2;
    else if (selectedDuration === '2.25 hours') hoursPerDay = 2.25;
    else if (selectedDuration === '2.5 hours') hoursPerDay = 2.5;
    else if (selectedDuration === '3 hours') hoursPerDay = 3;
    else if (selectedDuration === '3.5 hours') hoursPerDay = 3.5;
    else if (selectedDuration === '4 hours') hoursPerDay = 4;
    else if (selectedDuration === '4+ hours') hoursPerDay = 4.5;
    
    const totalHours = workingDaysCount * hoursPerDay;
    return totalHours === 1 ? '1 hour' : `${totalHours} hours`;
  };

  // Calculate working days text
  const calculateWorkingDays = () => {
    const workingDaysCount = Array.from(selectedDays).reduce((total, day) => {
      return total + getDatesForDay(day).length;
    }, 0);
    return workingDaysCount === 1 ? '1 day' : `${workingDaysCount} days`;
  };

  // Duration carousel navigation
  const moveDurationCarousel = (direction) => {
    const newIndex = direction === 'left' 
      ? Math.max(0, durationCarouselIndex - 1)
      : Math.min(durationOptions.length - 1, durationCarouselIndex + 1);
    setDurationCarouselIndex(newIndex);
  };

  const getVisibleDurations = () => {
    // Show 3 items centered on current index
    const visibleCount = 3;
    const start = Math.max(0, durationCarouselIndex - 1);
    const end = Math.min(durationOptions.length, start + visibleCount);
    const adjustedStart = Math.max(0, end - visibleCount);
    
    return durationOptions.slice(adjustedStart, end).map((duration, index) => ({
      duration,
      index: adjustedStart + index,
      isCenter: adjustedStart + index === durationCarouselIndex
    }));
  };

  // Streaming text animation functions
  const streamInText = (text, callback) => {
    let currentIndex = 0;
    const streamInterval = setInterval(() => {
      if (currentIndex <= text.length) {
        setStreamingText(text.substring(0, currentIndex));
        currentIndex++;
      } else {
        clearInterval(streamInterval);
        // Wait 1 second then start streaming out
        setTimeout(() => {
          streamOutText(callback);
        }, 1000);
      }
    }, 50); // 50ms per character for smooth streaming
  };

  const streamOutText = (callback) => {
    const currentText = streamingText;
    let currentIndex = currentText.length;
    const streamInterval = setInterval(() => {
      if (currentIndex >= 0) {
        setStreamingText(currentText.substring(0, currentIndex));
        currentIndex--;
      } else {
        clearInterval(streamInterval);
        callback(); // Move to next message
      }
    }, 30); // Faster stream out (30ms per character)
  };

  const startStreamingSequence = () => {
    setIsStreaming(true);
    setCurrentMessageIndex(0);
    setStreamingText('');
    
    // Start timeline animation immediately alongside streaming text
    startTimelineAnimation();
    
    const streamNextMessage = (index) => {
      if (index >= streamingMessages.length) {
        // All messages done, hide streaming text and show progress
        setTimeout(() => {
          setIsStreaming(false);
          setStreamingText('');
          setAnimationPhase('complete');
        }, 1000);
        return;
      }
      
      const message = streamingMessages[index];
      streamInText(message, () => {
        // Wait 1 second between messages, then stream next
        setTimeout(() => {
          setCurrentMessageIndex(index + 1);
          streamNextMessage(index + 1);
        }, 1000);
      });
    };
    
    streamNextMessage(0);
  };

  const startTimelineAnimation = () => {
    // Phase 1: Expand timeline (500ms)
    setTimeout(() => {
      console.log('🎬 Timeline expanding, setting timelineExpanded=true');
      setTimelineExpanded(true);
      
      // Scroll down to see timeline expansion
      setTimeout(() => {
        console.log('🎬 Timeline expanded, triggering scroll to bottom');
        setAutoScrollEnabled(true); // Force enable before scroll
        scrollToBottom();
      }, 100);
      
      // Phase 2: Start adding subgroups (after 300ms)
      setTimeout(() => {
        console.log('🎬 Starting subgroup animation');
        startSubgroupAnimation();
      }, 300);
    }, 500);
  };

  // Generate and distribute tasks with animation sequence
  const generatePlan = () => {
    setIsGeneratingPlan(true);
    setAnimationPhase('expanding');
    
    // Start with streaming text sequence
    startStreamingSequence();
  };

  const startSubgroupAnimation = () => {
    setAnimationPhase('adding-subgroups');
    
    // Get all working dates and distribute tasks
    const { workingDates, distributedTasks } = calculateTaskDistribution();
    console.log(`🎬 Generated ${distributedTasks.length} tasks for animation`);
    
    setGeneratedTasks(distributedTasks);
    
    // Store tasks for later use in task animation (since state update might be async)
    window.plannedTasks = distributedTasks;
    
    // Group tasks by date and step title for subgroup animation
    const subgroupsByDate = {};
    distributedTasks.forEach(task => {
      const dateKey = task.dateObj.toISOString().split('T')[0];
      if (!subgroupsByDate[dateKey]) {
        subgroupsByDate[dateKey] = new Set();
      }
      if (task.stepTitle && !task.isSubmission) {
        subgroupsByDate[dateKey].add(task.stepTitle);
      }
    });
    
    // Convert to array for animation sequencing
    const subgroupAnimationQueue = [];
    Object.keys(subgroupsByDate).sort().forEach(dateKey => {
      Array.from(subgroupsByDate[dateKey]).forEach(stepTitle => {
        subgroupAnimationQueue.push({ dateKey, stepTitle });
      });
    });
    
    console.log(`🏷️ Created subgroup queue with ${subgroupAnimationQueue.length} subgroups`);
    
    // Animate subgroups in sequence
    animateSubgroupsSequentially(subgroupAnimationQueue, 0);
  };

  const animateSubgroupsSequentially = (queue, index) => {
    console.log(`🏷️ Subgroup Animation: ${index}/${queue.length}`);
    
    if (index >= queue.length) {
      // All subgroups added, start task animation
      console.log('🏷️ All subgroups added, starting task animation');
      setTimeout(() => {
        startTaskAnimation();
      }, 200);
      return;
    }
    
    const { dateKey, stepTitle } = queue[index];
    const subgroupKey = `${dateKey}-${stepTitle}`;
    console.log(`🏷️ Adding subgroup: ${subgroupKey}`);
    
    // Add this subgroup
    setSubgroupsAdded(prev => {
      const newSet = new Set(prev).add(subgroupKey);
      console.log(`🏷️ SubgroupsAdded now contains: [${Array.from(newSet).join(', ')}]`);
      return newSet;
    });
    setCurrentSubgroups(prev => ({
      ...prev,
      [subgroupKey]: true
    }));
    
    // Continue with next subgroup after delay
    setTimeout(() => {
      animateSubgroupsSequentially(queue, index + 1);
    }, 200); // Back to 200ms
  };

  const startTaskAnimation = () => {
    setAnimationPhase('adding-tasks');
    
    // Scroll back to top when starting task animation
    setTimeout(() => {
      console.log('🎬 Task animation starting, scrolling to top');
      setAutoScrollEnabled(true); // Force enable before scroll
      scrollToTop();
    }, 200);
    
    // Use stored tasks to avoid async state issues
    const tasksToAnimate = window.plannedTasks || generatedTasks;
    console.log(`🎬 Using ${tasksToAnimate.length} tasks from ${generatedTasks.length} state tasks`);
    
    // Create animation queue for tasks
    const taskAnimationQueue = [];
    tasksToAnimate.forEach(task => {
      if (!task.isSubmission) {
        taskAnimationQueue.push(task);
      }
    });
    
    console.log(`🎬 Created task queue with ${taskAnimationQueue.length} tasks from ${tasksToAnimate.length} total tasks`);
    console.log(`🎬 Generated tasks:`, tasksToAnimate.map(t => `${t.id}: ${t.title} (submission: ${t.isSubmission})`));
    console.log(`🎬 Task queue:`, taskAnimationQueue.map(t => `${t.id}: ${t.title}`));
    
    if (taskAnimationQueue.length === 0) {
      console.log('📝 No tasks to animate (likely custom goal with only final submission)');
      // Skip to completion if no tasks
      setTimeout(() => {
        setAnimationPhase('complete');
        setPlanGenerated(true);
        setIsGeneratingPlan(false);
        
        // For custom goals, open the add task modal with pre-filled "Create a plan" task
        const isWritePaperGoal = selectedGoal === 'Write a paper';
        if (!isWritePaperGoal) {
          // Get working dates for the modal
          const workingDates = [];
          Array.from(selectedDays).forEach(day => {
            const datesForDay = getDatesForDay(day);
            workingDates.push(...datesForDay);
          });
          workingDates.sort((a, b) => a.getTime() - b.getTime());
          
          // Open modal with pre-filled data after a short delay
          setTimeout(() => {
            openAddTaskModalWithDefaults(workingDates);
          }, 500);
        }
      }, 300);
      return;
    }
    
    // Sort by date then by step
    taskAnimationQueue.sort((a, b) => {
      const dateCompare = a.dateObj.getTime() - b.dateObj.getTime();
      if (dateCompare !== 0) return dateCompare;
      return (a.stepTitle || '').localeCompare(b.stepTitle || '');
    });
    
    console.log(`🎬 Sorted task queue:`, taskAnimationQueue.map(t => `${t.id}: ${t.title} on ${t.date}`));
    
    // Animate tasks in sequence
    animateTasksSequentially(taskAnimationQueue, 0);
  };

  const animateTasksSequentially = (queue, index) => {
    console.log(`🎬 Task Animation: ${index}/${queue.length}`);
    
    if (index >= queue.length) {
      // All tasks added, remove subgroups and finish
      console.log('🎬 All tasks added, finishing animation');
      setTimeout(() => {
        setCurrentSubgroups({});
        setAnimationPhase('complete');
        setPlanGenerated(true);
        setIsGeneratingPlan(false);
        
        // For custom goals, open the add task modal with pre-filled "Create a plan" task
        const isWritePaperGoal = selectedGoal === 'Write a paper';
        if (!isWritePaperGoal) {
          // Get working dates for the modal
          const workingDates = [];
          Array.from(selectedDays).forEach(day => {
            const datesForDay = getDatesForDay(day);
            workingDates.push(...datesForDay);
          });
          workingDates.sort((a, b) => a.getTime() - b.getTime());
          
          // Open modal with pre-filled data after a short delay
          setTimeout(() => {
            openAddTaskModalWithDefaults(workingDates);
          }, 500);
        }
        
        // Final scroll to show completed timeline
        setTimeout(() => {
          console.log('🎬 Animation complete, final scroll to bottom');
          setAutoScrollEnabled(true); // Force enable before final scroll
          scrollToBottom();
        }, 500);
      }, 300);
      return;
    }
    
    const task = queue[index];
    console.log(`🎬 Adding task ${task.id}: "${task.title}" on ${task.date}`);
    
    // Add this task
    setTasksAdded(prev => {
      const newSet = new Set(prev).add(task.id);
      console.log(`🎬 TasksAdded now contains: [${Array.from(newSet).join(', ')}]`);
      return newSet;
    });
    
    // Scroll to follow the current task being added (every few tasks)
    if (index % 3 === 0) {
      setTimeout(() => {
        const dateString = task.dateObj.toISOString().split('T')[0];
        console.log(`🎬 Following task progress, scrolling to date: ${dateString}`);
        setAutoScrollEnabled(true); // Force enable before scroll
        scrollToElement(`timeline-date-${dateString}`);
      }, 100);
    }
    
    // Continue with next task after delay
    setTimeout(() => {
      animateTasksSequentially(queue, index + 1);
    }, 200); // Back to 200ms
  };

  // Create a minimal starter plan for custom goals
  const createCustomGoalPlan = (workingDates) => {
    const distributedTasks = [];
    
    // Add the final submission task on the end date
    const endDateObj = new Date(endDate);
    const submitTask = {
      id: 1,
      title: `Complete: ${selectedGoal}`,
      stepTitle: "Final Submission",
      phase: 999, // High phase number for final submission
      dateObj: endDateObj,
      date: endDateObj.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      }),
      duration: "Final milestone",
      example: "Complete your goal and celebrate your achievement!",
      isSubmission: true
    };
    
    distributedTasks.push(submitTask);
    
    return { workingDates, distributedTasks };
  };

  const calculateTaskDistribution = () => {
    // Check if this is a custom goal or the preset "Write a paper" goal
    const isWritePaperGoal = selectedGoal === 'Write a paper';
    
    // Get all working dates
    const workingDates = [];
    Array.from(selectedDays).forEach(day => {
      const datesForDay = getDatesForDay(day);
      workingDates.push(...datesForDay);
    });
    
    // Sort dates chronologically
    workingDates.sort((a, b) => a.getTime() - b.getTime());
    
    // Convert duration to minutes
    let dailyMinutes = 0;
    if (selectedDuration === '30 min') dailyMinutes = 30;
    else if (selectedDuration === '1 hour') dailyMinutes = 60;
    else if (selectedDuration === '1.5 hours') dailyMinutes = 90;
    else if (selectedDuration === '2 hours') dailyMinutes = 120;
    else if (selectedDuration === '2 hours +') dailyMinutes = 150;

    // For custom goals, create a minimal starter plan
    if (!isWritePaperGoal) {
      return createCustomGoalPlan(workingDates);
    }
    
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
    
    // Reserve the last working date for final submission
    const workingDatesForTasks = workingDates.slice(0, -1);
    const finalWorkingDate = workingDates[workingDates.length - 1];
    
    const distributedTasks = [];
    let taskId = 1;
    
    // Distribute tasks across working days, respecting daily time limits
    const phases = Object.keys(phaseGroups).sort();
    let currentWorkingDateIndex = 0;
    let currentDayMinutesUsed = 0;
    
    phases.forEach(phaseId => {
      const phaseTasks = phaseGroups[phaseId];
      
      phaseTasks.forEach((subtask) => {
        // Check if we need to move to the next working day
        if (currentDayMinutesUsed + subtask.timeEstimate > dailyMinutes && currentDayMinutesUsed > 0) {
          currentWorkingDateIndex++;
          currentDayMinutesUsed = 0;
        }
        
        // Ensure we don't exceed available working days
        if (currentWorkingDateIndex >= workingDatesForTasks.length) {
          currentWorkingDateIndex = workingDatesForTasks.length - 1;
        }
        
        const workDate = workingDatesForTasks[currentWorkingDateIndex];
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
          dateObj: new Date(workDate),
          duration: `${subtask.timeEstimate} ${subtask.unit}`,
          originalTaskId: subtask.stepId,
          subtaskId: subtask.id,
          phase: subtask.phase,
          example: subtask.example
        });
        
        currentDayMinutesUsed += subtask.timeEstimate;
      });
    });
    
    // Add final submission task on the last working date (end date)
    if (finalWorkingDate) {
      const finalFormattedDate = finalWorkingDate.toLocaleDateString('en-US', { 
        day: 'numeric', 
        month: 'short', 
        year: 'numeric' 
      });
      
      distributedTasks.push({
        id: taskId++,
        title: "Submit paper",
        description: "Final submission of your work",
        date: finalFormattedDate,
        dateObj: new Date(finalWorkingDate),
        duration: "1 hrs",
        isSubmission: true
      });
    }
    
    return { workingDates, distributedTasks };
  };

  // Calculate days between start and end date
  const calculateDaysBetween = (startDateParam = localStartDate, endDateParam = localEndDate) => {
    const start = new Date(startDateParam);
    const end = new Date(endDateParam);
    const timeDiff = end.getTime() - start.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24));
  };

  // Animate date changes
  const animateDateChange = (newStartDate, newEndDate) => {
    const oldStartDate = localStartDate;
    const oldEndDate = localEndDate;
    const oldDays = calculateDaysBetween(oldStartDate, oldEndDate);
    const newDays = calculateDaysBetween(newStartDate, newEndDate);
    
    setIsAnimating(true);
    
    const animationDuration = 1500; // 1.5 seconds
    const frameRate = 60; // 60fps
    const totalFrames = (animationDuration / 1000) * frameRate;
    let currentFrame = 0;
    
    const animate = () => {
      currentFrame++;
      const progress = currentFrame / totalFrames;
      const easeProgress = 1 - Math.pow(1 - progress, 3); // Ease-out cubic
      
      // Animate start date
      const startDateDiff = new Date(newStartDate).getTime() - new Date(oldStartDate).getTime();
      const currentStartTime = new Date(oldStartDate).getTime() + (startDateDiff * easeProgress);
      const currentStartDate = new Date(currentStartTime).toISOString().split('T')[0];
      
      // Animate end date
      const endDateDiff = new Date(newEndDate).getTime() - new Date(oldEndDate).getTime();
      const currentEndTime = new Date(oldEndDate).getTime() + (endDateDiff * easeProgress);
      const currentEndDate = new Date(currentEndTime).toISOString().split('T')[0];
      
      // Animate day count
      const daysDiff = newDays - oldDays;
      const currentDays = Math.round(oldDays + (daysDiff * easeProgress));
      
      setAnimatedStartDate(currentStartDate);
      setAnimatedEndDate(currentEndDate);
      setAnimatedDays(currentDays);
      
      if (currentFrame < totalFrames) {
        requestAnimationFrame(animate);
      } else {
        // Animation complete
        setAnimatedStartDate(newStartDate);
        setAnimatedEndDate(newEndDate);
        setAnimatedDays(newDays);
        setIsAnimating(false);
      }
    };
    
    requestAnimationFrame(animate);
  };

  // Format date for display
  const formatDisplayDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      day: 'numeric', 
      month: 'short'
    });
  };

  // Get selected working dates between start and end (only visible ones)
  const getSelectedWorkingDates = () => {
    if (selectedDays.size === 0) return [];
    
    const dates = [];
    const start = new Date(localStartDate);
    const end = new Date(localEndDate);
    
    // Only include dates that are in the visible set
    for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
      const dateString = date.toISOString().split('T')[0];
      if (visibleDates.has(dateString)) {
        dates.push(new Date(date));
      }
    }
    
    return dates;
  };

  // Handle date changes
  const handleStartDateChange = (e) => {
    const newStartDate = e.target.value;
    const oldStartDate = localStartDate;
    const oldEndDate = localEndDate;
    
    setLocalStartDate(newStartDate);
    
    // If start date is after end date, adjust end date
    if (newStartDate >= localEndDate) {
      const newEndDate = new Date(newStartDate);
      newEndDate.setDate(newEndDate.getDate() + 1);
      const adjustedEndDate = newEndDate.toISOString().split('T')[0];
      setLocalEndDate(adjustedEndDate);
      
      // Animate the change
      animateDateChange(newStartDate, adjustedEndDate);
      onDateChange && onDateChange(newStartDate, adjustedEndDate);
    } else {
      // Animate the change
      animateDateChange(newStartDate, localEndDate);
      onDateChange && onDateChange(newStartDate, localEndDate);
    }
  };

  const handleEndDateChange = (e) => {
    const newEndDate = e.target.value;
    // Only allow end date if it's after start date
    if (newEndDate > localStartDate) {
      setLocalEndDate(newEndDate);
      
      // Animate the change
      animateDateChange(localStartDate, newEndDate);
      onDateChange && onDateChange(localStartDate, newEndDate);
    }
  };

  const formatDateForInput = (dateString) => {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  // Handle day selection with animation
  const toggleDay = (day) => {
    const newSelectedDays = new Set(selectedDays);
    const isRemoving = selectedDays.has(day);
    
    if (isRemoving) {
      newSelectedDays.delete(day);
      animateDatesOut(day);
      // Update selected days after animation
      setTimeout(() => {
        setSelectedDays(newSelectedDays);
        setRemovingDates(new Set());
      }, getAnimationDuration(day) * 1000);
    } else {
      // For adding, animate in incrementally
      animateDatesInIncremental(day);
    }
  };

  // Get dates for a specific day of week
  const getDatesForDay = (day) => {
    const dates = [];
    const start = new Date(localStartDate);
    const end = new Date(localEndDate);
    
    const dayMap = {
      'Su': 0, 'M': 1, 'T': 2, 'W': 3, 'Th': 4, 'F': 5, 'Sa': 6
    };
    
    const dayNumber = dayMap[day];
    
    for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
      if (date.getDay() === dayNumber) {
        dates.push(new Date(date));
      }
    }
    
    return dates;
  };

  // Calculate animation duration based on number of dates
  const getAnimationDuration = (day) => {
    const dates = getDatesForDay(day);
    return dates.length * 0.2; // 0.2 seconds per date
  };

  // Animate dates in (legacy - kept for compatibility)
  const animateDatesIn = (day) => {
    const dates = getDatesForDay(day);
    dates.forEach((date, index) => {
      const dateString = date.toISOString().split('T')[0];
      setTimeout(() => {
        setAnimatingDates(prev => new Set(prev).add(dateString));
        // Remove from animating set after animation completes
        setTimeout(() => {
          setAnimatingDates(prev => {
            const newSet = new Set(prev);
            newSet.delete(dateString);
            return newSet;
          });
        }, 200);
      }, index * 200); // 0.2s delay between each date
    });
  };

  // Animate dates in incrementally (adds dates to visible set as each animates)
  const animateDatesInIncremental = (day) => {
    const dates = getDatesForDay(day);
    
    // Add the day to selected days for tracking
    const newSelectedDays = new Set(selectedDays);
    newSelectedDays.add(day);
    setSelectedDays(newSelectedDays);
    
    dates.forEach((date, index) => {
      const dateString = date.toISOString().split('T')[0];
      setTimeout(() => {
        // Add to visible dates first (creates space)
        setVisibleDates(prev => new Set(prev).add(dateString));
        // Then animate in
        setAnimatingDates(prev => new Set(prev).add(dateString));
        // Remove from animating set after animation completes
        setTimeout(() => {
          setAnimatingDates(prev => {
            const newSet = new Set(prev);
            newSet.delete(dateString);
            return newSet;
          });
        }, 200);
      }, index * 200); // 0.2s delay between each date
    });
  };

  // Animate dates out
  const animateDatesOut = (day) => {
    const dates = getDatesForDay(day);
    dates.forEach((date, index) => {
      const dateString = date.toISOString().split('T')[0];
      setTimeout(() => {
        setRemovingDates(prev => new Set(prev).add(dateString));
        // Remove from visible dates after animation completes
        setTimeout(() => {
          setVisibleDates(prev => {
            const newSet = new Set(prev);
            newSet.delete(dateString);
            return newSet;
          });
        }, 200);
      }, index * 200); // 0.2s delay between each date
    });
  };

  const dayOptions = [
    { label: 'M', value: 'M', full: 'Monday' },
    { label: 'T', value: 'T', full: 'Tuesday' },
    { label: 'W', value: 'W', full: 'Wednesday' },
    { label: 'Th', value: 'Th', full: 'Thursday' },
    { label: 'F', value: 'F', full: 'Friday' },
    { label: 'Sa', value: 'Sa', full: 'Saturday' },
    { label: 'Su', value: 'Su', full: 'Sunday' }
  ];

  // Calculate total time for a day's tasks
  const calculateDayTotal = (dayTasks) => {
    const totalMinutes = dayTasks.reduce((sum, task) => {
      const timeMatch = task.duration.match(/(\d+)/);
      const timeValue = timeMatch ? parseInt(timeMatch[1]) : 0;
      const isHours = task.duration.includes('hour');
      return sum + (isHours ? timeValue * 60 : timeValue);
    }, 0);

    if (totalMinutes >= 60) {
      const hours = Math.floor(totalMinutes / 60);
      const mins = totalMinutes % 60;
      return mins > 0 ? `${hours} Hr ${mins} Min` : `${hours} Hr`;
    }
    return `${totalMinutes} Min`;
  };

  // Calculate task duration in minutes
  const getTaskDurationMinutes = (task) => {
    const timeMatch = task.duration.match(/(\d+)/);
    const timeValue = timeMatch ? parseInt(timeMatch[1]) : 0;
    const isHours = task.duration.includes('hour');
    return isHours ? timeValue * 60 : timeValue;
  };

  // Calculate progress percentage - completion % in task list view, allocation % in planning view
  const calculateProgress = () => {
    const allTasks = generatedTasks.filter(task => !task.isSubmission);
    
    if (planStarted) {
      // Task list view: Show completion percentage
      const totalMinutes = allTasks.reduce((sum, task) => sum + durationToMinutes(task.duration), 0);
      const completedMinutes = allTasks
        .filter(task => completedTasks.has(task.id))
        .reduce((sum, task) => sum + durationToMinutes(task.duration), 0);
      
      if (totalMinutes === 0) return 0;
      return Math.round((completedMinutes / totalMinutes) * 100);
    } else {
      // Planning view: Show time allocation percentage
      // Get all working dates
      const workingDates = [];
      Array.from(selectedDays).forEach(day => {
        const datesForDay = getDatesForDay(day);
        workingDates.push(...datesForDay);
      });
      
      // Get daily time allocation in minutes
      let dailyMinutes = 0;
      if (selectedDuration === '15 min') dailyMinutes = 15;
      else if (selectedDuration === '30 min') dailyMinutes = 30;
      else if (selectedDuration === '45 min') dailyMinutes = 45;
      else if (selectedDuration === '1 hour') dailyMinutes = 60;
      else if (selectedDuration === '1.25 hours') dailyMinutes = 75;
      else if (selectedDuration === '1.5 hours') dailyMinutes = 90;
      else if (selectedDuration === '1.75 hours') dailyMinutes = 105;
      else if (selectedDuration === '2 hours') dailyMinutes = 120;
      else if (selectedDuration === '2.25 hours') dailyMinutes = 135;
      else if (selectedDuration === '2.5 hours') dailyMinutes = 150;
      else if (selectedDuration === '3 hours') dailyMinutes = 180;
      else if (selectedDuration === '3.5 hours') dailyMinutes = 210;
      else if (selectedDuration === '4 hours') dailyMinutes = 240;
      else if (selectedDuration === '4+ hours') dailyMinutes = 270;
      
      const totalAvailableMinutes = workingDates.length * dailyMinutes;
      const allocatedMinutes = allTasks.reduce((sum, task) => sum + durationToMinutes(task.duration), 0);
      
      if (totalAvailableMinutes === 0) return 0;
      return Math.round((allocatedMinutes / totalAvailableMinutes) * 100);
    }
  };

  // Format total time for display - completion vs total in task list, allocation vs available in planning
  const formatTotalTime = () => {
    const allTasks = generatedTasks.filter(task => !task.isSubmission);
    
    const formatTime = (minutes) => {
      if (minutes >= 60) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
      }
      return `${minutes}m`;
    };
    
    if (planStarted) {
      // Task list view: Show completed vs total planned time
      const totalMinutes = allTasks.reduce((sum, task) => sum + durationToMinutes(task.duration), 0);
      const completedMinutes = allTasks
        .filter(task => completedTasks.has(task.id))
        .reduce((sum, task) => sum + durationToMinutes(task.duration), 0);
      
      return `${formatTime(completedMinutes)} / ${formatTime(totalMinutes)}`;
    } else {
      // Planning view: Show allocated vs available time
      // Get all working dates
      const workingDates = [];
      Array.from(selectedDays).forEach(day => {
        const datesForDay = getDatesForDay(day);
        workingDates.push(...datesForDay);
      });
      
      // Get daily time allocation in minutes
      let dailyMinutes = 0;
      if (selectedDuration === '15 min') dailyMinutes = 15;
      else if (selectedDuration === '30 min') dailyMinutes = 30;
      else if (selectedDuration === '45 min') dailyMinutes = 45;
      else if (selectedDuration === '1 hour') dailyMinutes = 60;
      else if (selectedDuration === '1.25 hours') dailyMinutes = 75;
      else if (selectedDuration === '1.5 hours') dailyMinutes = 90;
      else if (selectedDuration === '1.75 hours') dailyMinutes = 105;
      else if (selectedDuration === '2 hours') dailyMinutes = 120;
      else if (selectedDuration === '2.25 hours') dailyMinutes = 135;
      else if (selectedDuration === '2.5 hours') dailyMinutes = 150;
      else if (selectedDuration === '3 hours') dailyMinutes = 180;
      else if (selectedDuration === '3.5 hours') dailyMinutes = 210;
      else if (selectedDuration === '4 hours') dailyMinutes = 240;
      else if (selectedDuration === '4+ hours') dailyMinutes = 270;
      
      const totalAvailableMinutes = workingDates.length * dailyMinutes;
      const allocatedMinutes = allTasks.reduce((sum, task) => sum + durationToMinutes(task.duration), 0);
      
      return `${formatTime(allocatedMinutes)} / ${formatTime(totalAvailableMinutes)}`;
    }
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

  // Helper function to get phase info
  const getPhaseInfo = (phaseId) => {
    return researchPaperPhases.find(phase => phase.id === phaseId) || { name: 'Unknown', color: '#f8f9fa' };
  };

  // Helper function to truncate example text
  const getTruncatedExample = (text, taskId) => {
    if (!text) return '';
    const maxLength = 80;
    const isExpanded = expandedExamples.has(taskId);
    
    if (isExpanded || text.length <= maxLength) {
      return text;
    }
    
    return text.slice(0, maxLength) + '...';
  };

  // Toggle example expansion
  const toggleExampleExpansion = (taskId) => {
    const newExpanded = new Set(expandedExamples);
    if (expandedExamples.has(taskId)) {
      newExpanded.delete(taskId);
    } else {
      newExpanded.add(taskId);
    }
    setExpandedExamples(newExpanded);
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

  const totalDays = isAnimating ? animatedDays : calculateDaysBetween();
  const startDisplayDate = formatDisplayDate(isAnimating ? animatedStartDate : localStartDate);
  const endDisplayDate = formatDisplayDate(isAnimating ? animatedEndDate : localEndDate);
  
  // Find submit paper task (should be on end date)
      const submitTask = generatedTasks.find(task => task.isSubmission || task.title.toLowerCase().includes('submit'));

  return (
    <div className="screen task-list">
      <div className="task-list-header">
        <div className="greeting">
          <h2>Hey User 👋</h2>
          <h1>Building your plan</h1>
        </div>
        <div className="header-actions">
          <button 
            onClick={handleCalendarClick} 
            className="calendar-icon-btn"
            title="View Calendar"
          >
            <Calendar size={20} />
          </button>
          <button className="your-goals-btn" onClick={onBack}>
            🎯 Your Goals
          </button>
        </div>
      </div>

      {/* Scrollable Content Container */}
      <div className="task-list-scrollable-content">
        {/* Working Days Selection OR Duration Selection */}
      {!scheduleConfirmed ? (
        <div className="working-days-section">
          <h3 className="working-days-title">Which days of the week do you want to work on this?</h3>
          <div className="day-buttons-row">
            {dayOptions.map(day => (
              <button
                key={day.value}
                className={`day-button ${selectedDays.has(day.value) ? 'selected' : ''}`}
                onClick={() => toggleDay(day.value)}
                title={day.full}
              >
                {day.label}
              </button>
            ))}
        </div>
        </div>
      ) : isStreaming ? (
        <div className="streaming-text-section">
          <div className="streaming-text-container">
            <p className="streaming-text">{streamingText}</p>
          </div>
        </div>
      ) : animationPhase === 'complete' && planGenerated ? (
      <div className="progress-section">
        <div className="progress-header">
            <div className="progress-label">Research Paper Progress</div>
            <div className="progress-stats">{formatTotalTime()}</div>
        </div>
        <div className="progress-bar-container">
          <div 
            className="progress-bar-fill" 
            style={{ width: `${calculateProgress()}%` }}
          ></div>
        </div>
      </div>
      ) : (
                <div className="duration-selection-section">
          <h3 className="duration-title">How long would you like to work each day?</h3>
          <div className="duration-carousel-container">
            <button 
              className="carousel-arrow carousel-arrow-left"
              onClick={() => moveDurationCarousel('left')}
              disabled={durationCarouselIndex === 0}
            >
              ‹
            </button>
            
            <div className="duration-carousel">
              {getVisibleDurations().map(({ duration, index, isCenter }) => (
          <button
                  key={duration}
                  className={`duration-button ${selectedDuration === duration ? 'selected' : ''} ${isCenter ? 'center' : ''}`}
                  onClick={() => setSelectedDuration(duration)}
                >
                  {duration}
          </button>
        ))}
      </div>

            <button 
              className="carousel-arrow carousel-arrow-right"
              onClick={() => moveDurationCarousel('right')}
              disabled={durationCarouselIndex === durationOptions.length - 1}
            >
              ›
            </button>
          </div>

          {selectedDuration && (
            <div className="time-commitment-summary">
              <p>You are planning to work for <strong>{calculateTotalHours()}</strong> over <strong>{calculateWorkingDays()}</strong></p>
            </div>
          )}
        </div>
      )}

      {/* Date/Day Picker Toggle - Only show during planning phase */}
      {!planStarted && (
      <div className="date-picker-toggle-section">
          <button
          className="edit-dates-button"
          onClick={() => {
            if (scheduleConfirmed) {
              setShowDayPicker(!showDayPicker);
            } else {
              setShowDatePicker(!showDatePicker);
            }
          }}
        >
          {scheduleConfirmed ? 'Edit days of the week' : 'Edit dates'}
          </button>
        
        {showDatePicker && !scheduleConfirmed && (
          <div className="date-picker-section">
            <div className="date-picker-row">
              <div className="date-input-group">
                <label htmlFor="start-date">Start Date</label>
                <input
                  id="start-date"
                  type="date"
                  value={formatDateForInput(localStartDate)}
                  onChange={handleStartDateChange}
                  className="date-input"
                  min={new Date().toISOString().split('T')[0]}
                />
                </div>

              <div className="date-arrow">→</div>
              
              <div className="date-input-group">
                <label htmlFor="end-date">End Date</label>
                <input
                  id="end-date"
                  type="date"
                  value={formatDateForInput(localEndDate)}
                  onChange={handleEndDateChange}
                  className="date-input"
                  min={localStartDate}
                />
                </div>
              </div>
              </div>
        )}
        
        {showDayPicker && scheduleConfirmed && (
          <div className="day-picker-section">
            <div className="day-buttons-row">
              {dayOptions.map(day => (
          <button
                  key={day.value}
                  className={`day-button ${selectedDays.has(day.value) ? 'selected' : ''}`}
                  onClick={() => toggleDay(day.value)}
                  title={day.full}
                >
                  {day.label}
          </button>
        ))}
            </div>
          </div>
        )}
      </div>
      )}

      {/* Task List View */}
      {(() => {
        console.log('🏗️ Main layout decision:', {
          planStarted,
          planGenerated,
          generatedTasksCount: generatedTasks.length
        });
        
        if (planStarted) {
          console.log('✅ Rendering TASK LIST VIEW (planStarted = true)');
          return (
            <div className="task-list-view">
          {/* Today Section */}
          <div className="today-section">
            <h2 className="section-title">Today</h2>
            {(() => {
              const todayTasks = getTasksForToday();
              
              if (todayTasks.length === 0) {
                const upcomingTasks = getUpcomingTasks(3);
                return (
                  <div className="no-tasks-today">
                    <p className="no-tasks-message">
                      There are no tasks due today. Get ahead by doing some of these tasks up next:
                    </p>
                    <div className="upcoming-tasks-preview">
                      {upcomingTasks.map(task => renderTaskCard(task))}
                </div>
                </div>
                );
              }
              
              const todayDateString = getTodayString();
              const timeUsage = calculateDailyTimeUsage(todayDateString);
              
              const isWritePaperGoal = selectedGoal === 'Write a paper';
              
              return (
                <div className="today-tasks">
                  {todayTasks.map(task => renderTaskCard(task))}
                  {todayTasks.length > 0 && !isWritePaperGoal && timeUsage.hasRemainingTime && renderRemainingTimeCard(todayDateString, timeUsage.remainingMinutes)}
                </div>
              );
            })()}
              </div>

          {/* Coming Up Section */}
          <div className="other-days-section">
            <h2 className="section-title">Coming Up</h2>
            {(() => {
              const tasksByDate = getTasksByDate();
              const sortedDates = Object.keys(tasksByDate).sort();
              
              if (sortedDates.length === 0) {
                return (
                  <div className="no-upcoming-tasks">
                    <p>All tasks are completed or due today!</p>
                      </div>
                );
              }
              
              return sortedDates.map(dateString => {
                const date = new Date(dateString);
                const displayDate = date.toLocaleDateString('en-US', { 
                  weekday: 'short', 
                  month: 'short', 
                  day: 'numeric' 
                });
                const tasks = tasksByDate[dateString];
                
                const timeUsage = calculateDailyTimeUsage(dateString);
                const isWritePaperGoal = selectedGoal === 'Write a paper';
                
                return (
                  <div key={dateString} className="date-group">
                    <h3 className="date-header">{displayDate}</h3>
                    <div className="date-tasks">
                      {tasks.map(task => renderTaskCard(task))}
                      {tasks.length > 0 && !isWritePaperGoal && timeUsage.hasRemainingTime && renderRemainingTimeCard(dateString, timeUsage.remainingMinutes)}
                    </div>
                  </div>
                );
              });
            })()}
          </div>
            </div>
          );
        } else {
          console.log('❌ Rendering TIMELINE VIEW (planStarted = false)');
          return (
            <div className="vertical-timeline">
        {timelineExpanded ? (
                    // Show expanded timeline with animated content
          (() => {
            // Group tasks by date
            const tasksByDate = {};
            generatedTasks.forEach(task => {
              const dateKey = task.dateObj.toISOString().split('T')[0];
              if (!tasksByDate[dateKey]) {
                tasksByDate[dateKey] = [];
              }
              tasksByDate[dateKey].push(task);
            });

            // For custom goals, show all working days even if empty
            const isWritePaperGoal = selectedGoal === 'Write a paper';
            let allDates;
            
            if (!isWritePaperGoal) {
              // Get all working dates
              const workingDates = [];
              Array.from(selectedDays).forEach(day => {
                const datesForDay = getDatesForDay(day);
                workingDates.push(...datesForDay);
              });
              workingDates.sort((a, b) => a.getTime() - b.getTime());
              
              // Convert to date strings and ensure all are included
              const workingDateStrings = workingDates.map(date => date.toISOString().split('T')[0]);
              const taskDateStrings = Object.keys(tasksByDate);
              
              // Combine and deduplicate
              allDates = [...new Set([...workingDateStrings, ...taskDateStrings])].sort();
            } else {
              // For research paper, only show dates with tasks
              allDates = Object.keys(tasksByDate).sort();
            }
            
            return allDates.map((dateString, index) => {
              const date = new Date(dateString);
              const displayDate = formatDisplayDate(dateString);
              const dateTasks = tasksByDate[dateString] || [];
              const isLastDate = index === allDates.length - 1;
              
              // Get subgroups for this date
              const dateSubgroups = new Set();
              dateTasks.forEach(task => {
                if (task.stepTitle && !task.isSubmission) {
                  dateSubgroups.add(task.stepTitle);
                }
              });
                
                return (
                <div key={dateString}>
                  <div className="timeline-item working-date-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                      <div 
                        id={`timeline-date-${dateString}`}
                        className="timeline-date"
                      >{displayDate}</div>
                      
                      {/* Content based on animation phase */}
                      <div className="date-tasks">
                        {animationPhase === 'adding-subgroups' && (
                          // Show subgroups being added
                          Array.from(dateSubgroups).map(stepTitle => {
                            const subgroupKey = `${dateString}-${stepTitle}`;
                            const isVisible = subgroupsAdded.has(subgroupKey);
                            
                            return isVisible ? (
                              <div 
                                key={subgroupKey}
                                className="subgroup-placeholder animating-in"
                                style={{
                                  borderColor: getPhaseColor(stepTitle).border,
                                  backgroundColor: getPhaseColor(stepTitle).bg
                                }}
                              >
                                <div 
                                  className="task-group-pill large"
                                  style={{
                                    backgroundColor: getPhaseColor(stepTitle).bg,
                                    color: getPhaseColor(stepTitle).text,
                                    borderColor: getPhaseColor(stepTitle).border
                                  }}
                                >{stepTitle}</div>
                                <div className="subgroup-loading">Adding tasks...</div>
                              </div>
                            ) : null;
                          })
                        )}
                        
                        {(animationPhase === 'adding-tasks' || animationPhase === 'complete') && (
                          // Show tasks being added or final result
                          (() => {
                            const result = [];
                            const tasksBySubgroup = {};
                            
                            // Group tasks by subgroup for this date
                            dateTasks.forEach(task => {
                              const subgroupKey = task.stepTitle || 'no-subgroup';
                              if (!tasksBySubgroup[subgroupKey]) {
                                tasksBySubgroup[subgroupKey] = [];
                              }
                              tasksBySubgroup[subgroupKey].push(task);
                            });
                            
                            // Render each subgroup
                            Object.keys(tasksBySubgroup).forEach(subgroupTitle => {
                              const subgroupTasks = tasksBySubgroup[subgroupTitle];
                              const subgroupKey = `${dateString}-${subgroupTitle}`;
                              
                              // Count how many tasks from this subgroup have been added
                              const addedTasksInSubgroup = subgroupTasks.filter(task => tasksAdded.has(task.id));
                              const allSubgroupTasksAdded = addedTasksInSubgroup.length === subgroupTasks.length;
                              
                              // Show placeholder if not all tasks are added yet
                              if (animationPhase === 'adding-tasks' && 
                                  currentSubgroups[subgroupKey] && 
                                  !allSubgroupTasksAdded && 
                                  addedTasksInSubgroup.length === 0) {
                                result.push(
                                  <div 
                                    key={`placeholder-${subgroupKey}`}
                                    className="subgroup-placeholder"
                                    style={{
                                      borderColor: getPhaseColor(subgroupTitle).border,
                                      backgroundColor: getPhaseColor(subgroupTitle).bg
                                    }}
                                  >
                                    <div 
                                      className="task-group-pill large"
                                      style={{
                                        backgroundColor: getPhaseColor(subgroupTitle).bg,
                                        color: getPhaseColor(subgroupTitle).text,
                                        borderColor: getPhaseColor(subgroupTitle).border
                                      }}
                                    >{subgroupTitle}</div>
                                    <div className="subgroup-loading">Adding tasks...</div>
                                  </div>
                                );
                              }
                              
                              // Show individual tasks that have been added
                              subgroupTasks.forEach(task => {
                                                const shouldShow = animationPhase === 'complete' || tasksAdded.has(task.id);
                const isAnimating = tasksAdded.has(task.id) && animationPhase === 'adding-tasks';
                                
                                if (shouldShow) {
                                  console.log(`🎯 Rendering task ${task.id}: "${task.title}" - Phase: ${animationPhase}, IsAnimating: ${isAnimating}, InTasksAdded: ${tasksAdded.has(task.id)}`);
                                  
                                                                    const isExpanded = expandedTaskId === task.id;
                                  
                                  result.push(
                                    <div 
                                      key={task.id} 
                                      className={`task-card simple ${isAnimating ? 'animating-in' : ''} ${isExpanded ? 'expanded' : ''} ${draggedTask?.id === task.id ? 'dragging' : ''} ${dragOverTask?.id === task.id ? 'drag-over' : ''} ${completedTasks.has(task.id) ? 'completed' : ''} ${planStarted ? 'with-completion' : ''}`}
                                      draggable={true}
                                      onDragStart={(e) => handleDragStart(e, task)}
                                      onDragEnd={handleDragEnd}
                                      onDragOver={handleDragOver}
                                      onDragEnter={(e) => handleDragEnter(e, task)}
                                      onDragLeave={handleDragLeave}
                                      onDrop={(e) => handleDrop(e, task)}
                                      onClick={() => handleTaskClick(task)}
                                    >
                                      {planStarted && (
                                        <div className="task-completion-circle" onClick={(e) => {
                                          e.stopPropagation();
                                          toggleTaskCompletion(task.id);
                                        }}>
                                          {completedTasks.has(task.id) && <span className="completion-checkmark">✓</span>}
                                        </div>
                                      )}
                                      <div className="task-card-header">
                                        <div className="task-title simple">
                                          {isExpanded && editingField?.taskId === task.id && editingField?.field === 'title' ? (
                                            <input
                                              type="text"
                                              value={editingValue}
                                              onChange={handleFieldChange}
                                              onBlur={handleFieldBlur}
                                              onKeyDown={handleFieldKeyDown}
                                              onClick={(e) => e.stopPropagation()}
                                              className="inline-edit-input task-title-input"
                                              autoFocus
                                            />
                                          ) : (
                              <span 
                                              className={isExpanded ? "editable-field" : ""}
                                              onClick={isExpanded ? (e) => handleFieldClick(e, task, 'title') : undefined}
                              >
                                              {task.title}
                              </span>
                            )}
                        </div>
                                        <span className="delete-icon" onClick={(e) => {
                                          e.stopPropagation();
                                          handleDeleteClick(task);
                                        }}>
                                          <Trash2 size={11} />
                                        </span>
                                      </div>
                                      {task.stepTitle && (
                                        <div 
                                          className="task-group-pill"
                                          style={{
                                            backgroundColor: getPhaseColor(task.stepTitle).bg,
                                            color: getPhaseColor(task.stepTitle).text,
                                            borderColor: getPhaseColor(task.stepTitle).border
                                          }}
                                        >{task.stepTitle}</div>
                                      )}
                                      
                                      {isExpanded && (
                                        <div className="task-expanded-content">
                                          <div className="task-meta-inline">
                                            <div className="task-date-inline">
                                              📅 
                                              {editingField?.taskId === task.id && editingField?.field === 'date' ? (
                                                <input
                                                  type="text"
                                                  value={editingValue}
                                                  onChange={handleFieldChange}
                                                  onBlur={handleFieldBlur}
                                                  onKeyDown={handleFieldKeyDown}
                                                  onClick={(e) => e.stopPropagation()}
                                                  className="inline-edit-input"
                                                  autoFocus
                                                />
                                              ) : (
                        <span 
                                                  className="editable-field"
                                                  onClick={(e) => handleFieldClick(e, task, 'date')}
                        >
                                                  {task.date}
                        </span>
                                              )}
                                            </div>
                                            <div className="task-duration-inline">
                                              ⏱️ 
                                              {editingField?.taskId === task.id && editingField?.field === 'duration' ? (
                                                <input
                                                  type="text"
                                                  value={editingValue}
                                                  onChange={handleFieldChange}
                                                  onBlur={handleFieldBlur}
                                                  onKeyDown={handleFieldKeyDown}
                                                  onClick={(e) => e.stopPropagation()}
                                                  className="inline-edit-input"
                                                  autoFocus
                                                />
                                              ) : (
                                                <span 
                                                  className="editable-field"
                                                  onClick={(e) => handleFieldClick(e, task, 'duration')}
                                                >
                                                  {task.duration}
                                                </span>
                                              )}
                      </div>
                    </div>
                    
                                          {task.example && (
                                            <div className="task-example-inline">
                                              <div className="example-header">💡 Example</div>
                                              <div className="example-text">{task.example}</div>
                                            </div>
                                          )}
                    </div>
                                      )}
                                    </div>
                                  );
                                } else {
                                  console.log(`🚫 NOT rendering task ${task.id}: "${task.title}" - Phase: ${animationPhase}, InTasksAdded: ${tasksAdded.has(task.id)}`);
                                }
                              });
                            });
                            
                            // Add remaining time card if there's time left and this day has tasks (only for custom goals)
                            if (animationPhase === 'complete' && dateTasks.length > 0) {
                              const isWritePaperGoal = selectedGoal === 'Write a paper';
                              if (!isWritePaperGoal) {
                                const timeUsage = calculateDailyTimeUsage(dateString);
                                if (timeUsage.hasRemainingTime) {
                                  result.push(renderRemainingTimeCard(dateString, timeUsage.remainingMinutes));
                                }
                              }
                            }
                            
                            return result;
                          })()
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {!isLastDate && (
                    <div className="timeline-line-section">
                      <div className="vertical-line"></div>
                    </div>
                  )}
                  </div>
                );
            });
          })()
        ) : scheduleConfirmed ? (
          // Collapsed view for duration selection - show working days count
          <>
            {/* Start Date */}
            <div className="timeline-item start-item">
              <div className="timeline-dot"></div>
              <div className="timeline-content">
                <div className={`timeline-date ${isAnimating ? 'animating' : ''}`}>{startDisplayDate}</div>
            </div>
                    </div>
                    
            {/* Vertical Line with Working Days Count */}
            <div className="timeline-line-section empty-timeline">
              <div className="vertical-line"></div>
              <div className="days-display">
                <span className="days-text">{calculateWorkingDays().replace(' day', ' working day')}</span>
              </div>
                      </div>
                      
            {/* End Date with Submit Task */}
            <div className="timeline-item end-item">
              <div className="timeline-dot"></div>
              <div className="timeline-content">
                <div className={`timeline-date ${isAnimating ? 'animating' : ''}`}>{endDisplayDate}</div>
                {submitTask && (
                  <div className="submit-task-card">
                    <div className="task-title">{submitTask.title}</div>
                    <div className="task-description">{submitTask.description}</div>
                    <div className="task-duration">{submitTask.duration}</div>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : selectedDays.size === 0 ? (
          // Show start and end dates when no working days selected
          <>
            {/* Start Date */}
            <div className="timeline-item start-item">
              <div className="timeline-dot"></div>
              <div className="timeline-content">
                <div className={`timeline-date ${isAnimating ? 'animating' : ''}`}>{startDisplayDate}</div>
                </div>
              </div>

            {/* Vertical Line with Days Count */}
            <div className="timeline-line-section empty-timeline">
              <div className="vertical-line"></div>
              <div className="days-display">
                <span className={`days-text ${isAnimating ? 'animating' : ''}`}>{totalDays} days</span>
              </div>
                      </div>
                      
            {/* End Date with Submit Task */}
            <div className="timeline-item end-item">
              <div className="timeline-dot"></div>
              <div className="timeline-content">
                <div className={`timeline-date ${isAnimating ? 'animating' : ''}`}>{endDisplayDate}</div>
                {submitTask && (
                  <div className="submit-task-card">
                    <div className="task-title">{submitTask.title}</div>
                    <div className="task-description">{submitTask.description}</div>
                    <div className="task-duration">{submitTask.duration}</div>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          // Show start date, working dates, and end date
          (() => {
            const workingDates = getSelectedWorkingDates();
            const startDateObj = new Date(localStartDate);
            const endDateObj = new Date(localEndDate);
            
            // Get intermediate working dates (exclude start and end dates)
            const intermediateWorkingDates = workingDates.filter(date => {
              const dateString = date.toISOString().split('T')[0];
              const startString = startDateObj.toISOString().split('T')[0];
              const endString = endDateObj.toISOString().split('T')[0];
              return dateString !== startString && dateString !== endString;
            });
            
            // Add dates that are being removed (for exit animation)
            const datesBeingRemoved = [];
            Array.from(removingDates).forEach(dateString => {
              const date = new Date(dateString);
              const startString = startDateObj.toISOString().split('T')[0];
              const endString = endDateObj.toISOString().split('T')[0];
              // Only add intermediate dates that are being removed
              if (dateString !== startString && dateString !== endString) {
                if (!intermediateWorkingDates.some(d => d.toISOString().split('T')[0] === dateString)) {
                  datesBeingRemoved.push(date);
                }
              }
            });
            
            // Combine and sort intermediate dates
            const allIntermediateDates = [...intermediateWorkingDates, ...datesBeingRemoved];
            allIntermediateDates.sort((a, b) => a.getTime() - b.getTime());
            
            const result = [];
            
            // Always show start date
            result.push(
              <div key="start-date">
                <div className="timeline-item start-item">
                  <div className="timeline-dot"></div>
                  <div className="timeline-content">
                    <div className={`timeline-date ${isAnimating ? 'animating' : ''}`}>{startDisplayDate}</div>
                  </div>
                </div>
                {(allIntermediateDates.length > 0 || startDateObj.toISOString().split('T')[0] !== endDateObj.toISOString().split('T')[0]) && (
                  <div className="timeline-line-section">
                    <div className="vertical-line"></div>
                        </div>
                      )}
          </div>
          );
            
            // Show intermediate working dates
            allIntermediateDates.forEach((date, index) => {
              const dateString = date.toISOString().split('T')[0];
              const displayDate = formatDisplayDate(dateString);
              const isAnimatingIn = animatingDates.has(dateString);
              const isAnimatingOut = removingDates.has(dateString);
              const isLastIntermediate = index === allIntermediateDates.length - 1;
              
              result.push(
                <div key={dateString}>
                  <div className={`timeline-item working-date-item intermediate-date ${isAnimatingIn ? 'animating-in' : ''} ${isAnimatingOut ? 'animating-out' : ''}`}>
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                      <div className="timeline-date intermediate-text">
                        {displayDate}
            </div>
                      </div>
      </div>

                  {(isLastIntermediate || index < allIntermediateDates.length - 1) && (
                    <div className={`timeline-line-section ${!isLastIntermediate ? 'tight-spacing' : ''}`}>
                      <div className="vertical-line"></div>
                    </div>
                  )}
          </div>
          );
            });
            
            // Always show end date (only if different from start date)
            if (startDateObj.toISOString().split('T')[0] !== endDateObj.toISOString().split('T')[0]) {
              result.push(
                <div key="end-date">
                  <div className="timeline-item end-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                      <div className={`timeline-date ${isAnimating ? 'animating' : ''}`}>{endDisplayDate}</div>
                      {submitTask && (
                        <div className="submit-task-card">
                          <div className="task-title">{submitTask.title}</div>
                          <div className="task-description">{submitTask.description}</div>
                          <div className="task-duration">{submitTask.duration}</div>
      </div>
                      )}
                    </div>
            </div>
          </div>
          );
            }
            
            return result;
          })()
        )}
            </div>
          );
        }
      })()}
      </div>{/* End Scrollable Content Container */}

      {/* Floating Add Task Button - Show after plan is generated */}
      {planGenerated && (
                    <button 
          className="floating-add-button"
          onClick={openAddTaskModal}
          title="Add Custom Task"
                    >
          +
                    </button>
      )}

      {/* Add Task Modal */}
      {showAddTaskModal && (
        <div className="modal-overlay" onClick={closeAddTaskModal}>
          <div className="add-task-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Custom Task</h3>
              <button className="close-modal" onClick={closeAddTaskModal}>✕</button>
                  </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label htmlFor="task-title">Task Title *</label>
                <input
                  id="task-title"
                  type="text"
                  value={newTask.title}
                  onChange={(e) => handleNewTaskChange('title', e.target.value)}
                  placeholder="Enter task title..."
                  autoFocus
                />
            </div>

              <div className="form-group">
                <label htmlFor="task-date">Date *</label>
                <input
                  id="task-date"
                  type="date"
                  value={newTask.date}
                  onChange={(e) => handleNewTaskChange('date', e.target.value)}
                  min={startDate}
                  max={endDate}
                />
          </div>

                            <div className="form-group">
                <label htmlFor="task-duration">Duration</label>
                <select
                  id="task-duration"
                  value={newTask.duration}
                  onChange={(e) => handleNewTaskChange('duration', e.target.value)}
                >
                  <option value="15 min">15 min</option>
                  <option value="30 min">30 min</option>
                  <option value="45 min">45 min</option>
                  <option value="1 hour">1 hour</option>
                  <option value="1.25 hours">1.25 hours</option>
                  <option value="1.5 hours">1.5 hours</option>
                  <option value="1.75 hours">1.75 hours</option>
                  <option value="2 hours">2 hours</option>
                  <option value="2.5 hours">2.5 hours</option>
                  <option value="3 hours">3 hours</option>
                  <option value="3.5 hours">3.5 hours</option>
                  <option value="4 hours">4 hours</option>
                </select>
              </div>

              <div className="form-group">
                <label>Category</label>
                {isCreatingNewCategory ? (
                  <div className="new-category-creation">
                    <div className="new-category-input">
                      <input
                        type="text"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        placeholder="Enter new category name..."
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleCreateNewCategory();
                          } else if (e.key === 'Escape') {
                            handleCancelNewCategory();
                          }
                        }}
                      />
                      <div className="new-category-buttons">
                        <button 
                          type="button" 
                          className="confirm-new-category" 
                          onClick={handleCreateNewCategory}
                          disabled={!newCategoryName.trim()}
                        >
                          ✓
      </button>
                        <button 
                          type="button" 
                          className="cancel-new-category" 
                          onClick={handleCancelNewCategory}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                    
                    <div className="color-picker-section">
                      <label className="color-picker-label">Choose a color:</label>
                      <div className="color-picker-options">
                        {categoryColorOptions.map((color, index) => (
                          <button
                            key={index}
                            type="button"
                            className={`color-option ${selectedCategoryColor === index ? 'selected' : ''}`}
                            style={{
                              backgroundColor: color.border,
                              borderColor: color.border
                            }}
                            onClick={() => setSelectedCategoryColor(index)}
                            title={`Color ${index + 1}`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="category-pills">
                    {getExistingCategories().map(category => (
                      <button
                        key={category}
                        type="button"
                        className={`category-pill ${newTask.stepTitle === category ? 'selected' : ''}`}
                        onClick={() => handleNewTaskChange('stepTitle', category)}
                        style={{
                          backgroundColor: newTask.stepTitle === category ? getPhaseColor(category).bg : 'transparent',
                          color: newTask.stepTitle === category ? getPhaseColor(category).text : '#495057',
                          borderColor: newTask.stepTitle === category ? getPhaseColor(category).border : '#dee2e6'
                        }}
                      >
                        {category}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="category-pill create-new-pill"
                      onClick={() => handleNewTaskChange('stepTitle', 'CREATE_NEW')}
                    >
                      + Create new category
                    </button>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="task-notes">Notes</label>
                <textarea
                  id="task-notes"
                  value={newTask.notes}
                  onChange={(e) => handleNewTaskChange('notes', e.target.value)}
                  placeholder="Add notes or details for this task..."
                  rows={3}
                />
              </div>
            </div>

            <div className="modal-footer">
              <button 
                className="add-button" 
                onClick={addNewTask}
                disabled={!newTask.title.trim() || !newTask.date}
              >
                Add Task
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Action Buttons Footer */}
      <div className="task-list-footer">
        {/* Action Buttons */}
      {!scheduleConfirmed ? (
        <button 
          className="confirm-schedule-btn"
          onClick={() => setScheduleConfirmed(true)}
          disabled={selectedDays.size === 0}
        >
          Confirm work schedule
      </button>
      ) : !planGenerated ? (
        <button 
          className="confirm-schedule-btn"
          disabled={!selectedDuration || isGeneratingPlan}
          onClick={generatePlan}
        >
          {isGeneratingPlan ? 'Generating plan...' : 'Confirm and generate plan'}
      </button>
      ) : !planStarted ? (
        <button 
          className="confirm-schedule-btn"
          onClick={() => {
            console.log('🎯 Start Plan button clicked');
            startPlan();
          }}
        >
          Start Plan
        </button>
      ) : null}
      </div>{/* End Fixed Footer */}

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

      {/* Calendar Modal */}
      <TaskCalendar
        tasks={generatedTasks}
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

      {/* Floating Undo/Redo Buttons */}
      {hasChanges && planGenerated && (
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

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={cancelDelete}>
          <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Delete Task</h3>
            <p>Are you sure you want to delete "{taskToDelete?.title}"?</p>
            <p className="warning-text">This action cannot be undone.</p>
            <div className="modal-buttons">
              <button className="cancel-btn" onClick={cancelDelete}>Cancel</button>
              <button className="delete-btn" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default TaskList;