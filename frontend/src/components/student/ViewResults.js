import React, { useState, useEffect } from 'react';
import { Table, Card, Form, ProgressBar, Row, Col } from 'react-bootstrap';
import Layout from '../common/Layout';
import storageService from '../../services/storageService';
import { useAuth } from '../auth/AuthContext';

const ViewResults = () => {
  const [results, setResults] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('all');
  const { currentUser } = useAuth();

  const sidebarItems = [
    { path: '/student-dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/view-attendance', label: 'Attendance', icon: '✅' },
    { path: '/view-results', label: 'Results', icon: '📝' }
  ];

  useEffect(() => {
    const allResults = storageService.getResults();
    const studentResults = allResults.filter(
      result => result.studentId === currentUser.id
    );
    setResults(studentResults);

    const allCourses = storageService.getCourses();
    setCourses(allCourses);
  }, [currentUser]);

  const getCourseName = (courseId) => {
    const course = courses.find(c => c.id === courseId);
    return course ? course.name : courseId;
  };

  const getStatus = (grade) => {
    if (grade === 'A+' || grade === 'A') return 'Excellent';
    if (grade === 'B+' || grade === 'B') return 'Good';
    return 'Needs Improvement';
  };

  const getStatusVariant = (grade) => {
    if (grade === 'A+' || grade === 'A') return 'success';
    if (grade === 'B+' || grade === 'B') return 'warning';
    return 'danger';
  };

  const filteredResults = selectedCourse === 'all' 
    ? results 
    : results.filter(result => result.courseId === selectedCourse);

  const calculateAverageGrade = () => {
    if (results.length === 0) return 'N/A';
    
    const gradePoints = {
      'A+': 4.0,
      'A': 3.7,
      'B+': 3.3,
      'B': 3.0,
      'C': 2.0
    };
    
    const totalPoints = results.reduce((sum, result) => {
      return sum + (gradePoints[result.grade] || 0);
    }, 0);
    
    const average = totalPoints / results.length;
    
    if (average >= 3.7) return 'A+';
    if (average >= 3.3) return 'A';
    if (average >= 3.0) return 'B+';
    if (average >= 2.0) return 'B';
    return 'C';
  };

  return (
    <Layout sidebarItems={sidebarItems}>
      <div className="mb-4">
        <h2>My Results</h2>
        <p className="text-muted">View your marks and grades</p>
      </div>

      <Row className="mb-4">
        <Col md={6}>
          <Card className="bg-primary text-white">
            <Card.Body>
              <div className="text-center">
                <h4>Average Grade</h4>
                <h2>{calculateAverageGrade()}</h2>
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="bg-success text-white">
            <Card.Body>
              <div className="text-center">
                <h4>Courses Completed</h4>
                <h2>{results.length}</h2>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Card className="shadow-sm mb-4">
        <Card.Body>
          <Form.Group>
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
        </Card.Body>
      </Card>

      <Card className="shadow-sm">
        <Card.Body>
          <Table responsive striped>
            <thead>
              <tr>
                <th>Course</th>
                <th>Quiz (20)</th>
                <th>Assignment (25)</th>
                <th>Midterm (25)</th>
                <th>Final (30)</th>
                <th>Total</th>
                <th>Grade</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredResults.map(result => (
                <tr key={result.id}>
                  <td>
                    <strong>{result.courseId}</strong><br />
                    <small className="text-muted">{getCourseName(result.courseId)}</small>
                  </td>
                  <td>{result.marks.quiz}</td>
                  <td>{result.marks.assignment}</td>
                  <td>{result.marks.midterm}</td>
                  <td>{result.marks.final}</td>
                  <td className="fw-bold">{result.total}</td>
                  <td>
                    <span className={`badge bg-${getStatusVariant(result.grade)}`}>
                      {result.grade}
                    </span>
                  </td>
                  <td>
                    <small className={`text-${getStatusVariant(result.grade)}`}>
                      {getStatus(result.grade)}
                    </small>
                  </td>
                </tr>
              ))}
              {filteredResults.length === 0 && (
                <tr>
                  <td colSpan="8" className="text-center text-muted">
                    No results found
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

export default ViewResults;