import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';

import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import MyRegistrationsPage from './pages/MyRegistrationsPage';
import LoginPage from './pages/LoginPage';
import CoursesPage from './pages/CoursesPage';
import AdminCoursesPage from './pages/AdminCoursesPage';
import RegisterCoursePage from './pages/RegisterCoursePage';
import ApiKeysPage from './pages/ApiKeysPage';

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Navbar />

                <Routes>
                    {/* Trang mặc định */}
                    <Route
                        path="/"
                        element={
                            <Navigate
                                to="/courses"
                                replace
                            />
                        }
                    />

                    {/* Đăng nhập */}
                    <Route
                        path="/login"
                        element={<LoginPage />}
                    />

                    {/* Danh sách môn học - công khai */}
                    <Route
                        path="/courses"
                        element={<CoursesPage />}
                    />

                    {/* Quản trị môn học - chỉ ADMIN */}
                    <Route
                        path="/admin/courses"
                        element={
                            <ProtectedRoute requiredRole="ADMIN">
                                <AdminCoursesPage />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/admin/api-keys"
                        element={
                            <ProtectedRoute requiredRole="ADMIN">
                                <ApiKeysPage />
                            </ProtectedRoute>
                        }
                    />

                    {/* Đăng ký học phần - chỉ STUDENT */}
                    <Route
                        path="/register-course"
                        element={
                            <ProtectedRoute requiredRole="STUDENT">
                                <RegisterCoursePage />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/my-registrations"
                        element={
                            <ProtectedRoute requiredRole="STUDENT">
                                <MyRegistrationsPage />
                            </ProtectedRoute>
                        }
                    />

                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;