import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from 'antd';
import Header from './components/Header';
import ProductList from './components/ProductList';
import ProductsPage from './components/ProductsPage';
import ClientsPage from './components/ClientsPage';
import './App.css';

const { Content, Footer } = Layout;

const App: React.FC = () => {
  return (
    <Router>
      <Layout className="layout" style={{ minHeight: '100vh' }}>
        <Header />
        <Content style={{ padding: '0 50px', marginTop: 20 }}>
          <Routes>
            <Route path="/" element={
              <div style={{ maxWidth: 1200, margin: '0 auto' }}>
                <div style={{ textAlign: 'center', marginBottom: 40 }}>
                  <h1>Bem-vindo à Loja Online</h1>
                  <p>Encontre os melhores produtos com os melhores preços!</p>
                </div>
                <h2 style={{ marginBottom: 20 }}>Top 5 Produtos</h2>
                <ProductList />
              </div>
            } />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/clients" element={<ClientsPage />} />
          </Routes>
        </Content>
        <Footer style={{ textAlign: 'center', borderTop: '1px solid #e8e8e8', padding: '12px 50px' }}>
          Online Shop ©{new Date().getFullYear()} Criado por Estudante
        </Footer>
      </Layout>
    </Router>
  );
};

export default App;
