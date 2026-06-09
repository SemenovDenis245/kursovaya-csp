/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from 'react';
import { Table, message, Tag } from 'antd';
import { usersApi } from '../services/api';
import type { User } from '../types';
import type { ColumnsType } from 'antd/es/table';

const UsersPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  // Загрузка пользователей
  const loadUsers = async () => {
    setLoading(true);
    try {
      const response = await usersApi.getAll();
      setUsers(response.data);
    } catch (error) {
      message.error('Ошибка загрузки пользователей');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // Колонки таблицы
  const columns: ColumnsType<User> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'ФИО',
      dataIndex: 'fullName',
      key: 'fullName',
    },
    {
      title: 'Дата регистрации',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleDateString('ru-RU'),
    },
    {
      title: 'Последняя тренировка',
      dataIndex: 'lastWorkoutDate',
      key: 'lastWorkoutDate',
      render: (date: string | null) => 
        date ? new Date(date).toLocaleDateString('ru-RU') : '-',
    },
    {
      title: 'Статус',
      key: 'status',
      render: (_, record) => (
        <Tag color={record.lastWorkoutDate ? 'green' : 'default'}>
          {record.lastWorkoutDate ? 'Активен' : 'Не активен'}
        </Tag>
      ),
    },
  ];

  return (
    <div>
      <h1>Пользователи системы</h1>
      <p style={{ color: '#666', marginBottom: 16 }}>
        Зарегистрировано пользователей: <strong>{users.length}</strong>
      </p>

      <Table
        columns={columns}
        dataSource={users}
        rowKey="id"
        loading={loading}
      />
    </div>
  );
};

export default UsersPage;