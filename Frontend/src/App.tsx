/* eslint-disable react-hooks/set-state-in-effect */
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ConfigProvider, Layout, Avatar, Dropdown, Space } from 'antd';
import ruRU from 'antd/locale/ru_RU';
import { UserOutlined, LogoutOutlined } from '@ant-design/icons';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import UsersPage from './pages/UsersPage';
import WorkoutsPage from './pages/WorkoutsPage';
import { authService } from './services/auth.service';
import { useState, useEffect } from 'react';

const { Content, Header } = Layout;

// Компонент для отображения шапки с навигацией
function AppHeader() {
  const [currentUser, setCurrentUser] = useState(() => authService.getCurrentUser());
  const location = useLocation();

  // Обновляем состояние при изменении пути
  useEffect(() => {
    setCurrentUser(authService.getCurrentUser());
  }, [location]);

  const handleLogout = () => {
    authService.logout();
    window.location.href = '/login';
  };

  const userMenuItems = [
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Выйти',
      onClick: handleLogout,
    },
  ];

  // Не показываем шапку на страницах логина и регистрации
  if (location.pathname === '/login' || location.pathname === '/register') {
    return null;
  }

  return (
    <>
      <Header style={{ 
        background: '#fff', 
        padding: '0 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        zIndex: 1
      }}>
        <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1890ff' }}>
          🏋️ Workout Tracker
        </div>
        {currentUser && (
          <Space>
            <span style={{ color: '#666' }}>{currentUser.fullName}</span>
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <Avatar 
                style={{ backgroundColor: '#1890ff', cursor: 'pointer' }}
                icon={<UserOutlined />}
              />
            </Dropdown>
          </Space>
        )}
      </Header>
      <Navbar />
    </>
  );
}

function App() {
  return (
    <ConfigProvider locale={ruRU}>
      <Router>
        <Layout style={{ minHeight: '100vh' }}>
          <AppHeader />
          <Content style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto', width: '100%' }}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route 
                path="/users" 
                element={
                  <ProtectedRoute>
                    <UsersPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/workouts" 
                element={
                  <ProtectedRoute>
                    <WorkoutsPage />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/" 
                element={
                  <Navigate to="/workouts" replace />
                } 
              />
            </Routes>
          </Content>
        </Layout>
      </Router>
    </ConfigProvider>
  );
}

export default App;