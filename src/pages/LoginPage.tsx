import React from 'react';
import { Alert, Button, Card, Form, Input, Space, Typography, notification } from 'antd';
import { LockOutlined, MailOutlined } from '@ant-design/icons';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { loginFailure, loginStart, loginSuccess } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loginWithCredentials } from '../services/authService';
import { useI18n } from '../i18n/I18nContext';

const { Text, Title } = Typography;

interface LoginFormValues {
  email: string;
  password: string;
}

const adminOnlyPaths = ['/admin', '/clients', '/users', '/reports', '/settings'];

const LoginPage: React.FC = () => {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error } = useAppSelector(state => state.auth);
  const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;

  const handleSubmit = async (values: LoginFormValues) => {
    dispatch(loginStart());

    try {
      const session = await loginWithCredentials(values);
      dispatch(loginSuccess(session));

      notification.success({
        message: t('auth.loginSuccess'),
        description: `${t('auth.welcome')}, ${session.user.name}.`,
      });

      const blockedForClient = session.user.role !== 'ADMIN'
        && !!fromPath
        && adminOnlyPaths.some(path => fromPath.startsWith(path));

      const destination = session.user.role === 'ADMIN'
        ? fromPath || '/admin/dashboard'
        : blockedForClient
          ? '/products'
          : fromPath || '/products';

      navigate(destination, { replace: true });
    } catch (err: any) {
      const message = err?.message || t('auth.loginFailureDescription');
      dispatch(loginFailure(message));
      notification.error({
        message: t('auth.loginFailure'),
        description: message,
      });
    }
  };

  return (
    <div className="auth-page">
      <Card className="auth-card">
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={2} className="auth-title">{t('auth.loginTitle')}</Title>
            <Text type="secondary">{t('auth.loginSubtitle')}</Text>
          </div>

          {error && <Alert type="error" showIcon message={error} />}

          <Form layout="vertical" onFinish={handleSubmit} requiredMark={false}>
            <Form.Item
              label={t('auth.email')}
              name="email"
              rules={[
                { required: true, message: t('validation.requiredEmail') },
                { type: 'email', message: t('validation.validEmail') },
              ]}
            >
              <Input prefix={<MailOutlined />} placeholder="voce@email.com" autoComplete="email" />
            </Form.Item>

            <Form.Item
              label={t('auth.password')}
              name="password"
              rules={[{ required: true, message: t('validation.requiredPassword') }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="Sua senha" autoComplete="current-password" />
            </Form.Item>

            <div className="auth-row">
              <Link to="/esqueci-minha-senha">{t('auth.forgot')}</Link>
            </div>

            <Button type="primary" htmlType="submit" block size="large" loading={loading}>
              {t('auth.enter')}
            </Button>
          </Form>

          <Text>
            {t('auth.noAccount')} <Link to="/registrar">{t('nav.register')}</Link>
          </Text>
        </Space>
      </Card>
    </div>
  );
};

export default LoginPage;
