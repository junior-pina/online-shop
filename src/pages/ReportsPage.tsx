import React from 'react';
import { Card, Col, Row, Table, Typography } from 'antd';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { latestSales, monthlyDashboardData } from '../data/dashboardData';
import { useI18n } from '../i18n/I18nContext';

const { Text, Title } = Typography;

const formatCurrency = (value: number) => new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
}).format(value);

const ReportsPage: React.FC = () => {
  const { t } = useI18n();
  const localizedSales = latestSales.map(sale => {
    const status = sale.status === 'Pago'
      ? t('dashboard.statusPaid')
      : sale.status === 'Enviado'
        ? t('dashboard.statusShipped')
        : t('dashboard.statusProcessing');

    return { ...sale, status };
  });

  return (
    <div className="admin-page">
      <div className="page-heading">
        <div>
          <Title level={2}>{t('reports.title')}</Title>
          <Text type="secondary">{t('reports.subtitle')}</Text>
        </div>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card title={t('reports.salesRevenueByMonth')} className="dashboard-card">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={monthlyDashboardData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" tickFormatter={value => `R$ ${Number(value) / 1000}k`} />
                <Tooltip formatter={(value, name) => (
                  name === t('dashboard.revenue') ? formatCurrency(Number(value)) : value
                )} />
                <Legend />
                <Bar yAxisId="left" dataKey="sales" name={t('dashboard.sales')} fill="#2563eb" radius={[6, 6, 0, 0]} />
                <Bar yAxisId="right" dataKey="revenue" name={t('dashboard.revenue')} fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        <Col xs={24}>
          <Card title={t('reports.latestSales')} className="dashboard-card">
            <Table
              rowKey="id"
              dataSource={localizedSales}
              pagination={false}
              columns={[
                { title: t('common.order'), dataIndex: 'id' },
                { title: t('common.customer'), dataIndex: 'customer' },
                {
                  title: t('common.date'),
                  dataIndex: 'date',
                  render: (date: string) => new Intl.DateTimeFormat('pt-BR').format(new Date(date)),
                },
                { title: t('common.items'), dataIndex: 'items' },
                {
                  title: t('common.total'),
                  dataIndex: 'total',
                  render: (value: number) => formatCurrency(value),
                },
                { title: t('common.status'), dataIndex: 'status' },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default ReportsPage;
