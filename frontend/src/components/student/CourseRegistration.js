import React, { useState, useEffect } from 'react';
import { Card, Table, Button, Alert, Badge, Row, Col, Modal, Form } from 'react-bootstrap';
import Layout from '../common/Layout';
import dataService from '../../services/dataService';
import { useAuth } from '../auth/AuthContext';

const CourseRegistration = () => {
  const [availableCourses, setAvailableCourses] = useState([]);
  const [registeredCourses, setRegisteredCourses] = useState([]);
  const [message, setMessage] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const { currentUser } = useAuth();

  const sidebarItems = [
    { path: '/student-dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/view-attendance', label: 'Attendance', icon: '✅' },
    { path: '/view-results', label: 'Results', icon: '📝' },
    { path: '/course-registration', label: 'Course Registration', icon: '📚' }
  ];

  useEffect(() => {
    loadCourses();
  }, [currentUser]);

  const loadCourses = () => {
    try {
      const available = dataService.getCoursesForRegistration(currentUser.rollNumber);
      const registered = dataService.getStudentRegisteredCourses(currentUser.rollNumber);
      
      setAvailableCourses(available);
      setRegisteredCourses(registered);
    } catch (error) {
      console.error('Error loading courses:', error);
      setAvailableCourses([]);
      setRegisteredCourses([]);
    }
  };

  const handleRegister = (course) => {
    setSelectedCourse(course);
    setShowModal(true);
  };

  const confirmRegistration = () => {
    if (selectedCourse) {
      try {
        const success = dataService.registerStudentForCourse(currentUser.rollNumber, selectedCourse.id);
        if (success) {
          setMessage(`Successfully registered for ${selectedCourse.name}`);
          loadCourses();
        } else {
          setMessage('Registration failed. Please try again.');
        }
      } catch (error) {
        setMessage('Registration failed. Please try again.');
      }
      setShowModal(false);
      setSelectedCourse(null);
    }
  };

  const handleUnregister = (courseId) => {
    if (window.confirm('Are you sure you want to drop this course?')) {
      try {
        const success = dataService.unregisterStudentFromCourse(currentUser.rollNumber, courseId);
        if (success) {
          setMessage('Course dropped successfully');
          loadCourses();
        } else {
          setMessage('Failed to drop course. Please try again.');
        }
      } catch (error) {
        setMessage('Failed to drop course. Please try again.');
      }
    }
  };

  const getTeacherName = (teacherUsername) => {
    if (!teacherUsername) return 'Not Assigned';
    
    const teachers = dataService.getTeachers();
    const teacher = teachers.find(t => t.username === teacherUsername);
    return teacher ? teacher.name : 'Not Assigned';
  };

  return (
    <Layout sidebarItems={sidebarItems}>
      <div className="mb-4">
        <h2>Course Registration</h2>
        <p className="text-muted">Register for available courses for {dataService.getCurrentSemester().name}</p>
      </div>

      {message && <Alert variant="info" onClose={() => setMessage('')} dismissible>{message}</Alert>}

      <Row>
        <Col md={6}>
          <Card className="shadow-sm mb-4">
            <Card.Header className="bg-primary text-white">
              <h5 className="mb-0">📚 Available Courses</h5>
            </Card.Header>
            <Card.Body>
              {availableCourses.length > 0 ? (
                <Table responsive striped>
                  <thead>
                    <tr>
                      <th>Course</th>
                      <th>Teacher</th>
                      <th>Credits</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {availableCourses.map(course => (
                      <tr key={course.id}>
                        <td>
                          <div>
                            <strong>{course.code}</strong>
                            <br />
                            <small className="text-muted">{course.name}</small>
                          </div>
                        </td>
                        <td>{getTeacherName(course.teacher)}</td>
                        <td>{course.credits}</td>
                        <td>
                          <Button 
                            variant="success" 
                            size="sm"
                            onClick={() => handleRegister(course)}
                          >
                            Register
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <div className="text-center text-muted py-4">
                  <p>No available courses for registration.</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card className="shadow-sm">
            <Card.Header className="bg-success text-white">
              <h5 className="mb-0">✅ Registered Courses</h5>
            </Card.Header>
            <Card.Body>
              {registeredCourses.length > 0 ? (
                <Table responsive striped>
                  <thead>
                    <tr>
                      <th>Course</th>
                      <th>Teacher</th>
                      <th>Schedule</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registeredCourses.map(course => (
                      <tr key={course.id}>
                        <td>
                          <div>
                            <strong>{course.code}</strong>
                            <br />
                            <small className="text-muted">{course.name}</small>
                          </div>
                        </td>
                        <td>{getTeacherName(course.teacher)}</td>
                        <td>
                          <small>{course.schedule}</small>
                        </td>
                        <td>
                          <Button 
                            variant="outline-danger" 
                            size="sm"
                            onClick={() => handleUnregister(course.id)}
                          >
                            Drop
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <div className="text-center text-muted py-4">
                  <p>No courses registered for this semester.</p>
                </div>
              )}
              
              <div className="mt-3 p-3 bg-light rounded">
                <h6>Registration Summary</h6>
                <p className="mb-1">Total Courses: <strong>{registeredCourses.length}</strong></p>
                <p className="mb-0">Total Credits: <strong>
                  {registeredCourses.reduce((sum, course) => sum + course.credits, 0)}
                </strong></p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Registration Confirmation Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Course Registration</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedCourse && (
            <div>
              <p>You are about to register for:</p>
              <div className="p-3 bg-light rounded">
                <h5>{selectedCourse.code} - {selectedCourse.name}</h5>
                <p className="mb-1"><strong>Teacher:</strong> {getTeacherName(selectedCourse.teacher)}</p>
                <p className="mb-1"><strong>Credits:</strong> {selectedCourse.credits}</p>
                <p className="mb-1"><strong>Schedule:</strong> {selectedCourse.schedule}</p>
                <p className="mb-0"><strong>Available Seats:</strong> {selectedCourse.capacity - (selectedCourse.enrolledStudents?.length || 0)}</p>
              </div>
              <Alert variant="warning" className="mt-3">
                <small>Once registered, you can drop the course before the drop deadline.</small>
              </Alert>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={confirmRegistration}>
            Confirm Registration
          </Button>
        </Modal.Footer>
      </Modal>
    </Layout>
  );
};

export default CourseRegistration;