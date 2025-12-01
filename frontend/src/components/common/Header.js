import React from 'react';

const Header = ({ user, onLogout }) => {
  return (
    <header className="header">
      <div className="header-left">
        <h1>STUDENT ATTENDANCE PORTAL</h1>
      </div>
      <div className="header-right">
        <span>Welcome, {user?.name}</span>
        <button onClick={onLogout} className="logout-btn">
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;