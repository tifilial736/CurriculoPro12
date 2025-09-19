import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { PaymentProvider } from './contexts/PaymentContext';
import Layout from './components/Layout';
import HomePage from './components/HomePage';
import AuthForm from './components/AuthForm';
import Dashboard from './components/Dashboard';
import ResumeForm from './components/ResumeForm';
import ResumePreview from './components/ResumePreview';
import TemplateLibrary from './components/TemplateLibrary';
import AdminDashboard from './components/AdminDashboard';
import PremiumPage from './components/PremiumPage';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <PaymentProvider>
          <Router>
            <Layout>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/auth" element={<AuthForm />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/templates" element={<TemplateLibrary />} />
                <Route path="/create-resume" element={<ResumeForm />} />
                <Route path="/create-resume/:templateId" element={<ResumeForm />} />
                <Route path="/edit/:id" element={<ResumeForm />} />
                <Route path="/edit-resume/:id" element={<ResumeForm />} />
                <Route path="/preview/:id" element={<ResumePreview />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/premium" element={<PremiumPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </Router>
        </PaymentProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;