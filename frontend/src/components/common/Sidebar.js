import React from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar = ({ user }) => {
  const adminLinks = [
    { to: '/admin-dashboard', label: 'Dashboard' },
    { to: '/admin-dashboard/users', label: 'User Management' },
    { to: '/admin-dashboard/courses', label: 'Course Management' }
  ];

  const teacherLinks = [
    { to: '/teacher-dashboard', label: 'Dashboard' },
    { to: '/teacher-dashboard/attendance', label: 'Attendance' },
    { to: '/teacher-dashboard/results', label: 'Results' }
  ];

  const studentLinks = [
    { to: '/student-dashboard', label: 'Dashboard' },
    { to: '/student-dashboard/attendance', label: 'View Attendance' },
    { to: '/student-dashboard/courses', label: 'Course Registration' },
    { to: '/student-dashboard/results', label: 'View Results' }
  ];

  const links = user?.role === 'admin' ? adminLinks : 
                user?.role === 'teacher' ? teacherLinks : 
                studentLinks;

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {links.map(link => (
          <NavLink 
            key={link.to}
            to={link.to} 
            className={({ isActive }) => 
              `nav-link ${isActive ? 'active' : ''}`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;