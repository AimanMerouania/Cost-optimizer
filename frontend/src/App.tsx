import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PageSkeleton } from './components/Skeleton';
import { AlertsProvider } from './context/AlertsContext';
import { SettingsProvider } from './context/SettingsContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import CropsPage from './pages/CropsPage';
import CostsPage from './pages/CostsPage';
import AnalysisPage from './pages/AnalysisPage';
import LaborPage from './pages/LaborPage';
import SettingsPage from './pages/SettingsPage';
import InventoryPage from './pages/InventoryPage';
import IrrigationPage from './pages/IrrigationPage';
import AuditLogPage from './pages/AuditLogPage';
import FarmMapPage from './pages/FarmMapPage';
import HelpPage from './pages/HelpPage';
import HarvestsPage from './pages/HarvestsPage';
import { TasksPage } from './pages/TasksPage';
import { BudgetsPage } from './pages/BudgetsPage';

// Simple Route protection
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const { isAuthenticated, loading } = useAuth();

    if (loading) return (
        <div className="min-h-screen bg-[#0B0E14] text-white p-10 pt-28 max-w-[1440px] mx-auto">
            <PageSkeleton />
        </div>
    );

    if (!isAuthenticated) return <Navigate to="/login" />;

    return <Layout>{children}</Layout>;
};

const App: React.FC = () => {
    return (
        <AuthProvider>
            <SettingsProvider>
                <AlertsProvider>
                    <BrowserRouter>
                        <Routes>
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/register" element={<RegisterPage />} />
                            <Route
                                path="/"
                                element={
                                    <ProtectedRoute>
                                        <DashboardPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/crops"
                                element={
                                    <ProtectedRoute>
                                        <CropsPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/map"
                                element={
                                    <ProtectedRoute>
                                        <FarmMapPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/harvests"
                                element={
                                    <ProtectedRoute>
                                        <HarvestsPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/costs"
                                element={
                                    <ProtectedRoute>
                                        <CostsPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/budgets"
                                element={
                                    <ProtectedRoute>
                                        <BudgetsPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/labor"
                                element={
                                    <ProtectedRoute>
                                        <LaborPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/analysis"
                                element={
                                    <ProtectedRoute>
                                        <AnalysisPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/settings"
                                element={
                                    <ProtectedRoute>
                                        <SettingsPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/inventory"
                                element={
                                    <ProtectedRoute>
                                        <InventoryPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/irrigation"
                                element={
                                    <ProtectedRoute>
                                        <IrrigationPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/audit"
                                element={
                                    <ProtectedRoute>
                                        <AuditLogPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/help"
                                element={
                                    <ProtectedRoute>
                                        <HelpPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route
                                path="/tasks"
                                element={
                                    <ProtectedRoute>
                                        <TasksPage />
                                    </ProtectedRoute>
                                }
                            />
                            <Route path="*" element={<Navigate to="/" />} />
                        </Routes>
                    </BrowserRouter>
                </AlertsProvider>
            </SettingsProvider>
        </AuthProvider>
    );
};

export default App;
