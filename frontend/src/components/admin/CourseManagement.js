import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Modal, Form, Alert, Row, Col, Badge } from 'react-bootstrap';
import Layout from '../common/Layout';
import dataService from '../../services/dataService';

const CourseManagement = () => {
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    credits: 3,
    department: 'Computer Science',
    semester: 'Fall 2025',
    capacity: 30,
    schedule: 'Mon, Wed 10:00-11:30'
  });
  const [assignData, setAssignData] = useState({ teacher: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const sidebarItems = [
    { path: '/admin-dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/manage-users', label: 'Users', icon: '👥' },
    { path: '/manage-courses', label: 'Courses', icon: '📚' }
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [allCourses, allTeachers] = await Promise.all([
        dataService.getAllCourses(),
        dataService.getTeachers()
      ]);
      
      setCourses(allCourses);
      setTeachers(allTeachers);
    } catch (error) {
      console.error('Error loading data:', error);
      setMessage('Error loading data');
    }
  };

  const handleShowModal = (course = null) => {
    if (course) {
      setFormData({
        code: course.code,
        name: course.name,
        credits: course.credits,
        department: course.department,
        semester: course.semester,
        capacity: course.capacity,
        schedule: course.schedule
      });
    } else {
      setFormData({
        code: '',
        name: '',
        credits: 3,
        department: 'Computer Science',
        semester: 'Fall 2025',
        capacity: 30,
        schedule: 'Mon, Wed 10:00-11:30'
      });
    }
    setShowModal(true);
  };

  const handleShowAssignModal = (course) => {
    setSelectedCourse(course);
    setAssignData({ teacher: course.teacher || '' });
    setShowAssignModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await dataService.createCourse(formData);
      setMessage('Course created successfully!');
      setShowModal(false);
      loadData();
    } catch (error) {
      console.error('Error creating course:', error);
      setMessage('Error creating course');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignTeacher = async () => {
    if (selectedCourse && assignData.teacher) {
      try {
        await dataService.assignTeacherToCourse(selectedCourse.code, assignData.teacher);
        setMessage('Teacher assigned successfully!');
        setShowAssignModal(false);
        loadData();
      } catch (error) {
        console.error('Error assigning teacher:', error);
        setMessage('Error assigning teacher');
      }
    }
  };

  const getTeacherName = (teacherUsername) => {
    const teacher = teachers.find(t => t.username === teacherUsername);
    return teacher ? teacher.name : 'Not Assigned';
  };

  const getEnrollmentStatus = (course) => {
    const enrolled = course.enrolledStudents?.length || 0;
    const capacity = course.capacity;
    const percentage = (enrolled / capacity) * 100;
    
    if (percentage >= 90) return { variant: 'danger', text: 'Full' };
    if (percentage >= 70) return { variant: 'warning', text: 'Almost Full' };
    return { variant: 'success', text: 'Available' };
  };

  return (
    <Layout sidebarItems={sidebarItems}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2>Course Management</h2>
          <p className="text-muted">Manage courses and assign teachers</p>
        </div>
        <Button variant="primary" onClick={() => handleShowModal()}>
          ➕ Add Course
        </Button>
      </div>

      {message && (
        <Alert variant={message.includes('Error') ? 'danger' : 'success'} onClose={() => setMessage('')} dismissible>
          {message}
        </Alert>
      )}

      <Card className="shadow-sm">
        <Card.Body>
          <Table responsive striped hover>
            <thead>
              <tr>
                <th>Course Code</th>
                <th>Course Name</th>
                <th>Department</th>
                <th>Teacher</th>
                <th>Enrollment</th>
                <th>Schedule</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map(course => {
                const enrollmentStatus = getEnrollmentStatus(course);
                
                return (
                  <tr key={course._id}>
                    <td className="fw-bold">{course.code}</td>
                    <td>{course.name}</td>
                    <td>{course.department}</td>
                    <td>
                      {course.teacher ? (
                        getTeacherName(course.teacher)
                      ) : (
                        <Badge bg="secondary">Not Assigned</Badge>
                      )}
                    </td>
                    <td>
                      <div>
                        {course.enrolledStudents?.length || 0} / {course.capacity}
                        <Badge bg={enrollmentStatus.variant} className="ms-2">
                          {enrollmentStatus.text}
                        </Badge>
                      </div>
                    </td>
                    <td>
                      <small>{course.schedule}</small>
                    </td>
                    <td>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-2"
                        onClick={() => handleShowAssignModal(course)}
                      >
                        👨‍🏫 Assign Teacher
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Card.Body>
      </Card>

      {/* Add Course Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Add New Course</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Course Code *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                    required
                    placeholder="e.g., CS101"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Course Name *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                    placeholder="e.g., Introduction to Computer Science"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Credits *</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.credits}
                    onChange={(e) => setFormData({...formData, credits: parseInt(e.target.value)})}
                    required
                    min="1"
                    max="6"
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Department *</Form.Label>
                  <Form.Select
                    value={formData.department}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Software Engineering">Software Engineering</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Capacity *</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.capacity}
                    onChange={(e) => setFormData({...formData, capacity: parseInt(e.target.value)})}
                    required
                    min="1"
                    max="100"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Semester *</Form.Label>
                  <Form.Select
                    value={formData.semester}
                    onChange={(e) => setFormData({...formData, semester: e.target.value})}
                  >
                    <option value="Fall 2025">Fall 2025</option>
                    <option value="Spring 2025">Spring 2025</option>
                    <option value="Fall 2024">Fall 2024</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Schedule *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.schedule}
                    onChange={(e) => setFormData({...formData, schedule: e.target.value})}
                    required
                    placeholder="e.g., Mon, Wed 10:00-11:30"
                  />
                </Form.Group>
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Add Course'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Assign Teacher Modal */}
      <Modal show={showAssignModal} onHide={() => setShowAssignModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Assign Teacher to Course</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedCourse && (
            <div>
              <p>Assign teacher for:</p>
              <div className="p-3 bg-light rounded mb-3">
                <h5>{selectedCourse.code} - {selectedCourse.name}</h5>
                <p className="mb-0">Department: {selectedCourse.department}</p>
              </div>
              
              <Form.Group>
                <Form.Label>Select Teacher *</Form.Label>
                <Form.Select
                  value={assignData.teacher}
                  onChange={(e) => setAssignData({ teacher: e.target.value })}
                >
                  <option value="">Choose a teacher...</option>
                  {teachers.map(teacher => (
                    <option key={teacher.username} value={teacher.username}>
                      {teacher.name} ({teacher.department})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowAssignModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAssignTeacher}>
            Assign Teacher
          </Button>
        </Modal.Footer>
      </Modal>
    </Layout>
  );
};

export default CourseManagement;