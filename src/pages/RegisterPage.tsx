import React, { useState } from 'react';
import { Button, Card, Form, Input, Space, Typography, notification } from 'antd';
import { LockOutlined, MailOutlined, PhoneOutlined, UserOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../services/authService';
import { useI18n } from '../i18n/I18nContext';

const { Text, Title } = Typography;

interface RegisterFormValues {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

const RegisterPage: React.FC = () => {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm<RegisterFormValues>();

  const handleSubmit = async (values: RegisterFormValues) => {
    try {
      setLoading(true);
      await registerUser({
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
      });

      notification.success({
        message: t('auth.registerSuccess'),
        description: t('auth.registerSuccessDescription'),
      });

      navigate('/login', { replace: true });
    } catch (err: any) {
      notification.error({
        message: t('auth.registerError'),
        description: err?.message || t('auth.registerErrorDescription'),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <Card className="auth-card auth-card-wide">
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div>
            <Title level={2} className="auth-title">{t('auth.registerTitle')}</Title>
            <Text type="secondary">{t('auth.registerSubtitle')}</Text>
          </div>

          <Form form={form} layout="vertical" onFinish={handleSubmit} requiredMark={false}>
            <Form.Item
              label={t('auth.fullName')}
              name="name"
              rules={[
                { required: true, message: t('validation.requiredFullName') },
                { min: 3, message: t('validation.minName') },
                {
                  validator: (_, value) => {
                    if (!value || value.trim().split(/\s+/).length >= 2) {
                      return Promise.resolve();
                    }

                    return Promise.reject(new Error(t('validation.firstLastName')));
                  },
                },
              ]}
            >
              <Input prefix={<UserOutlined />} placeholder="Seu nome completo" autoComplete="name" />
            </Form.Item>

            <Form.Item
              label={t('auth.email')}
              name="email"
              normalize={(value: string) => value?.trim().toLowerCase()}
              rules={[
                { required: true, message: t('validation.requiredEmail') },
                { type: 'email', message: t('validation.validEmail') },
              ]}
            >
              <Input prefix={<MailOutlined />} placeholder="voce@email.com" autoComplete="email" />
            </Form.Item>

            <Form.Item
              label={t('auth.phone')}
              name="phone"
              rules={[
                { required: true, message: t('validation.requiredPhone') },
                {
                  pattern: /^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/,
                  message: t('validation.validPhone'),
                },
              ]}
            >
              <Input prefix={<PhoneOutlined />} placeholder="(11) 99999-9999" autoComplete="tel" />
            </Form.Item>

            <Form.Item
              label={t('auth.password')}
              name="password"
              hasFeedback
              rules={[
                { required: true, message: t('validation.requiredNewPassword') },
                { min: 8, message: t('validation.minPassword') },
                {
                  pattern: /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).+$/,
                  message: t('validation.strongPassword'),
                },
              ]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="Crie uma senha" autoComplete="new-password" />
            </Form.Item>

            <Form.Item
              label={t('auth.confirmPassword')}
              name="confirmPassword"
              dependencies={['password']}
              hasFeedback
              rules={[
                { required: true, message: t('validation.confirmPassword') },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }

                    return Promise.reject(new Error(t('validation.passwordMismatch')));
                  },
                }),
              ]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="Repita a senha" autoComplete="new-password" />
            </Form.Item>

            <Button type="primary" htmlType="submit" block size="large" loading={loading}>
              {t('auth.createAccount')}
            </Button>
          </Form>

          <Text>
            {t('auth.hasAccount')} <Link to="/login">{t('auth.enter')}</Link>
          </Text>
        </Space>
      </Card>
    </div>
  );
};

export default RegisterPage;
