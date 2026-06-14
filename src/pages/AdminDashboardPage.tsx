import React, { useEffect, useMemo, useState } from 'react';
import {
  Avatar,
  Card,
  Col,
  Row,
  Space,
  Spin,
  Statistic,
  Table,
  Tag,
  Typography,
  notification,
} from 'antd';
import {
  DollarOutlined,
  LineChartOutlined,
  ProductOutlined,
  ShoppingOutlined,
  TeamOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { buildTopProducts, latestSales as fallbackLatestSales, monthlyDashboardData } from '../data/dashboardData';
import { fetchProducts } from '../store/productSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { AuthUser } from '../types/Auth';
import { getRegisteredUsers } from '../services/authService';
import { backendDashboard, isBackendUnavailable } from '../services/backendApi';
import { useI18n } from '../i18n/I18nContext';

const { Text, Title } = Typography;

const chartColors = ['#2563eb', '#059669', '#f59e0b', '#dc2626', '#7c3aed', '#0891b2'];

const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
}).format(value);

const formatDate = (date: string) => new Intl.DateTimeFormat('pt-BR').format(new Date(date));

type LatestClientRow = {
  id: string | number;
  name: string;
  email: string;
  createdAt: string;
};

type LatestSaleStatus = 'PAID' | 'PROCESSING' | 'SHIPPED';

type LatestSaleRow = {
  id: string;
  total: number;
  status: string;
  statusType: LatestSaleStatus;
};

const AdminDashboardPage: React.FC = () => {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const { items: products, loading: loadingProducts } = useAppSelector(state => state.products);
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [dashboard, setDashboard] = useState<Awaited<ReturnType<typeof backendDashboard>> | null>(null);
  const [loadingDashboard, setLoadingDashboard] = useState(true);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoadingUsers(true);
        setUsers(await getRegisteredUsers());
      } catch (err: any) {
        notification.error({
          message: t('dashboard.loadUsersError'),
          description: err?.message || t('dashboard.loadUsersErrorDescription'),
        });
      } finally {
        setLoadingUsers(false);
      }
    };

    loadUsers();
  }, []);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoadingDashboard(true);
        setDashboard(await backendDashboard());
      } catch (err: any) {
        if (!isBackendUnavailable(err)) {
          notification.error({
            message: t('dashboard.loadError'),
            description: err?.message || t('dashboard.loadErrorDescription'),
          });
        }
      } finally {
        setLoadingDashboard(false);
      }
    };

    loadDashboard();
  }, []);

  const clientUsers = useMemo(() => users.filter(user => user.role === 'CLIENT'), [users]);
  const currentMonthIndex = new Date().getMonth();
  const monthlyData = dashboard?.monthlyData || monthlyDashboardData;
  const currentMonth = monthlyData[currentMonthIndex] || monthlyData[monthlyData.length - 1];

  const newClientsThisMonth = clientUsers.filter(user => {
    const createdAt = new Date(user.createdAt);
    const now = new Date();
    return createdAt.getMonth() === now.getMonth() && createdAt.getFullYear() === now.getFullYear();
  }).length;

  const topProducts = useMemo(() => dashboard?.topProducts || buildTopProducts(products), [dashboard, products]);
  const latestClients = useMemo<LatestClientRow[]>(() => {
    const source = dashboard?.latestClients
      ? dashboard.latestClients.map(client => ({
        id: client.id,
        name: client.name,
        email: client.email,
        createdAt: client.createdAt,
      }))
      : clientUsers.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      }));

    return source
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 6);
  }, [clientUsers, dashboard]);
  const latestSales = useMemo<LatestSaleRow[]>(() => {
    const statusLabel = (status: LatestSaleStatus) => (
      status === 'PAID'
        ? t('dashboard.statusPaid')
        : status === 'SHIPPED'
          ? t('dashboard.statusShipped')
          : t('dashboard.statusProcessing')
    );

    if (dashboard?.latestSales) {
      return dashboard.latestSales.map(sale => ({
        id: sale.orderCode,
        total: sale.total,
        status: statusLabel(sale.status),
        statusType: sale.status,
      }));
    }

    return fallbackLatestSales.map(sale => {
      const statusType: LatestSaleStatus = sale.status === 'Pago' ? 'PAID' : sale.status === 'Enviado' ? 'SHIPPED' : 'PROCESSING';
      return {
        id: sale.id,
        total: sale.total,
        status: statusLabel(statusType),
        statusType,
      };
    });
  }, [dashboard, t]);

  const loading = loadingProducts || loadingUsers || loadingDashboard;
  const totalClients = dashboard?.totalClients ?? clientUsers.length;
  const totalProducts = dashboard?.totalProducts ?? products.length;
  const newClients = dashboard?.newClientsThisMonth ?? newClientsThisMonth;
  const salesThisMonth = dashboard?.salesThisMonth ?? currentMonth.sales;
  const monthlyRevenue = dashboard?.monthlyRevenue ?? currentMonth.revenue;

  return (
    <div className="admin-page">
      <div className="page-heading">
        <div>
          <Title level={2}>{t('dashboard.title')}</Title>
          <Text type="secondary">{t('dashboard.subtitle')}</Text>
        </div>
      </div>

      <Spin spinning={loading}>
        <Row gutter={[16, 16]} className="metric-grid">
          <Col xs={24} sm={12} xl={4}>
            <Card className="metric-card">
              <Statistic title={t('dashboard.totalClients')} value={totalClients} prefix={<TeamOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12} xl={5}>
            <Card className="metric-card">
              <Statistic title={t('dashboard.newClientsMonth')} value={newClients} prefix={<UserAddOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12} xl={4}>
            <Card className="metric-card">
              <Statistic title={t('dashboard.totalProducts')} value={totalProducts} prefix={<ProductOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12} xl={5}>
            <Card className="metric-card">
              <Statistic title={t('dashboard.salesMonth')} value={salesThisMonth} prefix={<ShoppingOutlined />} />
            </Card>
          </Col>
          <Col xs={24} sm={12} xl={6}>
            <Card className="metric-card">
              <Statistic
                title={t('dashboard.monthlyRevenue')}
                value={monthlyRevenue}
                prefix={<DollarOutlined />}
                formatter={value => formatCurrency(Number(value))}
              />
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]} className="dashboard-section">
          <Col xs={24} lg={12}>
            <Card title={t('dashboard.newClientsByMonth')} className="dashboard-card">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="customers" name={t('common.customers')} fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card title={t('dashboard.salesByMonth')} className="dashboard-card">
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="sales" name={t('dashboard.sales')} stroke="#059669" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card title={t('dashboard.monthlyRevenue')} className="dashboard-card">
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={value => `R$ ${Number(value) / 1000}k`} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Area type="monotone" dataKey="revenue" name={t('dashboard.revenue')} stroke="#f59e0b" fill="#fef3c7" />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </Col>

          <Col xs={24} lg={12}>
            <Card title={t('dashboard.topProducts')} className="dashboard-card">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Tooltip formatter={(value) => `${value} ${t('dashboard.sales').toLowerCase()}`} />
                  <Legend />
                  <Pie
                    data={topProducts.slice(0, 5)}
                    dataKey="sold"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={102}
                    paddingAngle={4}
                  >
                    {topProducts.slice(0, 5).map((item, index) => (
                      <Cell key={item.id} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </Col>
        </Row>

        <Row gutter={[16, 16]} className="dashboard-section">
          <Col xs={24} xl={8}>
            <Card title={t('dashboard.latestClients')} className="dashboard-card">
              <Table
                rowKey="id"
                size="small"
                pagination={false}
                dataSource={latestClients}
                columns={[
                  {
                    title: t('common.customer'),
                    dataIndex: 'name',
                    render: (_: string, record: LatestClientRow) => (
                      <Space>
                        <Avatar>{record.name.charAt(0).toUpperCase()}</Avatar>
                        <div>
                          <Text strong>{record.name}</Text>
                          <br />
                          <Text type="secondary">{record.email}</Text>
                        </div>
                      </Space>
                    ),
                  },
                  {
                    title: t('dashboard.registeredAt'),
                    dataIndex: 'createdAt',
                    render: (date: string) => formatDate(date),
                  },
                ]}
              />
            </Card>
          </Col>

          <Col xs={24} xl={8}>
            <Card title={t('dashboard.latestSales')} className="dashboard-card">
              <Table
                rowKey="id"
                size="small"
                pagination={false}
                dataSource={latestSales}
                columns={[
                  { title: t('common.order'), dataIndex: 'id' },
                  {
                    title: t('common.total'),
                    dataIndex: 'total',
                    render: (value: number) => formatCurrency(value),
                  },
                  {
                    title: t('common.status'),
                    dataIndex: 'status',
                    render: (status: string, record: { statusType?: string }) => {
                      const color = record.statusType === 'PAID' ? 'green' : record.statusType === 'SHIPPED' ? 'blue' : 'gold';
                      return <Tag color={color}>{status}</Tag>;
                    },
                  },
                ]}
              />
            </Card>
          </Col>

          <Col xs={24} xl={8}>
            <Card title={t('dashboard.topProducts')} className="dashboard-card">
              <Table
                rowKey="id"
                size="small"
                pagination={false}
                dataSource={topProducts.slice(0, 6)}
                columns={[
                  {
                    title: t('dashboard.product'),
                    dataIndex: 'name',
                    ellipsis: true,
                  },
                  {
                    title: t('dashboard.sold'),
                    dataIndex: 'sold',
                    render: (value: number) => <Tag icon={<LineChartOutlined />} color="cyan">{value}</Tag>,
                  },
                  {
                    title: t('dashboard.revenue'),
                    dataIndex: 'revenue',
                    render: (value: number) => formatCurrency(value),
                  },
                ]}
              />
            </Card>
          </Col>
        </Row>
      </Spin>
    </div>
  );
};

export default AdminDashboardPage;
