import React from 'react';
import { ConfigProvider } from 'antd';
import enUS from 'antd/lib/locale/en_US';
import esES from 'antd/lib/locale/es_ES';
import ptBR from 'antd/lib/locale/pt_BR';
import { useI18n } from './I18nContext';

const locales = {
  pt: ptBR,
  en: enUS,
  es: esES,
};

export const LocalizedConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { locale } = useI18n();

  return (
    <ConfigProvider locale={locales[locale]}>
      {children}
    </ConfigProvider>
  );
};
