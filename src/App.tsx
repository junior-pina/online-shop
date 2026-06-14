import React from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import { Layout, Result } from 'antd';
import Header from './components/Header';
import ProductsPage from './components/ProductsPage';
import ClientsPage from './components/ClientsPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import AccessDeniedPage from './pages/AccessDeniedPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import UserManagementPage from './pages/UserManagementPage';
import { useI18n } from './i18n/I18nContext';
import './App.css';

const { Content, Footer } = Layout;

const App: React.FC = () => {
  const { t } = useI18n();

  return (
    <Router>
      <Layout className="layout app-shell">
        <Header />
        <Content className="app-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/registrar" element={<RegisterPage />} />
            <Route path="/esqueci-minha-senha" element={<ForgotPasswordPage />} />
            <Route path="/acesso-negado" element={<AccessDeniedPage />} />
            <Route path="/products" element={<ProductsPage />} />

            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
              <Route path="/clients" element={<ClientsPage />} />
              <Route path="/users" element={<UserManagementPage />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>

            <Route
              path="*"
              element={(
                <Result
                  status="404"
                  title="Pagina nao encontrada"
                  subTitle="A rota informada nao existe no sistema."
                />
              )}
            />
          </Routes>
        </Content>
        <Footer className="app-footer">
          Online Shop ©{new Date().getFullYear()} {t('footer.text')}
        </Footer>
      </Layout>
    </Router>
  );
};

export default App;
