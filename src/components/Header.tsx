import React, { useState } from 'react';
import { Badge, Button, Input, Layout, Space, Typography, notification } from 'antd';
import {
  BarChartOutlined,
  DashboardOutlined,
  HomeOutlined,
  LoginOutlined,
  LogoutOutlined,
  ProductOutlined,
  SearchOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
  UserAddOutlined,
  UserSwitchOutlined,
} from '@ant-design/icons';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logo from '../assets/logo.svg';
import CartDrawer from './CartDrawer';
import { logout } from '../store/authSlice';
import { setProductSearchText } from '../store/productSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { useI18n } from '../i18n/I18nContext';

const { Header: AntHeader } = Layout;
const { Search } = Input;
const { Text } = Typography;

const Header: React.FC = () => {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const cartItemCount = useAppSelector(state => state.cart.items.reduce((total, item) => total + item.quantity, 0));
  const { isAuthenticated, user } = useAppSelector(state => state.auth);
  const [searchText, setSearchText] = useState<string>(() => localStorage.getItem('searchText') || '');
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  const isAdmin = user?.role === 'ADMIN';
  const showSearch = !['/login', '/registrar', '/esqueci-minha-senha'].includes(location.pathname);

  const handleSearch = (value: string) => {
    setSearchText(value);
    localStorage.setItem('searchText', value);
    dispatch(setProductSearchText(value));
    navigate('/products');
  };

  const handleLogout = () => {
    dispatch(logout());
    notification.info({
      message: 'Logout realizado',
      description: 'Voce saiu da sua conta com seguranca.',
    });
    navigate('/login', { replace: true });
  };

  return (
    <>
      <AntHeader className="app-header">
        <div className="header-left">
          <Link to="/" className="logo" aria-label="Online Shop">
            <img src={logo} alt="Online Shop" />
          </Link>

          <nav className="header-nav">
            <Link to="/">
              <Button type="text" icon={<HomeOutlined />} accessKey="h" title="Alt+H">
                {t('nav.home')}
              </Button>
            </Link>
            <Link to="/products">
              <Button type="text" icon={<ProductOutlined />} accessKey="p" title="Alt+P">
                {t('nav.products')}
              </Button>
            </Link>

            {isAdmin && (
              <>
                <Link to="/admin/dashboard">
                  <Button type="text" icon={<DashboardOutlined />} accessKey="d" title="Alt+D">
                    {t('nav.dashboard')}
                  </Button>
                </Link>
                <Link to="/clients">
                  <Button type="text" icon={<TeamOutlined />} accessKey="c" title="Alt+C">
                    {t('nav.clients')}
                  </Button>
                </Link>
                <Link to="/users">
                  <Button type="text" icon={<UserSwitchOutlined />} accessKey="u" title="Alt+U">
                    {t('nav.users')}
                  </Button>
                </Link>
                <Link to="/reports">
                  <Button type="text" icon={<BarChartOutlined />} accessKey="r" title="Alt+R">
                    {t('nav.reports')}
                  </Button>
                </Link>
                <Link to="/settings">
                  <Button type="text" icon={<SettingOutlined />} accessKey="s" title="Alt+S">
                    {t('nav.settings')}
                  </Button>
                </Link>
              </>
            )}
          </nav>
        </div>

        {showSearch && (
          <Search
            className="header-search"
            placeholder={t('nav.search')}
            enterButton={<SearchOutlined />}
            onSearch={handleSearch}
            onChange={(event) => setSearchText(event.target.value)}
            value={searchText}
            allowClear
          />
        )}

        <Space className="header-actions" size="small">
          {isAuthenticated && user ? (
            <>
              <div className="user-chip">
                <Text strong>{user.name}</Text>
                <Text type="secondary">{user.role === 'ADMIN' ? t('role.admin') : t('role.client')}</Text>
              </div>
              <Button type="text" icon={<LogoutOutlined />} onClick={handleLogout} accessKey="q" title="Alt+Q">
                {t('nav.logout')}
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button type="primary" icon={<LoginOutlined />}>{t('nav.login')}</Button>
              </Link>
              <Link to="/registrar">
                <Button icon={<UserAddOutlined />}>{t('nav.register')}</Button>
              </Link>
            </>
          )}

          <Badge count={cartItemCount} size="small">
            <Button type="text" icon={<ShoppingCartOutlined />} onClick={() => setIsCartOpen(true)} accessKey="k" title="Alt+K">
              {t('nav.cart')}
            </Button>
          </Badge>
        </Space>
      </AntHeader>

      <CartDrawer open={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
};

export default Header;
