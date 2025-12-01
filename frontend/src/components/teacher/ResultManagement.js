import React, { useState, useEffect } from 'react';
import { Form, Button, Table, Card, Row, Col, Alert, Modal } from 'react-bootstrap';
import Layout from '../common/Layout';
import dataService from '../../services/dataService';
import { useAuth } from '../auth/AuthContext';

const ResultManagement = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState({});
  const [gradeThresholds, setGradeThresholds] = useState({});
  const [showThresholdModal, setShowThresholdModal] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();

  const sidebarItems = [
    { path: '/teacher-dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/attendance', label: 'Attendance', icon: '✅' },
    { path: '/results', label: 'Results', icon: '📝' }
  ];

  // Default grade thresholds
  const defaultThresholds = {
    A: 85,
    B: 70,
    C: 60,
    D: 50,
    F: 0
  };

  useEffect(() => {
    loadTeacherCourses();
    setGradeThresholds(defaultThresholds);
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
        const enrolledStudents = await dataService.getEnrolledStudents(courseId);
        setStudents(enrolledStudents);
        setMarks({});
        
        // Load existing results
        const existingResults = await dataService.getStudentResults(null, courseId);
        const existingMarks = {};
        existingResults.forEach(result => {
          existingMarks[result.studentRoll] = result.marks;
        });
        setMarks(existingMarks);
      } catch (error) {
        console.error('Error loading students:', error);
        setMessage('Error loading enrolled students');
      }
    } else {
      setStudents([]);
      setMarks({});
    }
  };

  const calculateGrade = (totalMarks) => {
    if (totalMarks >= gradeThresholds.A) return 'A+';
    if (totalMarks >= gradeThresholds.B) return 'A';
    if (totalMarks >= gradeThresholds.C) return 'B+';
    if (totalMarks >= gradeThresholds.D) return 'B';
    return 'C';
  };

  const calculateTotalMarks = (studentMarks) => {
    const quiz = parseInt(studentMarks?.quiz) || 0;
    const assignment = parseInt(studentMarks?.assignment) || 0;
    const midterm = parseInt(studentMarks?.midterm) || 0;
    const final = parseInt(studentMarks?.final) || 0;
    
    return quiz + assignment + midterm + final;
  };

  const handleMarksChange = (studentRoll, field, value) => {
    setMarks(prev => ({
      ...prev,
      [studentRoll]: {
        ...prev[studentRoll],
        [field]: value
      }
    }));
  };

  const submitMarks = async () => {
    if (!selectedCourse) {
      setMessage('Please select a course');
      return;
    }

    setLoading(true);
    try {
      const results = students.map(student => {
        const studentMarks = marks[student.rollNumber] || {};
        const totalMarks = calculateTotalMarks(studentMarks);
        const grade = calculateGrade(totalMarks);

        return {
          studentRoll: student.rollNumber,
          courseId: selectedCourse,
          marks: {
            quiz: parseInt(studentMarks.quiz) || 0,
            assignment: parseInt(studentMarks.assignment) || 0,
            midterm: parseInt(studentMarks.midterm) || 0,
            final: parseInt(studentMarks.final) || 0
          },
          total: totalMarks,
          grade: grade
        };
      }).filter(result => result.total > 0); // Only include students with marks

      const success = await dataService.submitMarks(selectedCourse, results);
      
      if (success) {
        setMessage('Marks submitted successfully!');
      } else {
        setMessage('Failed to submit marks. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting marks:', error);
      setMessage('Error submitting marks');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout sidebarItems={sidebarItems}>
      <div className="mb-4">
        <h2>Results Management</h2>
        <p className="text-muted">Upload and manage student marks</p>
      </div>

      {message && (
        <Alert variant={message.includes('Error') ? 'danger' : 'info'} onClose={() => setMessage('')} dismissible>
          {message}
        </Alert>
      )}

      <Card className="shadow-sm mb-4">
        <Card.Body>
          <Row className="align-items-center">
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
            <Col md={6} className="text-end">
              <Button 
                variant="outline-primary" 
                onClick={() => setShowThresholdModal(true)}
              >
                Set Grade Thresholds
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {selectedCourse && (
        <Card className="shadow-sm">
          <Card.Body>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5>Enter Marks for {courses.find(c => c.code === selectedCourse)?.name}</h5>
              <small className="text-muted">
                Grade Thresholds: A+ ({gradeThresholds.A}%), A ({gradeThresholds.B}%), 
                B+ ({gradeThresholds.C}%), B ({gradeThresholds.D}%)
              </small>
            </div>

            <Table responsive striped>
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Roll Number</th>
                  <th>Quiz (20)</th>
                  <th>Assignment (25)</th>
                  <th>Midterm (25)</th>
                  <th>Final (30)</th>
                  <th>Total</th>
                  <th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {students.map(student => {
                  const studentMarks = marks[student.rollNumber] || {};
                  const totalMarks = calculateTotalMarks(studentMarks);
                  const grade = calculateGrade(totalMarks);
                  
                  return (
                    <tr key={student.rollNumber}>
                      <td>{student.name}</td>
                      <td>{student.rollNumber}</td>
                      <td>
                        <Form.Control
                          type="number"
                          min="0"
                          max="20"
                          value={studentMarks.quiz || ''}
                          onChange={(e) => handleMarksChange(student.rollNumber, 'quiz', e.target.value)}
                          placeholder="0-20"
                        />
                      </td>
                      <td>
                        <Form.Control
                          type="number"
                          min="0"
                          max="25"
                          value={studentMarks.assignment || ''}
                          onChange={(e) => handleMarksChange(student.rollNumber, 'assignment', e.target.value)}
                          placeholder="0-25"
                        />
                      </td>
                      <td>
                        <Form.Control
                          type="number"
                          min="0"
                          max="25"
                          value={studentMarks.midterm || ''}
                          onChange={(e) => handleMarksChange(student.rollNumber, 'midterm', e.target.value)}
                          placeholder="0-25"
                        />
                      </td>
                      <td>
                        <Form.Control
                          type="number"
                          min="0"
                          max="30"
                          value={studentMarks.final || ''}
                          onChange={(e) => handleMarksChange(student.rollNumber, 'final', e.target.value)}
                          placeholder="0-30"
                        />
                      </td>
                      <td className="fw-bold">{totalMarks}</td>
                      <td>
                        <span className={`badge ${
                          grade === 'A+' ? 'bg-success' : 
                          grade === 'A' ? 'bg-primary' : 
                          grade === 'B+' ? 'bg-info' : 
                          grade === 'B' ? 'bg-warning' : 'bg-danger'
                        }`}>
                          {grade}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
            
            <div className="text-end">
              <Button 
                variant="primary" 
                onClick={submitMarks}
                disabled={loading}
              >
                {loading ? 'Submitting...' : 'Submit Marks'}
              </Button>
            </div>
          </Card.Body>
        </Card>
      )}

      {/* Grade Threshold Modal */}
      <Modal show={showThresholdModal} onHide={() => setShowThresholdModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Set Grade Thresholds</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Set the minimum percentage required for each grade:</p>
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>A+ Grade Minimum (%)</Form.Label>
                <Form.Control
                  type="number"
                  value={gradeThresholds.A}
                  onChange={(e) => setGradeThresholds(prev => ({...prev, A: parseInt(e.target.value)}))}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>A Grade Minimum (%)</Form.Label>
                <Form.Control
                  type="number"
                  value={gradeThresholds.B}
                  onChange={(e) => setGradeThresholds(prev => ({...prev, B: parseInt(e.target.value)}))}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>B+ Grade Minimum (%)</Form.Label>
                <Form.Control
                  type="number"
                  value={gradeThresholds.C}
                  onChange={(e) => setGradeThresholds(prev => ({...prev, C: parseInt(e.target.value)}))}
                />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label>B Grade Minimum (%)</Form.Label>
                <Form.Control
                  type="number"
                  value={gradeThresholds.D}
                  onChange={(e) => setGradeThresholds(prev => ({...prev, D: parseInt(e.target.value)}))}
                />
              </Form.Group>
            </Col>
          </Row>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowThresholdModal(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={() => setShowThresholdModal(false)}>
            Save Thresholds
          </Button>
        </Modal.Footer>
      </Modal>
    </Layout>
  );
};

export default ResultManagement;