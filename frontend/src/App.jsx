// App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Context Providers
import { AuthProvider } from './store/AuthContext';

// Layouts
import AdminLayout from './components/layout/AdminLayout/AdminLayout';

// Pages
import Login       from './pages/Auth/Login';
import Dashboard   from './pages/Dashboard/Dashboard';
import Students    from './pages/Students/Students';
import Teachers    from './pages/Teachers/Teachers';
import Subjects    from './pages/Subjects/Subjects';
import Sessions    from './pages/Sessions/Sessions';
import Attendance  from './pages/Attendance/Attendance';
import Payments    from './pages/Payments/Payments';
import Warnings    from './pages/Warnings/Warnings';
import Reports     from './pages/Reports/Reports';

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              fontFamily: 'Cairo, sans-serif',
              direction: 'rtl',
              fontSize: 13,
            },
          }}
        />
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />

          {/* Protected Routes with Admin Layout */}
          <Route element={<AdminLayout />}>
            <Route path="/"           element={<Dashboard />} />
            <Route path="/students"   element={<Students />} />
            <Route path="/teachers"   element={<Teachers />} />
            <Route path="/subjects"   element={<Subjects />} />
            <Route path="/sessions"   element={<Sessions />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/payments"   element={<Payments />} />
            <Route path="/warnings"   element={<Warnings />} />
            <Route path="/reports"    element={<Reports />} />
          </Route>

          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;