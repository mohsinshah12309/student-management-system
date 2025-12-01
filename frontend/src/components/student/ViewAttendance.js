import React, { useState, useEffect } from 'react';
import { Table, Card, ProgressBar, Form } from 'react-bootstrap';
import Layout from '../common/Layout';
import storageService from '../../services/storageService';
import { useAuth } from '../auth/AuthContext';

const ViewAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('all');
  const { currentUser } = useAuth();

  const sidebarItems = [
    { path: '/student-dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/view-attendance', label: 'Attendance', icon: '✅' },
    { path: '/view-results', label: 'Results', icon: '📝' }
  ];

  useEffect(() => {
    const allAttendance = storageService.getAttendance();
    const studentAttendance = allAttendance.filter(
      record => record.studentId === currentUser.id
    );
    setAttendance(studentAttendance);

    const allCourses = storageService.getCourses();
    setCourses(allCourses);
  }, [currentUser]);

  const calculateCoursePercentage = (courseId) => {
    const courseAttendance = attendance.filter(record => 
      courseId === 'all' ? true : record.courseId === courseId
    );
    
    if (courseAttendance.length === 0) return 0;
    
    const presentCount = courseAttendance.filter(record => record.status === 'present').length;
    return Math.round((presentCount / courseAttendance.length) * 100);
  };

  const getCourseName = (courseId) => {
    const course = courses.find(c => c.id === courseId);
    return course ? course.name : courseId;
  };

  const filteredAttendance = selectedCourse === 'all' 
    ? attendance 
    : attendance.filter(record => record.courseId === selectedCourse);

  return (
    <Layout sidebarItems={sidebarItems}>
      <div className="mb-4">
        <h2>My Attendance</h2>
        <p className="text-muted">View your attendance records</p>
      </div>

      <Card className="shadow-sm mb-4">
        <Card.Body>
          <Form.Group className="mb-3">
            <Form.Label>Filter by Course</Form.Label>
            <Form.Select 
              value={selectedCourse} 
              onChange={(e) => setSelectedCourse(e.target.value)}
            >
              <option value="all">All Courses</option>
              {courses.map(course => (
                <option key={course.id} value={course.id}>
                  {course.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <div className="mb-3">
            <strong>Overall Attendance: </strong>
            {calculateCoursePercentage('all')}%
            <ProgressBar 
              now={calculateCoursePercentage('all')} 
              variant={calculateCoursePercentage('all') >= 75 ? 'success' : 'warning'}
              className="mt-1"
            />
          </div>
        </Card.Body>
      </Card>

      <Card className="shadow-sm">
        <Card.Body>
          <Table responsive striped>
            <thead>
              <tr>
                <th>Date</th>
                <th>Course</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredAttendance.map(record => (
                <tr key={record.id}>
                  <td>{new Date(record.date).toLocaleDateString()}</td>
                  <td>{getCourseName(record.courseId)}</td>
                  <td>
                    <span className={`badge ${record.status === 'present' ? 'bg-success' : 'bg-danger'}`}>
                      {record.status.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredAttendance.length === 0 && (
                <tr>
                  <td colSpan="3" className="text-center text-muted">
                    No attendance records found
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card.Body>
      </Card>
    </Layout>
  );
};

export default ViewAttendance;