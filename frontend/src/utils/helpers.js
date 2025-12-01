// Format percentage with proper rounding
export const formatPercentage = (value, decimals = 1) => {
  return `${Number(value).toFixed(decimals)}%`;
};

// Format date to readable string
export const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

// Calculate grade based on marks and thresholds
export const calculateGrade = (totalMarks, thresholds = null) => {
  const defaultThresholds = {
    A: 85,
    B: 70,
    C: 60,
    D: 50,
    F: 0
  };

  const th = thresholds || defaultThresholds;

  if (totalMarks >= th.A) return 'A+';
  if (totalMarks >= th.B) return 'A';
  if (totalMarks >= th.C) return 'B+';
  if (totalMarks >= th.D) return 'B';
  return 'C';
};

// Get grade color variant for Bootstrap
export const getGradeVariant = (grade) => {
  switch (grade) {
    case 'A+':
    case 'A':
      return 'success';
    case 'B+':
    case 'B':
      return 'primary';
    case 'C+':
    case 'C':
      return 'warning';
    default:
      return 'danger';
  }
};

// Get attendance status and color
export const getAttendanceStatus = (percentage) => {
  if (percentage >= 85) return { status: 'Good', variant: 'success' };
  if (percentage >= 75) return { status: 'Satisfactory', variant: 'warning' };
  if (percentage >= 65) return { status: 'At Risk', variant: 'danger' };
  return { status: 'Poor', variant: 'dark' };
};

// Validate email format
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Generate random ID
export const generateId = () => {
  return Date.now() + Math.floor(Math.random() * 1000);
};

// Calculate average from array of numbers
export const calculateAverage = (numbers) => {
  if (!numbers.length) return 0;
  const sum = numbers.reduce((a, b) => a + b, 0);
  return sum / numbers.length;
};

// Debounce function for search inputs
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Local storage helpers
export const getFromStorage = (key, defaultValue = null) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    return defaultValue;
  }
};

export const setToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error('Error writing to localStorage:', error);
    return false;
  }
};

// File size formatter
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Time ago formatter
export const timeAgo = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);

  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + ' years ago';
  
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + ' months ago';
  
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + ' days ago';
  
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + ' hours ago';
  
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + ' minutes ago';
  
  return Math.floor(seconds) + ' seconds ago';
};