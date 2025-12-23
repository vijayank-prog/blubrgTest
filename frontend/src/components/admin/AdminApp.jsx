import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';

const AdminApp = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [credentials, setCredentials] = useState(null);

  useEffect(() => {
    // Check if credentials exist in session storage
    const storedCreds = sessionStorage.getItem('adminCredentials');
    if (storedCreds) {
      setCredentials(JSON.parse(storedCreds));
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (creds) => {
    setCredentials(creds);
    setIsAuthenticated(true);
    sessionStorage.setItem('adminCredentials', JSON.stringify(creds));
  };

  const handleLogout = () => {
    setCredentials(null);
    setIsAuthenticated(false);
    sessionStorage.removeItem('adminCredentials');
  };

  if (!isAuthenticated) {
    return <AdminLogin onLogin={handleLogin} />;
  }

  return (
    <AdminDashboard credentials={credentials} onLogout={handleLogout} />
  );
};

export default AdminApp;
