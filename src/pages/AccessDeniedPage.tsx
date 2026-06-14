import React from 'react';
import { Button, Result, Space } from 'antd';
import { Link } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';
import { useI18n } from '../i18n/I18nContext';

const AccessDeniedPage: React.FC = () => {
  const { t } = useI18n();
  const user = useAppSelector(state => state.auth.user);

  return (
    <Result
      status="403"
      title={t('access.title')}
      subTitle={t('access.subtitle')}
      extra={
        <Space>
          <Link to={user?.role === 'ADMIN' ? '/admin/dashboard' : '/products'}>
            <Button type="primary">{t('access.back')}</Button>
          </Link>
          <Link to="/">
            <Button>{t('access.store')}</Button>
          </Link>
        </Space>
      }
    />
  );
};

export default AccessDeniedPage;
