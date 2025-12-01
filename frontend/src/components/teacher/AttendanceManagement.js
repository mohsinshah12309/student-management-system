import React, { useState, useEffect } from 'react';
import { Form, Button, Table, Card, Row, Col, Alert, Badge } from 'react-bootstrap';
import Layout from '../common/Layout';
import dataService from '../../services/dataService';
import { useAuth } from '../auth/AuthContext';

const AttendanceManagement = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();

  const sidebarItems = [
    { path: '/teacher-dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/attendance', label: 'Attendance', icon: '✅' },
    { path: '/results', label: 'Results', icon: '📝' }
  ];

  useEffect(() => {
    loadTeacherCourses();
  }, [currentUser]);

  const loadTeacherCourses = async () => {
    try {
      const teacherCourses = await dataService.getCoursesByTeacher(currentUser.username);
      setCourses(teacherCourses);
    } catch (error) {
      console.error('Error loading courses:', error);
      setMessage('Error loading courses');
    }
  };

  const handleCourseChange = async (courseId) => {
    setSelectedCourse(courseId);
    
    if (courseId) {
      try {
        const students = await dataService.getEnrolledStudents(courseId);
        setEnrolledStudents(students);
        setAttendance({});
      } catch (error) {
        console.error('Error loading students:', error);
        setMessage('Error loading enrolled students');
      }
    } else {
      setEnrolledStudents([]);
      setAttendance({});
    }
  };

  const handleAttendanceChange = (studentRoll, status) => {
    setAttendance(prev => ({
      ...prev,
      [studentRoll]: status
    }));
  };

  const submitAttendance = async () => {
    if (!selectedCourse || !date) {
      setMessage('Please select a course and date');
      return;
    }

    if (Object.keys(attendance).length === 0) {
      setMessage('Please mark attendance for at least one student');
      return;
    }

    setLoading(true);
    try {
      // Fill in missing students as absent
      const completeAttendance = { ...attendance };
      enrolledStudents.forEach(student => {
        if (!(student.rollNumber in completeAttendance)) {
          completeAttendance[student.rollNumber] = 'absent';
        }
      });

      const success = await dataService.markAttendance(selectedCourse, date, completeAttendance);
      
      if (success) {
        setMessage('Attendance submitted successfully!');
        setAttendance({});
      } else {
        setMessage('Failed to submit attendance. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting attendance:', error);
      setMessage('Error submitting attendance');
    } finally {
      setLoading(false);
    }
  };

  const getStudentAttendancePercentage = async (studentRoll) => {
    try {
      return await dataService.calculateAttendancePercentage(studentRoll, selectedCourse);
    } catch (error) {
      console.error('Error calculating attendance:', error);
      return 0;
    }
  };

  const [attendancePercentages, setAttendancePercentages] = useState({});

  useEffect(() => {
    const loadAttendancePercentages = async () => {
      if (enrolledStudents.length > 0 && selectedCourse) {
        const percentages = {};
        for (const student of enrolledStudents) {
          percentages[student.rollNumber] = await getStudentAttendancePercentage(student.rollNumber);
        }
        setAttendancePercentages(percentages);
      }
    };
    
    loadAttendancePercentages();
  }, [enrolledStudents, selectedCourse]);

  const getAttendanceStatus = (percentage) => {
    return dataService.getAttendanceStatus(percentage);
  };

  return (
    <Layout sidebarItems={sidebarItems}>
      <div className="mb-4">
        <h2>Attendance Management</h2>
        <p className="text-muted">Mark and manage student attendance for your courses</p>
      </div>

      {message && (
        <Alert variant={message.includes('Error') ? 'danger' : 'info'} onClose={() => setMessage('')} dismissible>
          {message}
        </Alert>
      )}

      <Card className="shadow-sm">
        <Card.Body>
          <Row className="mb-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Select Course</Form.Label>
                <Form.Select 
                  value={selectedCourse} 
                  onChange={(e) => handleCourseChange(e.target.value)}
                >
                  <option value="">Choose a course...</option>
                  {courses.map(course => (
                    <option key={course.code} value={course.code}>
                      {course.name} ({course.code})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Date</Form.Label>
                <Form.Control
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>

          {selectedCourse && (
            <>
              <div className="mb-3">
                <h5>Enrolled Students: {enrolledStudents.length}</h5>
                <p className="text-muted mb-0">
                  Course: {courses.find(c => c.code === selectedCourse)?.name}
                </p>
              </div>

              <Table responsive striped>
                <thead>
                  <tr>
                    <th>Roll Number</th>
                    <th>Student Name</th>
                    <th>Current Attendance</th>
                    <th>Status</th>
                    <th>Mark Today</th>
                  </tr>
                </thead>
                <tbody>
                  {enrolledStudents.map(student => {
                    const attendancePercent = attendancePercentages[student.rollNumber] || 0;
                    const status = getAttendanceStatus(attendancePercent);
                    
                    return (
                      <tr key={student.rollNumber}>
                        <td className="fw-bold">{student.rollNumber}</td>
                        <td>{student.name}</td>
                        <td>
                          <div className="d-flex align-items-center">
                            <span className="me-2">{attendancePercent}%</span>
                            {attendancePercent > 0 && (
                              <div 
                                className={`progress flex-grow-1`} 
                                style={{ height: '6px', width: '80px' }}
                              >
                                <div 
                                  className={`progress-bar bg-${status.variant}`}
                                  style={{ width: `${attendancePercent}%` }}
                                ></div>
                              </div>
                            )}
                          </div>
                        </td>
                        <td>
                          <Badge bg={status.variant}>{status.text}</Badge>
                          {status.debar && <Badge bg="dark" className="ms-1">Debarred</Badge>}
                        </td>
                        <td>
                          <Form.Check
                            inline
                            type="radio"
                            label="Present"
                            name={`attendance-${student.rollNumber}`}
                            checked={attendance[student.rollNumber] === 'present'}
                            onChange={() => handleAttendanceChange(student.rollNumber, 'present')}
                          />
                          <Form.Check
                            inline
                            type="radio"
                            label="Absent"
                            name={`attendance-${student.rollNumber}`}
                            checked={attendance[student.rollNumber] === 'absent' || !attendance[student.rollNumber]}
                            onChange={() => handleAttendanceChange(student.rollNumber, 'absent')}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
              
              <div className="text-end">
                <Button 
                  variant="primary" 
                  onClick={submitAttendance}
                  disabled={loading}
                >
                  {loading ? 'Submitting...' : 'Submit Attendance'}
                </Button>
              </div>
            </>
          )}
        </Card.Body>
      </Card>
    </Layout>
  );
};

export default AttendanceManagement;