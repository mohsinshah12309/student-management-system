const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

class ApiService {
  // Auth
  async login(username, password) {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    return await response.json();
  }

  // Users
  async getUsers() {
    const response = await fetch(`${API_BASE_URL}/users`);
    return await response.json();
  }

  async createUser(userData) {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return await response.json();
  }

  // Courses
  async getCourses() {
    const response = await fetch(`${API_BASE_URL}/courses`);
    return await response.json();
  }

  async createCourse(courseData) {
    const response = await fetch(`${API_BASE_URL}/courses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(courseData)
    });
    return await response.json();
  }

  async assignTeacher(courseId, teacherUsername) {
    const response = await fetch(`${API_BASE_URL}/courses/${courseId}/teacher`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ teacher: teacherUsername })
    });
    return await response.json();
  }

  // Registration
  async registerCourse(studentRoll, courseId) {
    const response = await fetch(`${API_BASE_URL}/register-course`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentRoll, courseId })
    });
    return await response.json();
  }

  async unregisterCourse(studentRoll, courseId) {
    const response = await fetch(`${API_BASE_URL}/unregister-course`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentRoll, courseId })
    });
    return await response.json();
  }

  // Attendance
  async submitAttendance(courseId, date, attendanceRecords) {
    const response = await fetch(`${API_BASE_URL}/attendance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId, date, attendanceRecords })
    });
    return await response.json();
  }

  async getStudentAttendance(studentRoll, courseId = null) {
    let url = `${API_BASE_URL}/attendance/${studentRoll}`;
    if (courseId) {
      url += `?courseId=${courseId}`;
    }
    const response = await fetch(url);
    return await response.json();
  }

  // Results
  async submitResults(courseId, results) {
    const response = await fetch(`${API_BASE_URL}/results`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId, results })
    });
    return await response.json();
  }

  async getStudentResults(studentRoll, courseId = null) {
    let url = `${API_BASE_URL}/results/${studentRoll}`;
    if (courseId) {
      url += `?courseId=${courseId}`;
    }
    const response = await fetch(url);
    return await response.json();
  }
}

export default new ApiService();