import { Menu } from 'antd';
import { UserOutlined, CalendarOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const items = [
    {
      key: '/workouts',
      icon: <CalendarOutlined />,
      label: 'Тренировки',
    },
    {
      key: '/users',
      icon: <UserOutlined />,
      label: 'Пользователи',
    },
  ];

  return (
    <Menu
      mode="horizontal"
      selectedKeys={[location.pathname]}
      items={items}
      onClick={({ key }) => navigate(key)}
      style={{ marginBottom: 24 }}
    />
  );
};

export default Navbar;