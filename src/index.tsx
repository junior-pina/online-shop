import '@ant-design/v5-patch-for-react-19';
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { Provider } from 'react-redux';
import { store } from './store';
import { I18nProvider } from './i18n/I18nContext';
import { LocalizedConfigProvider } from './i18n/LocalizedConfigProvider';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <I18nProvider>
        <LocalizedConfigProvider>
          <App />
        </LocalizedConfigProvider>
      </I18nProvider>
    </Provider>
  </React.StrictMode>
);

reportWebVitals();
