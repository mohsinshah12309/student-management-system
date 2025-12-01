import React from 'react';
import Header from './Header';
import Sidebar from './Sidebar';

const Layout = ({ user, onLogout, children }) => {
  return (
    <div className="layout">
      <Header user={user} onLogout={onLogout} />
      <div className="layout-content">
        <Sidebar user={user} />
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;