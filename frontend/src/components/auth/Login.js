import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = ({ onLogin }) => {
  const [credentials, setCredentials] = useState({
    username: '',
    password: '',
    role: 'admin'
  });

  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    console.log('Login attempt:', credentials);

    let userData = null;

    // Simple authentication - FIXED with proper validation
    if (credentials.username === 'admin' && credentials.password === 'admin123') {
      userData = {
        username: 'admin',
        role: 'admin', // Make sure role is set
        name: 'Administrator',
        id: '1'
      };
    } else if (credentials.username === 'teacher' && credentials.password === 'teacher123') {
      userData = {
        username: 'teacher',
        role: 'teacher', // Make sure role is set
        name: 'Teacher User',
        id: '2'
      };
    } else if (credentials.username === 'student' && credentials.password === 'student123') {
      userData = {
        username: 'student',
        role: 'student', // Make sure role is set
        name: 'Student User',
        id: '3'
      };
    } else {
      setError('Invalid credentials! Try: admin/admin123');
      return;
    }

    console.log('Login successful, user data:', userData);
    
    // Validate userData before proceeding
    if (!userData.role) {
      setError('User data error: role is missing');
      return;
    }
    
    // Call onLogin first
    onLogin(userData);
    
    // Then navigate
    navigate(`/${userData.role}-dashboard`);
  };

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }}>
      <div style={{
        background: 'white',
        padding: '40px',
        borderRadius: '10px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
        width: '100%',
        maxWidth: '400px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h2 style={{ color: '#333', marginBottom: '10px' }}>STUDENT ATTENDANCE PORTAL</h2>
          <p style={{ color: '#666' }}>Sign in to your account</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          {error && (
            <div style={{
              background: '#fee',
              color: '#c33',
              padding: '12px',
              borderRadius: '6px',
              marginBottom: '20px',
              border: '1px solid #fcc'
            }}>
              {error}
            </div>
          )}
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333' }}>
              Role
            </label>
            <select 
              name="role" 
              value={credentials.role} 
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid #e1e5e9',
                borderRadius: '8px',
                fontSize: '16px'
              }}
            >
              <option value="admin">Administrator</option>
              <option value="teacher">Teacher</option>
              <option value="student">Student</option>
            </select>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333' }}>
              Username
            </label>
            <input
              type="text"
              name="username"
              value={credentials.username}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid #e1e5e9',
                borderRadius: '8px',
                fontSize: '16px'
              }}
              placeholder="Enter your username"
              required
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#333' }}>
              Password
            </label>
            <input
              type="password"
              name="password"
              value={credentials.password}
              onChange={handleChange}
              style={{
                width: '100%',
                padding: '12px 16px',
                border: '2px solid #e1e5e9',
                borderRadius: '8px',
                fontSize: '16px'
              }}
              placeholder="Enter your password"
              required
            />
          </div>

          <button 
            type="submit" 
            style={{
              width: '100%',
              padding: '14px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Sign In
          </button>
        </form>

        <div style={{
          marginTop: '30px',
          padding: '20px',
          backgroundColor: '#f8f9fa',
          borderRadius: '8px',
          borderLeft: '4px solid #667eea'
        }}>
          <h4 style={{ margin: '0 0 10px 0', color: '#333' }}>Demo Credentials:</h4>
          <p style={{ margin: '5px 0', fontSize: '14px', color: '#666' }}><strong>Admin:</strong> admin / admin123</p>
          <p style={{ margin: '5px 0', fontSize: '14px', color: '#666' }}><strong>Teacher:</strong> teacher / teacher123</p>
          <p style={{ margin: '5px 0', fontSize: '14px', color: '#666' }}><strong>Student:</strong> student / student123</p>
        </div>
      </div>
    </div>
  );
};

export default Login;