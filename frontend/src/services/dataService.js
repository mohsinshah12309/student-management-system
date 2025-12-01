import apiService from './apiService';

class DataService {
  // User methods
  async getAllUsers() {
    try {
      return await apiService.getUsers();
    } catch (error) {
      console.error('Error fetching users:', error);
      return [];
    }
  }

  async getStudents() {
    const users = await this.getAllUsers();
    return users.filter(user => user.role === 'student');
  }

  async getTeachers() {
    const users = await this.getAllUsers();
    return users.filter(user => user.role === 'teacher');
  }

  async createUser(userData) {
    return await apiService.createUser(userData);
  }

  // Course methods
  async getAllCourses() {
    try {
      return await apiService.getCourses();
    } catch (error) {
      console.error('Error fetching courses:', error);
      return [];
    }
  }

  async getCoursesByTeacher(teacherUsername) {
    const courses = await this.getAllCourses();
    return courses.filter(course => course.teacher === teacherUsername);
  }

  async getAvailableCourses() {
    const courses = await this.getAllCourses();
    const currentSemester = this.getCurrentSemester();
    return courses.filter(course => 
      course.semester === currentSemester.id && course.teacher !== ''
    );
  }

  async getCoursesForRegistration(studentRoll) {
    const availableCourses = await this.getAvailableCourses();
    const student = await this.getUserByRollNumber(studentRoll);
    
    if (!student || !student.registeredCourses) {
      return availableCourses;
    }
    
    return availableCourses.filter(course => 
      !student.registeredCourses.includes(course.code)
    );
  }

  async createCourse(courseData) {
    return await apiService.createCourse(courseData);
  }

  async assignTeacherToCourse(courseId, teacherUsername) {
    return await apiService.assignTeacher(courseId, teacherUsername);
  }

  // Semester methods
  getCurrentSemester() {
    return { id: 'fall2025', name: 'Fall 2025' };
  }

  // Registration methods
  async registerStudentForCourse(studentRoll, courseId) {
    const result = await apiService.registerCourse(studentRoll, courseId);
    return result.success;
  }

  async unregisterStudentFromCourse(studentRoll, courseId) {
    const result = await apiService.unregisterCourse(studentRoll, courseId);
    return result.success;
  }

  async getStudentRegisteredCourses(studentRoll) {
    const student = await this.getUserByRollNumber(studentRoll);
    if (!student || !student.registeredCourses) {
      return [];
    }
    
    const courses = await this.getAllCourses();
    return courses.filter(course => 
      student.registeredCourses.includes(course.code)
    );
  }

  async getEnrolledStudents(courseId) {
    const course = await this.getCourseById(courseId);
    if (!course || !course.enrolledStudents) {
      return [];
    }
    
    const users = await this.getAllUsers();
    return course.enrolledStudents.map(roll => 
      users.find(user => user.rollNumber === roll)
    ).filter(Boolean);
  }

  async getCourseById(courseId) {
    const courses = await this.getAllCourses();
    return courses.find(course => course.code === courseId);
  }

  async getUserByRollNumber(rollNumber) {
    const users = await this.getAllUsers();
    return users.find(user => user.rollNumber === rollNumber);
  }

  // Attendance methods
  async getStudentAttendance(studentRoll, courseId = null) {
    try {
      return await apiService.getStudentAttendance(studentRoll, courseId);
    } catch (error) {
      console.error('Error fetching attendance:', error);
      return [];
    }
  }

  async calculateAttendancePercentage(studentRoll, courseId = null) {
    const studentAttendance = await this.getStudentAttendance(studentRoll, courseId);
    
    if (studentAttendance.length === 0) return 0;
    
    const presentCount = studentAttendance.filter(record => record.status === 'present').length;
    return Math.round((presentCount / studentAttendance.length) * 100);
  }

  getAttendanceStatus(percentage) {
    if (percentage >= 80) return { text: 'Good', variant: 'success', debar: false };
    if (percentage >= 70) return { text: 'Satisfactory', variant: 'warning', debar: false };
    if (percentage >= 60) return { text: 'At Risk', variant: 'danger', debar: false };
    return { text: 'Debarred', variant: 'dark', debar: true };
  }

  async markAttendance(courseId, date, attendanceRecords) {
    const result = await apiService.submitAttendance(courseId, date, attendanceRecords);
    return result.success;
  }

  // Result methods
  async getStudentResults(studentRoll, courseId = null) {
    try {
      return await apiService.getStudentResults(studentRoll, courseId);
    } catch (error) {
      console.error('Error fetching results:', error);
      return [];
    }
  }

  async submitMarks(courseId, results) {
    const result = await apiService.submitResults(courseId, results);
    return result.success;
  }

  calculateGrade(totalMarks, thresholds = null) {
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
  }

  calculateTotalMarks(marks) {
    const quiz = parseInt(marks.quiz) || 0;
    const assignment = parseInt(marks.assignment) || 0;
    const midterm = parseInt(marks.midterm) || 0;
    const final = parseInt(marks.final) || 0;
    
    return quiz + assignment + midterm + final;
  }

  async calculateAverageGrade(studentRoll) {
    const results = await this.getStudentResults(studentRoll);
    
    if (results.length === 0) return 'N/A';
    
    const gradePoints = {
      'A+': 4.0,
      'A': 3.7,
      'B+': 3.3,
      'B': 3.0,
      'C': 2.0,
      'D': 1.0,
      'F': 0.0
    };
    
    const totalPoints = results.reduce((sum, result) => {
      return sum + (gradePoints[result.grade] || 0);
    }, 0);
    
    const average = totalPoints / results.length;
    
    if (average >= 3.7) return 'A+';
    if (average >= 3.3) return 'A';
    if (average >= 3.0) return 'B+';
    if (average >= 2.0) return 'B';
    if (average >= 1.0) return 'C';
    return 'F';
  }

  async calculateGPA(studentRoll) {
    const results = await this.getStudentResults(studentRoll);
    
    if (results.length === 0) return '0.0';
    
    const gradePoints = {
      'A+': 4.0,
      'A': 3.7,
      'B+': 3.3,
      'B': 3.0,
      'C': 2.0,
      'D': 1.0,
      'F': 0.0
    };
    
    const totalPoints = results.reduce((sum, result) => {
      return sum + (gradePoints[result.grade] || 0);
    }, 0);
    
    return (totalPoints / results.length).toFixed(1);
  }

  // Statistics methods
  async getStudentDashboardStats(studentRoll) {
    const registeredCourses = await this.getStudentRegisteredCourses(studentRoll);
    const totalCourses = registeredCourses.length;
    
    let totalAttendance = 0;
    let debarredCourses = 0;
    let alerts = 0;
    
    for (const course of registeredCourses) {
      const attendancePercent = await this.calculateAttendancePercentage(studentRoll, course.code);
      totalAttendance += attendancePercent;
      
      const status = this.getAttendanceStatus(attendancePercent);
      if (status.debar) {
        debarredCourses++;
        alerts++;
      }
      
      // Check for low grades
      const results = await this.getStudentResults(studentRoll, course.code);
      const result = results[0];
      if (result && (result.grade === 'D' || result.grade === 'F')) {
        alerts++;
      }
    }
    
    const averageAttendance = totalCourses > 0 ? Math.round(totalAttendance / totalCourses) : 0;
    const averageGrade = await this.calculateAverageGrade(studentRoll);
    const gpa = await this.calculateGPA(studentRoll);
    
    return {
      totalCourses,
      averageAttendance,
      averageGrade,
      gpa,
      debarredCourses,
      alerts
    };
  }
}

export default new DataService();