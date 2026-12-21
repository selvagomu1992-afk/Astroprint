import React, { useState, useEffect } from 'react';
import PhoneLogin from './components/PhoneLogin';
import PrintStudio from './components/PrintStudio';
import AdminPage from './components/AdminPage';
import { getActivePhone, setActivePhone, clearActivePhone } from './utils/storage';

export default function App() {
  const [phone, setPhone] = useState(() => getActivePhone());
  const [isAdminRoute, setIsAdminRoute] = useState(
    () => window.location.pathname.startsWith('/admin') || window.location.hash === '#/admin',
  );

  useEffect(() => {
    const syncRoute = () => {
      setIsAdminRoute(
        window.location.pathname.startsWith('/admin') || window.location.hash === '#/admin',
      );
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const openAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setIsAdminRoute(true);
  };

  const closeAdmin = () => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
  };

  const handleLogin = (rawPhone) => {
    const cleaned = setActivePhone(rawPhone);
    setPhone(cleaned);
  };

  const handleLogout = () => {
    clearActivePhone();
    setPhone('');
  };

  if (isAdminRoute) {
    return <AdminPage onBack={closeAdmin} />;
  }

  if (!phone) {
    return <PhoneLogin onLogin={handleLogin} onOpenAdmin={openAdmin} />;
  }

  return <PrintStudio phone={phone} onLogout={handleLogout} onOpenAdmin={openAdmin} />;
}
