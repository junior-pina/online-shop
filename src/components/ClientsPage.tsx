import React, { useEffect, useState } from 'react';
import { Layout, Typography, Button, Table, Tag, Tooltip, Modal, Form, Input, Space, message, Select } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { fetchUsers, ApiUser, createUser } from '../services/api';
import { Client, ClientStatus } from '../types/Client';
import { capitalizeFirstLetter, formatDate, randomPastDate } from '../utils/format';

const { Content } = Layout;
const { Title } = Typography;

const statusColor = (status: ClientStatus) => (status === 'ACTIVATED' ? 'green' : 'red');

const ClientsPage: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [form] = Form.useForm();

  // Carregar usuários da API e adaptar para Client
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const users: ApiUser[] = await fetchUsers();
        const mapped: Client[] = users.map(u => {
          const first = capitalizeFirstLetter(u.name?.firstname || '');
          const last = capitalizeFirstLetter(u.name?.lastname || '');
          const fullName = `${first} ${last}`.trim() || (u.username || 'Usuário');
          const addr = u.address ? `${u.address.street || ''} ${u.address.number || ''} - ${u.address.city || ''}`.trim() : '';
          const createdAt = randomPastDate(5);
          const status: ClientStatus = Math.random() > 0.2 ? 'ACTIVATED' : 'DEACTIVATED';
          return {
            id: u.id,
            name: fullName,
            email: u.email || `${u.username}@example.com`,
            createdAt,
            address: addr,
            phone: u.phone || '',
            status,
          };
        });
        setClients(mapped);
      } catch (err) {
        console.error(err);
        message.error('Falha ao carregar usuários.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const showCreateModal = () => {
    setEditingClient(null);
    form.resetFields();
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
        // Atualização local
        setClients(prev => prev.map(c => c.id === editingClient.id ? { ...c, ...base } : c));
        message.success('Cliente atualizado com sucesso');
      } else {
        // Criação: opcionalmente enviar à API, mas manter no estado local para refletir na UI
        const tempId = (clients.length ? Math.max(...clients.map(c => c.id)) + 1 : 1);
        const created: Client = { id: tempId, createdAt: randomPastDate(5), ...base };
        setClients(prev => [created, ...prev]);
        message.success('Cliente criado com sucesso');
        // Tentativa best-effort de criar na API (não bloqueia UI)
        try {
          await createUser({
            email: created.email,
            username: created.email.split('@')[0],
            name: { firstname: created.name.split(' ')[0] || created.name, lastname: created.name.split(' ').slice(1).join(' ') },
            address: { city: created.address },
            phone: created.phone,
          });
        } catch (apiErr) {
          // Silencioso: a Fake Store pode rejeitar payload mínimo; não impedir fluxo
          console.warn('Falha ao criar na API (ignorado):', apiErr);
        }
      }

      setIsModalVisible(false);
      setEditingClient(null);
      form.resetFields();
    } catch (e) {
      // erros de validação
    }
  };

  const handleDelete = (client: Client) => {
    Modal.confirm({
      title: 'Excluir cliente',
      content: `Tem certeza que deseja excluir ${client.name}?`,
      okText: 'Excluir',
      cancelText: 'Cancelar',
      okButtonProps: { danger: true },
      onOk: () => {
        setClients(prev => prev.filter(c => c.id !== client.id));
        message.success('Cliente excluído');
      },
    });
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a: Client, b: Client) => a.name.localeCompare(b.name),
      render: (text: string) => capitalizeFirstLetter(text),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Created At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      sorter: (a: Client, b: Client) => a.createdAt.getTime() - b.createdAt.getTime(),
      render: (date: Date) => formatDate(date),
    },
    {
      title: 'Address',
      dataIndex: 'address',
      key: 'address',
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      sorter: (a: Client, b: Client) => (a.status === b.status ? 0 : a.status === 'ACTIVATED' ? -1 : 1),
      render: (status: ClientStatus) => <Tag color={statusColor(status)}>{status}</Tag>,
    },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, record: Client) => (
        <Space>
          <Tooltip title="Editar">
            <Button type="text" icon={<EditOutlined />} onClick={() => showEditModal(record)} />
          </Tooltip>
          <Tooltip title="Excluir">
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
          <Title level={4} style={{ margin: 0 }}>List of Clients</Title>
          <Button type="primary" icon={<PlusOutlined />} onClick={showCreateModal}>New Client</Button>
        </div>
        
        <Table
          rowKey="id"
          loading={loading}
          dataSource={clients}
          columns={columns as any}
          pagination={{ pageSize: 10 }}
        />

        <Modal
          title={editingClient ? 'Edit Client' : 'New Client'}
          open={isModalVisible}
          onCancel={handleCancel}
          onOk={handleSubmit}
          okText={editingClient ? 'Save' : 'Create'}
          cancelText="Cancel"
          maskClosable={false}
          keyboard={false}
        >
          <Form form={form} layout="vertical">
            <Form.Item name="name" label="Name" rules={[{ required: true, message: 'Informe o nome' }]}> 
              <Input placeholder="John Doe" />
            </Form.Item>
            <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: 'Informe um e-mail válido' }]}> 
              <Input placeholder="john@gmail.com" />
            </Form.Item>
            <Form.Item name="address" label="Address"> 
              <Input placeholder="Rua 123 - Cidade" />
            </Form.Item>
            <Form.Item name="phone" label="Phone"> 
              <Input placeholder="(11) 99999-9999" />
            </Form.Item>
            <Form.Item name="status" label="Status" rules={[{ required: true, message: 'Selecione o status' }]}> 
              <Select placeholder="Selecione">
                <Select.Option value="ACTIVATED">ACTIVATED</Select.Option>
                <Select.Option value="DEACTIVATED">DEACTIVATED</Select.Option>
              </Select>
            </Form.Item>
          </Form>
        </Modal>
      </Content>
    </Layout>
  );
};

export default ClientsPage;
