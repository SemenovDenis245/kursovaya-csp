import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ConfigProvider, Layout } from 'antd';
import ruRU from 'antd/locale/ru_RU';
import Navbar from './components/Navbar';
import UsersPage from './pages/UsersPage';
import WorkoutsPage from './pages/WorkoutsPage';

const { Content } = Layout;

function App() {
  return (
    <ConfigProvider locale={ruRU}>
      <Router>
        <Layout style={{ minHeight: '100vh' }}>
          <Navbar />
          <Content style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto', width: '100%' }}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/workouts" element={<WorkoutsPage />} />
            </Routes>
          </Content>
        </Layout>
      </Router>
    </ConfigProvider>
  );
}

// Простая домашняя страница
function HomePage() {
  return (
    <div style={{ textAlign: 'center', padding: '40px' }}>
      <h1>🏋️ Workout Tracker</h1>
      <p style={{ fontSize: '18px', color: '#666' }}>
        Система учета тренировок и прогресса
      </p>
      <div style={{ marginTop: '40px' }}>
        <h2>Возможности приложения:</h2>
        <ul style={{ textAlign: 'left', display: 'inline-block' }}>
          <li>✅ Управление пользователями</li>
          <li>✅ Ведение журнала тренировок</li>
          <li>✅ Отслеживание прогресса</li>
          <li>✅ Работа с упражнениями</li>
        </ul>
      </div>
    </div>
  );
}

export default App;