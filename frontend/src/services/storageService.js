import { initialData } from '../data/mockData';

class StorageService {
  constructor() {
    this.initializeStorage();
  }

  initializeStorage() {
    const storedData = localStorage.getItem('studentPortalData');
    if (!storedData) {
      // Ensure all students have registeredCourses array
      const data = { ...initialData };
      
      // Initialize registeredCourses for all students if not present
      data.users.forEach(user => {
        if (user.role === 'student' && !user.registeredCourses) {
          user.registeredCourses = [];
        }
      });
      
      // Initialize enrolledStudents for all courses if not present
      data.courses.forEach(course => {
        if (!course.enrolledStudents) {
          course.enrolledStudents = [];
        }
      });
      
      localStorage.setItem('studentPortalData', JSON.stringify(data));
    }
  }

  getData() {
    const data = localStorage.getItem('studentPortalData');
    return data ? JSON.parse(data) : { users: [], courses: [], attendance: [], results: [] };
  }

  saveData(data) {
    localStorage.setItem('studentPortalData', JSON.stringify(data));
  }

  // Specific getters with safe defaults
  getUsers() {
    const data = this.getData();
    return data?.users || [];
  }

  getCourses() {
    const data = this.getData();
    return data?.courses || [];
  }

  getAttendance() {
    const data = this.getData();
    return data?.attendance || [];
  }

  getResults() {
    const data = this.getData();
    return data?.results || [];
  }

  // Specific setters
  updateAttendance(newAttendance) {
    const data = this.getData();
    data.attendance = newAttendance;
    this.saveData(data);
  }

  updateResults(newResults) {
    const data = this.getData();
    data.results = newResults;
    this.saveData(data);
  }

  addUser(newUser) {
    const data = this.getData();
    
    // Initialize users array if it doesn't exist
    if (!data.users) {
      data.users = [];
    }
    
    // Ensure student has registeredCourses array
    if (newUser.role === 'student' && !newUser.registeredCourses) {
      newUser.registeredCourses = [];
    }
    
    data.users.push(newUser);
    this.saveData(data);
  }
}

export default new StorageService();