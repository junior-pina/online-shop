import React, { useEffect, useState } from 'react';
import {
  Button,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  notification,
} from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import {
  createRegisteredUser,
  deleteRegisteredUser,
  getRegisteredUsers,
  getStoredSession,
  updateRegisteredUser,
} from '../services/authService';
import { refreshSession } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { AuthUser, UserRole } from '../types/Auth';
import { useI18n } from '../i18n/I18nContext';

const { Text, Title } = Typography;

interface UserFormValues {
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  active: boolean;
  password?: string;
}

const UserManagementPage: React.FC = () => {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector(state => state.auth.user);
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AuthUser | null>(null);
  const [form] = Form.useForm<UserFormValues>();

  const loadUsers = async () => {
    try {
      setLoading(true);
      setUsers(await getRegisteredUsers());
    } catch (err: any) {
      notification.error({
        message: t('users.loadError'),
        description: err?.message || t('users.loadErrorDescription'),
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const openCreateModal = () => {
    setEditingUser(null);
    form.resetFields();
    form.setFieldsValue({ role: 'CLIENT', active: true });
    setModalOpen(true);
  };

  const openEditModal = (user: AuthUser) => {
    setEditingUser(user);
    form.setFieldsValue({
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      active: user.active,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingUser(null);
    form.resetFields();
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const values = await form.validateFields();

      if (editingUser) {
        await updateRegisteredUser(editingUser.id, {
          name: values.name,
          email: values.email,
          phone: values.phone,
          role: values.role,
          active: values.active,
        });

        if (editingUser.id === currentUser?.id) {
          dispatch(refreshSession(getStoredSession()));
        }

        notification.success({ message: t('users.updated') });
      } else {
        await createRegisteredUser({
          name: values.name,
          email: values.email,
          phone: values.phone,
          password: values.password || '',
          role: values.role,
          active: values.active,
        });

        notification.success({ message: t('users.created') });
      }

      closeModal();
      await loadUsers();
    } catch (err: any) {
      if (err?.errorFields) return;

      notification.error({
        message: t('users.saveError'),
        description: err?.message || t('users.saveErrorDescription'),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (user: AuthUser) => {
    try {
      await deleteRegisteredUser(user.id);
      notification.success({ message: t('users.deleted') });
      await loadUsers();
    } catch (err: any) {
      notification.error({
        message: t('users.deleteError'),
        description: err?.message || t('users.deleteErrorDescription'),
      });
    }
  };

  return (
    <div className="admin-page">
      <div className="page-heading">
        <div>
          <Title level={2}>{t('users.title')}</Title>
          <Text type="secondary">{t('users.subtitle')}</Text>
        </div>

        <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
          {t('users.new')}
        </Button>
      </div>

      <Table
        rowKey="id"
        loading={loading}
        dataSource={users}
        scroll={{ x: 900 }}
        columns={[
          {
            title: t('common.name'),
            dataIndex: 'name',
            sorter: (a: AuthUser, b: AuthUser) => a.name.localeCompare(b.name),
          },
          {
            title: 'E-mail',
            dataIndex: 'email',
          },
          {
            title: t('common.phone'),
            dataIndex: 'phone',
          },
          {
            title: t('common.role'),
            dataIndex: 'role',
            render: (role: UserRole) => (
              <Tag color={role === 'ADMIN' ? 'purple' : 'blue'}>
                {role === 'ADMIN' ? t('role.admin') : t('role.client')}
              </Tag>
            ),
            filters: [
              { text: 'ADMIN', value: 'ADMIN' },
              { text: t('role.client'), value: 'CLIENT' },
            ],
            onFilter: (value, record) => record.role === value,
          },
          {
            title: t('common.status'),
            dataIndex: 'active',
            render: (active: boolean) => (
              <Tag color={active ? 'green' : 'red'}>
                {active ? t('common.active') : t('common.inactive')}
              </Tag>
            ),
          },
          {
            title: t('common.actions'),
            key: 'actions',
            render: (_: unknown, record: AuthUser) => (
              <Space>
                <Button type="text" icon={<EditOutlined />} onClick={() => openEditModal(record)}>
                  {t('common.edit')}
                </Button>
                <Popconfirm
                  title={t('users.deleteTitle')}
                  description={`${t('users.deleteQuestion')} ${record.name}?`}
                  okText={t('common.delete')}
                  cancelText={t('common.cancel')}
                  okButtonProps={{ danger: true }}
                  onConfirm={() => handleDelete(record)}
                  disabled={record.id === currentUser?.id}
                >
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    disabled={record.id === currentUser?.id}
                  >
                    {t('common.delete')}
                  </Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editingUser ? t('users.edit') : t('users.new')}
        open={modalOpen}
        onCancel={closeModal}
        onOk={handleSave}
        okText={editingUser ? t('common.save') : t('common.create')}
        cancelText={t('common.cancel')}
        confirmLoading={saving}
        destroyOnClose
      >
        <Form form={form} layout="vertical" requiredMark={false}>
          <Form.Item name="name" label={t('common.fullName')} rules={[{ required: true, message: t('validation.requiredName') }]}>
            <Input placeholder={t('common.fullName')} />
          </Form.Item>

          <Form.Item
            name="email"
            label="E-mail"
            normalize={(value: string) => value?.trim().toLowerCase()}
            rules={[
              { required: true, message: t('validation.requiredEmail') },
              { type: 'email', message: t('validation.validEmail') },
            ]}
          >
            <Input placeholder="usuario@email.com" />
          </Form.Item>

          <Form.Item name="phone" label={t('common.phone')} rules={[{ required: true, message: t('validation.requiredPhone') }]}>
            <Input placeholder="(11) 99999-9999" />
          </Form.Item>

          {!editingUser && (
            <Form.Item
              name="password"
              label={t('auth.password')}
              rules={[
                { required: true, message: t('validation.requiredInitialPassword') },
                { min: 8, message: t('validation.minPassword') },
              ]}
            >
              <Input.Password placeholder={t('auth.password')} />
            </Form.Item>
          )}

          <Form.Item name="role" label={t('common.role')} rules={[{ required: true, message: t('validation.requiredRole') }]}>
            <Select
              options={[
                { label: 'ADMIN', value: 'ADMIN' },
                { label: t('role.client'), value: 'CLIENT' },
              ]}
            />
          </Form.Item>

          <Form.Item name="active" label={t('users.activeUser')} valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserManagementPage;
