// Enhanced mock data with course registration system
export const initialData = {
  users: [
    {
      id: 1,
      username: 'admin',
      password: 'admin123',
      role: 'admin',
      name: 'System Administrator',
      email: 'admin@school.com'
    },
    {
      id: 2,
      username: 'qamar_zaman',
      password: 'teacher123',
      role: 'teacher',
      name: 'Prof. Qamar Zaman',
      email: 'qamar.zaman@school.com',
      department: 'Computer Science'
    },
    {
      id: 3,
      username: 'sara_rehmat',
      password: 'teacher123',
      role: 'teacher',
      name: 'Dr. Sara Rehmat',
      email: 'sara.rehmat@school.com',
      department: 'Computer Science'
    },
    {
      id: 4,
      username: 'student1',
      password: 'student123',
      role: 'student',
      name: 'Ali Ahmed',
      email: 'ali.ahmed@student.com',
      rollNumber: '24F-0014',
      degree: 'BS(SE)',
      batch: 'Fall 2024',
      section: 'BSE-243A',
      campus: 'Chiniot-Faisalabad',
      status: 'Current',
      semester: 'Fall 2025',
      registeredCourses: ['CS101', 'CS102', 'MT101']
    },
    {
      id: 5,
      username: 'student2',
      password: 'student123',
      role: 'student',
      name: 'Fatima Khan',
      email: 'fatima.khan@student.com',
      rollNumber: '24F-0015',
      degree: 'BS(SE)',
      batch: 'Fall 2024',
      section: 'BSE-243A',
      campus: 'Chiniot-Faisalabad',
      status: 'Current',
      semester: 'Fall 2025',
      registeredCourses: ['CS101', 'CS103', 'MT101']
    },
    {
      id: 6,
      username: 'student3',
      password: 'student123',
      role: 'student',
      name: 'Usman Ali',
      email: 'usman.ali@student.com',
      rollNumber: '24F-0016',
      degree: 'BS(SE)',
      batch: 'Fall 2024',
      section: 'BSE-243A',
      campus: 'Chiniot-Faisalabad',
      status: 'Current',
      semester: 'Fall 2025',
      registeredCourses: ['CS102', 'CS103']
    }
  ],
  
  courses: [
    {
      id: 'CS101',
      name: 'Introduction to Computer Science',
      code: 'CS101',
      credits: 3,
      teacher: 'sara_rehmat',
      department: 'Computer Science',
      semester: 'Fall 2025',
      capacity: 30,
      enrolledStudents: ['24F-0014', '24F-0015'],
      schedule: 'Mon, Wed 10:00-11:30'
    },
    {
      id: 'CS102',
      name: 'Data Structures',
      code: 'CS102',
      credits: 3,
      teacher: 'qamar_zaman',
      department: 'Computer Science',
      semester: 'Fall 2025',
      capacity: 25,
      enrolledStudents: ['24F-0014', '24F-0016'],
      schedule: 'Tue, Thu 14:00-15:30'
    },
    {
      id: 'CS103',
      name: 'Discrete Mathematics',
      code: 'CS103',
      credits: 3,
      teacher: 'qamar_zaman',
      department: 'Computer Science',
      semester: 'Fall 2025',
      capacity: 30,
      enrolledStudents: ['24F-0015', '24F-0016'],
      schedule: 'Mon, Wed 16:00-17:30'
    },
    {
      id: 'MT101',
      name: 'Calculus',
      code: 'MT101',
      credits: 3,
      teacher: 'sara_rehmat',
      department: 'Mathematics',
      semester: 'Fall 2025',
      capacity: 35,
      enrolledStudents: ['24F-0014', '24F-0015'],
      schedule: 'Tue, Thu 11:00-12:30'
    },
    {
      id: 'SE1001',
      name: 'Introduction to Software Engineering',
      code: 'SE1001',
      credits: 3,
      teacher: '',
      department: 'Software Engineering',
      semester: 'Fall 2025',
      capacity: 30,
      enrolledStudents: [],
      schedule: 'Mon, Wed 13:00-14:30'
    }
  ],
  
  semesters: [
    {
      id: 'fall2025',
      name: 'Fall 2025',
      startDate: '2025-08-18',
      endDate: '2025-12-05',
      registrationStart: '2025-08-15',
      registrationEnd: '2025-08-31',
      status: 'active'
    }
  ],
  
  attendance: [
    // CS101 Attendance
    { id: 1, studentRoll: '24F-0014', courseId: 'CS101', date: '2025-11-01', status: 'present' },
    { id: 2, studentRoll: '24F-0015', courseId: 'CS101', date: '2025-11-01', status: 'present' },
    { id: 3, studentRoll: '24F-0014', courseId: 'CS101', date: '2025-11-08', status: 'present' },
    { id: 4, studentRoll: '24F-0015', courseId: 'CS101', date: '2025-11-08', status: 'absent' },
    
    // CS102 Attendance
    { id: 5, studentRoll: '24F-0014', courseId: 'CS102', date: '2025-11-02', status: 'present' },
    { id: 6, studentRoll: '24F-0016', courseId: 'CS102', date: '2025-11-02', status: 'present' },
    
    // MT101 Attendance
    { id: 7, studentRoll: '24F-0014', courseId: 'MT101', date: '2025-11-03', status: 'present' },
    { id: 8, studentRoll: '24F-0015', courseId: 'MT101', date: '2025-11-03', status: 'absent' }
  ],
  
  results: [
    {
      id: 1,
      studentRoll: '24F-0014',
      courseId: 'CS101',
      marks: {
        quiz: 18,
        assignment: 22,
        midterm: 25,
        final: 30
      },
      total: 95,
      grade: 'A+'
    },
    {
      id: 2,
      studentRoll: '24F-0015',
      courseId: 'CS101',
      marks: {
        quiz: 16,
        assignment: 20,
        midterm: 22,
        final: 28
      },
      total: 86,
      grade: 'A'
    }
  ]
};