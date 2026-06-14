import React from 'react';
import { Button, Space, Typography } from 'antd';
import { ArrowRightOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import ProductList from '../components/ProductList';
import { useAppSelector } from '../store/hooks';
import { useI18n } from '../i18n/I18nContext';

const { Paragraph, Title } = Typography;

const HomePage: React.FC = () => {
  const { t } = useI18n();
  const { isAuthenticated, user } = useAppSelector(state => state.auth);

  return (
    <div className="home-page">
      <section className="home-intro">
        <div>
          <Title level={1}>{t('home.title')}</Title>
          <Paragraph>
            {t('home.subtitle')}
          </Paragraph>
        </div>

        <Space wrap>
          <Link to="/products">
            <Button type="primary" size="large" icon={<ShoppingCartOutlined />}>
              {t('home.viewProducts')}
            </Button>
          </Link>
          {isAuthenticated && user?.role === 'ADMIN' && (
            <Link to="/admin/dashboard">
              <Button size="large" icon={<ArrowRightOutlined />}>
                {t('home.dashboard')}
              </Button>
            </Link>
          )}
        </Space>
      </section>

      <ProductList compact />
    </div>
  );
};

export default HomePage;
