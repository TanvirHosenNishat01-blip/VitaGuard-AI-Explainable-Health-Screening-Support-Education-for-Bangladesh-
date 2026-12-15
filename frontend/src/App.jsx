import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PageTransition from './components/PageTransition';
import ProtectedRoute from './components/ProtectedRoute';
import ErrorBoundary from './components/ErrorBoundary';

const BloodNetwork = React.lazy(() => import('./pages/BloodNetwork'));
const Home = React.lazy(() => import('./pages/Home'));
const Login = React.lazy(() => import('./pages/Login'));
const Register = React.lazy(() => import('./pages/Register'));
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard'));
const DoctorDashboard = React.lazy(() => import('./pages/DoctorDashboard'));
const Assessment = React.lazy(() => import('./pages/Assessment'));
const DiabetesPredict = React.lazy(() => import('./pages/DiabetesPredict'));
const CardioPredict = React.lazy(() => import('./pages/CardioPredict'));
const AwarenessSection = React.lazy(() => import('./components/AwarenessSection'));
const HealthNotice = React.lazy(() => import('./pages/HealthNotice'));
const ModelEvaluation = React.lazy(() => import('./pages/ModelEvaluation'));
const BangladeshScreen = React.lazy(() => import('./pages/BangladeshScreen'));
const KnowledgeHub = React.lazy(() => import('./pages/KnowledgeHub'));
const KnowledgeGraph = React.lazy(() => import('./pages/KnowledgeGraph'));
const ExplainCenter = React.lazy(() => import('./pages/ExplainCenter'));
const FairnessDashboard = React.lazy(() => import('./pages/FairnessDashboard'));
const Competition = React.lazy(() => import('./pages/Competition'));
const Messages = React.lazy(() => import('./pages/Messages'));
const DoctorDirectory = React.lazy(() => import('./pages/DoctorDirectory'));
const KnowledgeArticle = React.lazy(() => import('./pages/KnowledgeArticle'));
const Hospitals = React.lazy(() => import('./pages/Hospitals'));
const HospitalDetail = React.lazy(() => import('./pages/HospitalDetail'));
const HealthDevices = React.lazy(() => import('./pages/HealthDevices'));

const SELF_FOOTER_PATHS = new Set(['/login', '/register']);

function Shell({ children }) {
  const location = useLocation();
  const hideGlobalFooter = SELF_FOOTER_PATHS.has(location.pathname);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[#F6F9FC] text-[#12304A] flex flex-col justify-between min-w-0">
        <Navbar />
        <main
          id="main-content"
          tabIndex={-1}
          className={`flex-1 flex flex-col focus:outline-none ${
            hideGlobalFooter ? 'pb-16 md:pb-0' : ''
          }`}
        >
          <PageTransition>
            <React.Suspense fallback={<p role="status" className="p-4">{document.documentElement.lang === 'bn' ? 'লোড হচ্ছে…' : 'Loading…'}</p>}>
              {children}
            </React.Suspense>
          </PageTransition>
        </main>
        {!hideGlobalFooter && <Footer />}
      </div>
    </ErrorBoundary>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Shell><Home /></Shell>} />
        <Route path="/login" element={<Shell><Login /></Shell>} />
        <Route path="/register" element={<Shell><Register /></Shell>} />
        <Route path="/awareness" element={<Shell><AwarenessSection /></Shell>} />
        <Route path="/bangladesh" element={<Shell><BangladeshScreen /></Shell>} />
        <Route path="/bangladesh-screen" element={<Navigate to="/bangladesh" replace />} />
        <Route path="/blood" element={<Shell><BloodNetwork /></Shell>} />
        <Route path="/notices" element={<Shell><HealthNotice /></Shell>} />
        <Route path="/evaluation" element={<Shell><ModelEvaluation /></Shell>} />
        <Route path="/knowledge" element={<Shell><KnowledgeHub /></Shell>} />
        <Route path="/knowledge/articles/:articleId" element={<Shell><KnowledgeArticle /></Shell>} />
        <Route path="/hospitals" element={<Shell><Hospitals /></Shell>} />
        <Route path="/hospitals/:hospitalId" element={<Shell><HospitalDetail /></Shell>} />
        <Route path="/devices" element={<Shell><HealthDevices /></Shell>} />
        <Route path="/health-devices" element={<Navigate to="/devices" replace />} />
        <Route path="/knowledge/graph" element={<Shell><KnowledgeGraph /></Shell>} />
        <Route path="/explain" element={<Shell><ExplainCenter /></Shell>} />
        <Route path="/fairness" element={<Shell><FairnessDashboard /></Shell>} />
        <Route path="/presentation" element={<Shell><Competition /></Shell>} />
        <Route path="/architecture" element={<Shell><Competition /></Shell>} />
        <Route path="/security" element={<Shell><Competition /></Shell>} />
        <Route path="/data" element={<Shell><Competition /></Shell>} />
        <Route path="/governance" element={<Shell><Competition /></Shell>} />
        <Route path="/audit" element={<Shell><Competition /></Shell>} />
        <Route path="/pitchdeck" element={<Shell><Competition /></Shell>} />
        <Route path="/app" element={<Shell><Competition /></Shell>} />
        <Route path="/demo-user" element={<Shell><Competition /></Shell>} />
        <Route path="/demo-doctor" element={<Shell><Competition /></Shell>} />
        <Route path="/demo-admin" element={<Shell><Competition /></Shell>} />
        <Route
          path="/messages"
          element={
            <ProtectedRoute allowedRoles={['patient', 'doctor']}>
              <Shell><Messages /></Shell>
            </ProtectedRoute>
          }
        />
        <Route
          path="/doctors"
          element={
            <ProtectedRoute allowedRoles={['patient']}>
              <Shell><DoctorDirectory /></Shell>
            </ProtectedRoute>
          }
        />
        
        {/* Assessment Landing */}
        <Route path="/assessment" element={<Shell><Assessment /></Shell>} />

        {/* Prediction Forms */}
        <Route path="/predict/diabetes" element={<Shell><DiabetesPredict /></Shell>} />
        <Route path="/predict/cardio" element={<Shell><CardioPredict /></Shell>} />

        {/* Role Dashboards */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['patient']}>
              <Shell><Dashboard /></Shell>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/doctor/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <Shell><DoctorDashboard /></Shell>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/admin/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <Shell><AdminDashboard /></Shell>
            </ProtectedRoute>
          } 
        />

        {/* Fallback 404 handler to prevent blank unrendered screens */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
