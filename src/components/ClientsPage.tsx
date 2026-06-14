import React, { useEffect, useState } from 'react';
import { Button, Form, Input, Layout, Modal, Select, Space, Table, Tag, Tooltip, Typography, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import { fetchUsers, ApiUser, createUser } from '../services/api';
import { backendClients, isBackendUnavailable } from '../services/backendApi';
import { getRegisteredUsers } from '../services/authService';
import { Client, ClientStatus } from '../types/Client';
import { capitalizeFirstLetter, formatDate, randomPastDate } from '../utils/format';
import { useI18n } from '../i18n/I18nContext';

const { Content } = Layout;
const { Title, Text } = Typography;

const statusColor = (status: ClientStatus) => (status === 'ACTIVATED' ? 'green' : 'red');

const numericIdFromString = (value: string) => (
  value.split('').reduce((total, char) => total + char.charCodeAt(0), 0) + 10000
);

const ClientsPage: React.FC = () => {
  const { t } = useI18n();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        try {
          setClients(await backendClients.list());
          return;
        } catch (error) {
          if (!isBackendUnavailable(error)) {
            throw error;
          }
        }

        const registeredUsers = await getRegisteredUsers();
        const localClients: Client[] = registeredUsers
          .filter(user => user.role === 'CLIENT')
          .map(user => ({
            id: numericIdFromString(user.id),
            name: user.name,
            email: user.email,
            createdAt: new Date(user.createdAt),
            address: '',
            phone: user.phone,
            status: user.active ? 'ACTIVATED' : 'DEACTIVATED',
          }));

        let apiUsers: ApiUser[] = [];
        try {
          apiUsers = await fetchUsers();
        } catch {
          apiUsers = [];
        }

        const localEmails = new Set(localClients.map(client => client.email.toLowerCase()));
        const mapped: Client[] = apiUsers
          .filter(user => !localEmails.has((user.email || '').toLowerCase()))
          .map(user => {
            const first = capitalizeFirstLetter(user.name?.firstname || '');
            const last = capitalizeFirstLetter(user.name?.lastname || '');
            const fullName = `${first} ${last}`.trim() || (user.username || 'Usuario');
            const address = user.address
              ? `${user.address.street || ''} ${user.address.number || ''} - ${user.address.city || ''}`.trim()
              : '';

            return {
              id: user.id,
              name: fullName,
              email: user.email || `${user.username}@example.com`,
              createdAt: randomPastDate(5),
              address,
              phone: user.phone || '',
              status: Math.random() > 0.2 ? 'ACTIVATED' : 'DEACTIVATED',
            };
          });

        setClients([...localClients, ...mapped]);
      } catch (err: any) {
        message.error(err?.message || t('clients.loadError'));
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const showCreateModal = () => {
    setEditingClient(null);
    form.resetFields();
    form.setFieldsValue({ status: 'ACTIVATED' });
    setIsModalVisible(true);
  };

  const showEditModal = (client: Client) => {
    setEditingClient(client);
    form.setFieldsValue({
      name: client.name,
      email: client.email,
      address: client.address,
      phone: client.phone,
      status: client.status,
    });
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingClient(null);
    form.resetFields();
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      const base: Omit<Client, 'id' | 'createdAt'> = {
        name: values.name.trim(),
        email: values.email.trim(),
        address: values.address?.trim() || '',
        phone: values.phone?.trim() || '',
        status: values.status as ClientStatus,
      };

      if (editingClient) {
        const nextClient: Client = { ...editingClient, ...base };
        let savedClient = nextClient;
        try {
          savedClient = await backendClients.update(nextClient);
        } catch (error) {
          if (!isBackendUnavailable(error)) {
            throw error;
          }
        }

        setClients(prev => prev.map(client => client.id === editingClient.id ? savedClient : client));
        message.success(t('clients.updated'));
      } else {
        const tempId = clients.length ? Math.max(...clients.map(client => client.id)) + 1 : 1;
        let created: Client = { id: tempId, createdAt: new Date(), ...base };

        try {
          created = await backendClients.create(base);
        } catch (error) {
          if (!isBackendUnavailable(error)) {
            throw error;
          }
        }

        setClients(prev => [created, ...prev]);
        message.success(t('clients.created'));

        try {
          await createUser({
            email: created.email,
            username: created.email.split('@')[0],
            name: {
              firstname: created.name.split(' ')[0] || created.name,
              lastname: created.name.split(' ').slice(1).join(' '),
            },
            address: { city: created.address },
            phone: created.phone,
          });
        } catch {
          // The external demo API is best-effort only; Hibernate remains the authoritative persistence layer.
        }
      }

      handleCancel();
    } catch (err: any) {
      if (!err?.errorFields) {
        message.error(err?.message || t('clients.saveError'));
      }
    }
  };

  const handleDelete = (client: Client) => {
    Modal.confirm({
      title: t('clients.deleteTitle'),
      content: `${t('clients.deleteQuestion')} ${client.name}?`,
      okText: t('common.delete'),
      cancelText: t('common.cancel'),
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          try {
            await backendClients.remove(client.id);
          } catch (error) {
            if (!isBackendUnavailable(error)) {
              throw error;
            }
          }

          setClients(prev => prev.filter(item => item.id !== client.id));
          message.success(t('clients.deleted'));
        } catch (err: any) {
          message.error(err?.message || t('clients.deleteError'));
        }
      },
    });
  };

  const columns = [
    {
      title: t('common.name'),
      dataIndex: 'name',
      key: 'name',
      sorter: (a: Client, b: Client) => a.name.localeCompare(b.name),
      render: (text: string) => capitalizeFirstLetter(text),
    },
    {
      title: 'E-mail',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: t('dashboard.registeredAt'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      sorter: (a: Client, b: Client) => a.createdAt.getTime() - b.createdAt.getTime(),
      render: (date: Date) => formatDate(date),
    },
    {
      title: t('common.address'),
      dataIndex: 'address',
      key: 'address',
    },
    {
      title: t('common.phone'),
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: t('common.status'),
      dataIndex: 'status',
      key: 'status',
      sorter: (a: Client, b: Client) => (a.status === b.status ? 0 : a.status === 'ACTIVATED' ? -1 : 1),
      render: (status: ClientStatus) => (
        <Tag color={statusColor(status)}>
          {status === 'ACTIVATED' ? t('common.active') : t('common.inactive')}
        </Tag>
      ),
    },
    {
      title: t('common.actions'),
      key: 'action',
      render: (_: unknown, record: Client) => (
        <Space>
          <Tooltip title={t('common.edit')}>
            <Button type="text" icon={<EditOutlined />} onClick={() => showEditModal(record)} />
          </Tooltip>
          <Tooltip title={t('common.delete')}>
            <Button type="text" danger icon={<DeleteOutlined />} onClick={() => handleDelete(record)} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <Layout>
      <Content style={{ padding: '0 50px', marginTop: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <Title level={4} style={{ margin: 0 }}>{t('clients.title')}</Title>
            <Text type="secondary">{t('clients.subtitle')}</Text>
          </div>
          <Button type="primary" icon={<PlusOutlined />} onClick={showCreateModal}>{t('clients.new')}</Button>
        </div>

        <Table
          rowKey="id"
          loading={loading}
          dataSource={clients}
          columns={columns as any}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 900 }}
        />

        <Modal
          title={editingClient ? t('clients.edit') : t('clients.new')}
          open={isModalVisible}
          onCancel={handleCancel}
          onOk={handleSubmit}
          okText={editingClient ? t('common.save') : t('common.create')}
          cancelText={t('common.cancel')}
          maskClosable={false}
          keyboard={false}
        >
          <Form form={form} layout="vertical" requiredMark={false}>
            <Form.Item name="name" label={t('common.name')} rules={[{ required: true, message: t('validation.requiredName') }]}>
              <Input placeholder="Maria Silva" />
            </Form.Item>
            <Form.Item name="email" label={t('common.email')} rules={[{ required: true, type: 'email', message: t('validation.validEmail') }]}>
              <Input placeholder="maria@email.com" />
            </Form.Item>
            <Form.Item name="address" label={t('common.address')}>
              <Input placeholder="Rua 123 - Cidade" />
            </Form.Item>
            <Form.Item name="phone" label={t('common.phone')}>
              <Input placeholder="(11) 99999-9999" />
            </Form.Item>
            <Form.Item name="status" label={t('common.status')} rules={[{ required: true, message: t('validation.requiredStatus') }]}>
              <Select placeholder={t('common.select')}>
                <Select.Option value="ACTIVATED">{t('common.active')}</Select.Option>
                <Select.Option value="DEACTIVATED">{t('common.inactive')}</Select.Option>
              </Select>
            </Form.Item>
          </Form>
        </Modal>
      </Content>
    </Layout>
  );
};

export default ClientsPage;
