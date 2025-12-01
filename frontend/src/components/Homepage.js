import React from 'react';
import { Link } from 'react-router-dom';

const Homepage = () => {
  return (
    <div className="homepage">
      <div className="hero-section">
        <div className="hero-content">
          <h1>STUDENT ATTENDANCE PORTAL</h1>
          <p>Efficiently manage student attendance, courses, and academic records</p>
          <Link to="/login" className="cta-button">
            Get Started
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Homepage;