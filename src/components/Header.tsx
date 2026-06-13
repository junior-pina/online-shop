import React, { useState, useEffect } from 'react';
import { Layout, Button, Input, notification, Badge } from 'antd';
import { SearchOutlined, UserOutlined, ShoppingCartOutlined, LogoutOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.svg';
import { login, fetchUserByUsername } from '../services/api';
import CartDrawer from './CartDrawer';
import { setProductSearchText } from '../store/productSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';

const { Header: AntHeader } = Layout;
const { Search } = Input;

const Header: React.FC = () => {
  const dispatch = useAppDispatch();
  const cartItemCount = useAppSelector(state => state.cart.items.reduce((total, item) => total + item.quantity, 0));
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [user, setUser] = useState<{name: string, surname: string, email: string} | null>(null);
  const [loginLoading, setLoginLoading] = useState<boolean>(false);
  const [searchText, setSearchText] = useState<string>(() => localStorage.getItem('searchText') || '');
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // Verificar se o usuário está logado
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      setIsLoggedIn(true);
    }
  }, []);

  // Login automático sem modal
  const handleQuickLogin = async () => {
    try {
      setLoginLoading(true);
      const username = 'mor_2314';
      const password = '83r5^_';
      const { token } = await login(username, password);
      localStorage.setItem('authToken', token);

      const apiUser = await fetchUserByUsername(username);
      const resolvedUser = apiUser ? {
        name: apiUser.name,
        surname: apiUser.surname,
        email: apiUser.email
      } : {
        name: username,
        surname: '',
        email: `${username}@example.com`
      };

      localStorage.setItem('user', JSON.stringify(resolvedUser));
      setUser(resolvedUser);
      setIsLoggedIn(true);
      notification.success({
        message: 'Login realizado com sucesso',
        description: `Bem-vindo, ${resolvedUser.name}!`,
      });
    } catch (error: any) {
      notification.error({
        message: 'Falha no login',
        description: error?.message || 'Não foi possível autenticar automaticamente.',
      });
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('authToken');
    setUser(null);
    setIsLoggedIn(false);
    notification.info({
      message: 'Logout realizado',
      description: 'Você saiu da sua conta.',
    });
  };

  // Função para buscar produtos
  const handleSearch = (value: string) => {
    setSearchText(value);
    localStorage.setItem('searchText', value);
    dispatch(setProductSearchText(value));
  };

  return (
    <>
      <AntHeader style={{ background: '#e6f7ff', padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '60px', position: 'sticky', top: 0, zIndex: 1000 }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Link to="/" className="logo" style={{ display: 'flex', alignItems: 'center' }}>
            <img src={logo} alt="Online Shop" style={{ height: '40px' }} />
          </Link>
          
          <Link to="/">
            <Button type="link" style={{ marginLeft: '10px', fontSize: '16px' }}>Home</Button>
          </Link>
          
          <Link to="/products">
            <Button type="link" style={{ fontSize: '16px' }}>Products</Button>
          </Link>
          
          <Link to="/clients">
            <Button type="link" style={{ fontSize: '16px' }}>Clients</Button>
          </Link>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Search 
            placeholder="Buscar produtos pelo nome" 
            style={{ width: 300, borderRadius: '4px' }}
            enterButton={<SearchOutlined />}
            onSearch={handleSearch}
            onChange={(e) => setSearchText(e.target.value)}
            value={searchText}
          />
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {isLoggedIn ? (
            <> 
              <div style={{ marginRight: '10px', display: 'flex', flexDirection: 'column' }}>
                <span>{user?.name} {user?.surname}</span>
                <span style={{ fontSize: '12px', color: '#666' }}>{user?.email}</span>
              </div>
              <Button type="link" icon={<LogoutOutlined />} onClick={handleLogout}>Logout</Button>
            </>
          ) : (
            <Button type="link" icon={<UserOutlined />} onClick={handleQuickLogin} loading={loginLoading}>Login</Button>
          )}
          <Badge count={cartItemCount} size="small">
            <Button type="link" icon={<ShoppingCartOutlined />} onClick={() => setIsCartOpen(true)}>Cart</Button>
          </Badge>
        </div>
      </AntHeader>

      <CartDrawer open={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
};

export default Header;
