/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import { usersApi } from '../services/api';
import { authService } from '../services/auth.service';
import { useNavigate } from 'react-router-dom';

const RegisterPage = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [form] = Form.useForm();

  const handleRegister = async (values: any) => {
    setLoading(true);
    try {
      const response = await usersApi.create({
        email: values.email,
        fullName: values.fullName,
        password: values.password,
      });

      // Автоматический вход после регистрации
      authService.login(response.data);
      message.success('Регистрация успешна!');
      navigate('/workouts');
    } catch (error: any) {
      if (error.response?.status === 409) {
        message.error('Пользователь с таким email уже существует');
      } else {
        message.error('Ошибка регистрации');
      }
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
        title="📝 Регистрация" 
        style={{ width: 400 }}
      >
        <Form
          form={form}
          name="register"
          onFinish={handleRegister}
          layout="vertical"
        >
          <Form.Item
            name="fullName"
            label="ФИО"
            rules={[
              { required: true, message: 'Введите ФИО' },
              { min: 3, message: 'Минимум 3 символа' }
            ]}
          >
            <Input 
              prefix={<UserOutlined />} 
              placeholder="Иванов Иван Иванович"
              size="large"
            />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Введите email' },
              { type: 'email', message: 'Некорректный email' }
            ]}
          >
            <Input 
              prefix={<MailOutlined />} 
              placeholder="your@email.com"
              size="large"
            />
          </Form.Item>

          <Form.Item
            name="password"
            label="Пароль"
            rules={[
              { required: true, message: 'Введите пароль' },
              { min: 6, message: 'Минимум 6 символов' }
            ]}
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
              Зарегистрироваться
            </Button>
          </Form.Item>

          <div style={{ textAlign: 'center' }}>
            <Button 
              onClick={() => navigate('/login')}
              type="link"
            >
              Уже есть аккаунт? Войти
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default RegisterPage;