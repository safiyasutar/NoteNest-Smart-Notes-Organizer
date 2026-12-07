import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import DashboardPage from './pages/DashboardPage';
import AllNotesPage from './pages/AllNotesPage';
import NoteEditorPage from './pages/NoteEditorPage';
import SubjectsPage from './pages/SubjectsPage';
import SubjectDetailsPage from './pages/SubjectDetailsPage';
import FavoritesPage from './pages/FavoritesPage';
import RecentlyAddedPage from './pages/RecentlyAddedPage';
import ArchivedNotesPage from './pages/ArchivedNotesPage';
import TrashPage from './pages/TrashPage';
import CalendarPage from './pages/CalendarPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';

function PrivatePage({ children }) {
  return (
    <ProtectedRoute>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeProvider>
          <ToastProvider>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />

              {/* Authenticated Workspace Routes */}
              <Route path="/dashboard" element={<PrivatePage><DashboardPage /></PrivatePage>} />
              <Route path="/notes" element={<PrivatePage><AllNotesPage /></PrivatePage>} />
              <Route path="/notes/new" element={<PrivatePage><NoteEditorPage /></PrivatePage>} />
              <Route path="/notes/:id/edit" element={<PrivatePage><NoteEditorPage /></PrivatePage>} />
              <Route path="/subjects" element={<PrivatePage><SubjectsPage /></PrivatePage>} />
              <Route path="/subjects/:id" element={<PrivatePage><SubjectDetailsPage /></PrivatePage>} />
              <Route path="/favorites" element={<PrivatePage><FavoritesPage /></PrivatePage>} />
              <Route path="/recently-added" element={<PrivatePage><RecentlyAddedPage /></PrivatePage>} />
              <Route path="/archived" element={<PrivatePage><ArchivedNotesPage /></PrivatePage>} />
              <Route path="/trash" element={<PrivatePage><TrashPage /></PrivatePage>} />
              <Route path="/calendar" element={<PrivatePage><CalendarPage /></PrivatePage>} />
              <Route path="/profile" element={<PrivatePage><ProfilePage /></PrivatePage>} />
              <Route path="/settings" element={<PrivatePage><SettingsPage /></PrivatePage>} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ToastProvider>
        </ThemeProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
