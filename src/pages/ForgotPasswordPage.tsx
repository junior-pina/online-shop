import React, { useState } from 'react';
import { Button, Card, Form, Input, Space, Typography, notification } from 'antd';
import { MailOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { requestPasswordReset } from '../services/authService';
import { useI18n } from '../i18n/I18nContext';

const { Text, Title } = Typography;

interface ForgotPasswordFormValues {
  email: string;
}

const ForgotPasswordPage: React.FC = () => {
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: ForgotPasswordFormValues) => {
    try {
      setLoading(true);
      await requestPasswordReset(values.email);

      notification.success({
        message: t('auth.resetSuccess'),
        description: t('auth.resetSuccessDescription'),
      });
    } catch (err: any) {
      notification.error({
        message: t('auth.resetError'),
        description: err?.message || t('auth.resetErrorDescription'),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Card className="auth-card">
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={2} className="auth-title">{t('auth.forgotTitle')}</Title>
            <Text type="secondary">{t('auth.forgotSubtitle')}</Text>
          </div>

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

            <Button type="primary" htmlType="submit" block size="large" loading={loading}>
              {t('auth.send')}
            </Button>
          </Form>

          <Text>
            {t('auth.hasAccount')} <Link to="/login">{t('auth.backToLogin')}</Link>
          </Text>
        </Space>
      </Card>
    </div>
  );
};

export default ForgotPasswordPage;
