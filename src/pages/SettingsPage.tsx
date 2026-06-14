import React, { useEffect, useState } from 'react';
import { Button, Card, Form, Input, InputNumber, Select, Switch, Typography, notification } from 'antd';
import { SaveOutlined } from '@ant-design/icons';
import { useI18n } from '../i18n/I18nContext';

const { Text, Title } = Typography;

interface SettingsFormValues {
  storeName: string;
  currency: string;
  sessionHours: number;
  allowPublicCatalog: boolean;
}

const SETTINGS_KEY = 'online_shop_settings';

const defaultSettings: SettingsFormValues = {
  storeName: 'Online Shop',
  currency: 'BRL',
  sessionHours: 8,
  allowPublicCatalog: true,
};

const SettingsPage: React.FC = () => {
  const { t } = useI18n();
  const [form] = Form.useForm<SettingsFormValues>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      form.setFieldsValue(stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings);
    } catch {
      form.setFieldsValue(defaultSettings);
    }
  }, [form]);

  const handleSubmit = async (values: SettingsFormValues) => {
    setSaving(true);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(values));

    setTimeout(() => {
      setSaving(false);
      notification.success({ message: t('settings.saved') });
    }, 350);
  };

  return (
    <div className="admin-page">
      <div className="page-heading">
        <div>
          <Title level={2}>{t('settings.title')}</Title>
          <Text type="secondary">{t('settings.subtitle')}</Text>
        </div>
      </div>

      <Card className="settings-card">
        <Form form={form} layout="vertical" onFinish={handleSubmit} requiredMark={false}>
          <Form.Item
            name="storeName"
            label={t('settings.storeName')}
            rules={[{ required: true, message: t('validation.requiredStoreName') }]}
          >
            <Input placeholder="Online Shop" />
          </Form.Item>

          <Form.Item name="currency" label={t('settings.currency')} rules={[{ required: true, message: t('validation.requiredCurrency') }]}>
            <Select
              options={[
                { label: t('settings.currencyBrl'), value: 'BRL' },
                { label: t('settings.currencyUsd'), value: 'USD' },
                { label: t('settings.currencyEur'), value: 'EUR' },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="sessionHours"
            label={t('settings.sessionDuration')}
            rules={[{ required: true, message: t('validation.requiredDuration') }]}
          >
            <InputNumber min={1} max={24} style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item name="allowPublicCatalog" label={t('settings.publicCatalog')} valuePropName="checked">
            <Switch />
          </Form.Item>

          <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={saving}>
            {t('settings.save')}
          </Button>
        </Form>
      </Card>
    </div>
  );
};

export default SettingsPage;
