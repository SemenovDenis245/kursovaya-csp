/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from 'react';
import { 
  Table, Button, Modal, Form, Input, DatePicker, 
  InputNumber, message, Space, Popconfirm, Card, Row, Col, Tag} from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { workoutsApi, exercisesApi } from '../services/api';
import { authService } from '../services/auth.service';
import type { Workout, CreateWorkoutDto, Exercise } from '../types';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';

const { TextArea } = Input;

const WorkoutsPage = () => {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();

  // Загрузка данных
  const loadData = async () => {
    setLoading(true);
    try {
      const [workoutsRes, exercisesRes] = await Promise.all([
        workoutsApi.getAll(),
        exercisesApi.getAll(),
      ]);
      setWorkouts(workoutsRes.data);
      setExercises(exercisesRes.data);
    } catch (error) {
      message.error('Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Открытие модального окна
  const showModal = () => {
    form.resetFields();
    form.setFieldsValue({
      workoutDate: dayjs(),
      exercises: [{ exerciseId: undefined, sets: 3, reps: 10, weightKg: 0 }],
    });
    setModalVisible(true);
  };

  // Сохранение тренировки
  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      const currentUser = authService.getCurrentUser();
      
      if (!currentUser) {
        message.error('Пользователь не авторизован');
        return;
      }
      
      const workoutData: CreateWorkoutDto = {
        userId: currentUser.id,
        workoutDate: values.workoutDate.format('YYYY-MM-DD'),
        durationMinutes: values.durationMinutes ? Number(values.durationMinutes) : undefined,
        notes: values.notes,
        exercises: values.exercises.map((ex: any) => ({
          exerciseId: Number(ex.exerciseId),
          sets: Number(ex.sets),
          reps: Number(ex.reps),
          weightKg: Number(ex.weightKg),
        })),
      };
      
      await workoutsApi.create(workoutData);
      message.success('Тренировка создана');
      setModalVisible(false);
      loadData();
    } catch (error) {
      console.error('Ошибка сохранения:', error);
      message.error('Ошибка сохранения');
    }
  };

  // Удаление тренировки
  const handleDelete = async (id: number) => {
    try {
      await workoutsApi.delete(id);
      message.success('Тренировка удалена');
      loadData();
    } catch (error) {
      message.error('Ошибка удаления');
    }
  };

  // Добавление поля упражнения
  const addExerciseField = () => {
    const current = form.getFieldValue('exercises') || [];
    form.setFieldsValue({
      exercises: [...current, { exerciseId: undefined, sets: 3, reps: 10, weightKg: 0 }],
    });
  };

  // Колонки таблицы
  const columns: ColumnsType<Workout> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: 'Пользователь',
      dataIndex: ['user', 'fullName'],
      key: 'userName',
    },
    {
      title: 'Дата',
      dataIndex: 'workoutDate',
      key: 'workoutDate',
      render: (date: string) => new Date(date).toLocaleDateString('ru-RU'),
    },
    {
      title: 'Длительность (мин)',
      dataIndex: 'durationMinutes',
      key: 'durationMinutes',
    },
    {
      title: 'Упражнения',
      key: 'exercises',
      render: (_, record) => (
        <Space direction="vertical" size="small">
          {record.workoutExercises?.map((ex, idx) => (
            <Tag key={idx} color="blue">
              {ex.exercise?.name || `Упр. ${ex.exerciseId}`}: {ex.sets}x{ex.reps} @ {ex.weightKg}кг
            </Tag>
          ))}
        </Space>
      ),
    },
    {
      title: 'Действия',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Popconfirm
            title="Удалить тренировку?"
            onConfirm={() => handleDelete(record.id)}
            okText="Да"
            cancelText="Отмена"
          >
            <Button danger icon={<DeleteOutlined />}>
              Удалить
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h1>Тренировки</h1>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={showModal}
        style={{ marginBottom: 16 }}
      >
        Добавить тренировку
      </Button>

      <Table
        columns={columns}
        dataSource={workouts}
        rowKey="id"
        loading={loading}
        expandable={{
          expandedRowRender: (record) => (
            <Card size="small" title="Заметки" style={{ margin: '12px 0' }}>
              <p>{record.notes || 'Нет заметок'}</p>
            </Card>
          ),
        }}
      />

      <Modal
        title="Создание тренировки"
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => setModalVisible(false)}
        width={800}
      >
        <Form form={form} layout="vertical">
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="workoutDate"
                label="Дата тренировки"
                rules={[{ required: true, message: 'Выберите дату' }]}
              >
                <DatePicker style={{ width: '100%' }} format="DD.MM.YYYY" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="durationMinutes"
                label="Длительность (минут)"
              >
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="notes" label="Заметки">
            <TextArea rows={2} />
          </Form.Item>

          <Form.List name="exercises">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <Card 
                    key={key} 
                    size="small" 
                    title={`Упражнение ${name + 1}`}
                    style={{ marginBottom: 8 }}
                    extra={
                      fields.length > 1 && (
                        <Button 
                          type="link" 
                          danger 
                          onClick={() => remove(name)}
                        >
                          Удалить
                        </Button>
                      )
                    }
                  >
                    <Row gutter={16}>
                      <Col span={12}>
                        <Form.Item
                          {...restField}
                          name={[name, 'exerciseId']}
                          label="Упражнение"
                          rules={[{ required: true, message: 'Выберите упражнение' }]}
                        >
                          <select className="ant-select" style={{ width: '100%' }}>
                            <option value="">Выберите упражнение</option>
                            {exercises.map((ex) => (
                              <option key={ex.id} value={ex.id}>
                                {ex.name} ({ex.muscleGroup})
                              </option>
                            ))}
                          </select>
                        </Form.Item>
                      </Col>
                      <Col span={4}>
                        <Form.Item
                          {...restField}
                          name={[name, 'sets']}
                          label="Подходы"
                          rules={[{ required: true }]}
                        >
                          <InputNumber min={1} style={{ width: '100%' }} />
                        </Form.Item>
                      </Col>
                      <Col span={4}>
                        <Form.Item
                          {...restField}
                          name={[name, 'reps']}
                          label="Повторения"
                          rules={[{ required: true }]}
                        >
                          <InputNumber min={1} style={{ width: '100%' }} />
                        </Form.Item>
                      </Col>
                      <Col span={4}>
                        <Form.Item
                          {...restField}
                          name={[name, 'weightKg']}
                          label="Вес (кг)"
                        >
                          <InputNumber min={0} step={0.5} style={{ width: '100%' }} />
                        </Form.Item>
                      </Col>
                    </Row>
                  </Card>
                ))}
                <Button type="dashed" onClick={addExerciseField} block>
                  + Добавить упражнение
                </Button>
              </>
            )}
          </Form.List>
        </Form>
      </Modal>
    </div>
  );
};

export default WorkoutsPage;