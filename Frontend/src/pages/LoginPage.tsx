/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from 'react';
import { Form, Input, Button, Card, message, Alert } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { usersApi } from '../services/api';
import { authService } from '../services/auth.service';
import type { User } from '../types';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const navigate = useNavigate();
  const [form] = Form.useForm();

  // Загрузка списка пользователей
  useEffect(() => {
    const loadUsers = async () => {
      try {
        const response = await usersApi.getAll();
        setUsers(response.data);
      } catch (error) {
        message.error('Ошибка загрузки пользователей');
      }
    };
    loadUsers();
  }, []);

  // Обработка входа
  const handleLogin = async (values: any) => {
    setLoading(true);
    try {
      // Ищем пользователя по email
      const user = users.find(
        u => u.email.toLowerCase() === values.email.toLowerCase()
      );

      if (!user) {
        message.error('Пользователь не найден');
        setLoading(false);
        return;
      }

      authService.login(user);
      message.success('Вход выполнен успешно!');
      navigate('/workouts');
    } catch (error) {
      message.error('Ошибка входа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh', 
      margin: 0,
      padding: 0,
    }}>
      <Card 
        title="🏋️ Workout Tracker - Вход" 
        style={{ width: 400, boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
      >
        <Alert
          message="Демонстрационный режим"
          description="Выберите пользователя из списка или создайте нового на странице регистрации"
          type="info"
          showIcon
          style={{ marginBottom: 24 }}
        />

        <Form
          form={form}
          name="login"
          onFinish={handleLogin}
          layout="vertical"
        >
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Введите email' },
              { type: 'email', message: 'Некорректный email' }
            ]}
          >
            <Input 
              prefix={<UserOutlined />} 
              placeholder="your@email.com"
              size="large"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Пароль"
            rules={[{ required: true, message: 'Введите пароль' }]}
          >
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="••••••••"
              size="large"
            />
          </Form.Item>

          <Form.Item>
            <Button 
              type="primary" 
              htmlType="submit" 
              loading={loading}
              block
              size="large"
            >
              Войти
            </Button>
          </Form.Item>

          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <Button 
              onClick={() => navigate('/register')}
              type="link"
            >
              Нет аккаунта? Зарегистрироваться
            </Button>
          </div>

          {users.length > 0 && (
            <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid #f0f0f0' }}>
              <small style={{ color: '#999' }}>
                Доступные пользователи:
                <ul style={{ margin: '8px 0 0 0', paddingLeft: 20 }}>
                  {users.map(u => (
                    <li key={u.id}>{u.email}</li>
                  ))}
                </ul>
              </small>
            </div>
          )}
        </Form>
      </Card>
    </div>
  );
};

export default LoginPage;