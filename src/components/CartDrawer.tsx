import React from 'react';
import { Button, Divider, Drawer, Empty, Image, List, Popconfirm, Space, Typography, message } from 'antd';
import { DeleteOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { clearCart, removeFromCart } from '../store/cartSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';

const { Text, Title } = Typography;

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

const CartDrawer: React.FC<CartDrawerProps> = ({ open, onClose }) => {
  const dispatch = useAppDispatch();
  const items = useAppSelector(state => state.cart.items);

  const totalItems = items.reduce((total, item) => total + item.quantity, 0);
  const totalValue = items.reduce((total, item) => total + item.product.price * item.quantity, 0);

  const handleCheckout = () => {
    if (!items.length) {
      message.warning('O carrinho está vazio.');
      return;
    }

    dispatch(clearCart());
    message.success('Compra finalizada com sucesso!');
    onClose();
  };

  return (
    <Drawer
      title="Carrinho de Compras"
      open={open}
      onClose={onClose}
      width={460}
    >
      {items.length === 0 ? (
        <Empty description="Carrinho vazio" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      ) : (
        <>
          <List
            dataSource={items}
            itemLayout="horizontal"
            renderItem={(item) => (
              <List.Item
                actions={[
                  <Button
                    key="remove"
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => dispatch(removeFromCart(item.product.id))}
                  />,
                ]}
              >
                <List.Item.Meta
                  avatar={
                    <Image
                      src={item.product.image}
                      alt={item.product.title}
                      width={54}
                      height={54}
                      style={{ objectFit: 'contain' }}
                      preview={false}
                    />
                  }
                  title={<Text ellipsis>{item.product.title}</Text>}
                  description={
                    <Space direction="vertical" size={0}>
                      <Text type="secondary">Quantidade: {item.quantity}</Text>
                      <Text>R$ {(item.product.price * item.quantity).toFixed(2)}</Text>
                    </Space>
                  }
                />
              </List.Item>
            )}
          />

          <Divider />

          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text>{totalItems} item(ns)</Text>
              <Title level={4} style={{ margin: 0 }}>R$ {totalValue.toFixed(2)}</Title>
            </div>

            <Space style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Popconfirm
                title="Limpar carrinho?"
                description="Todos os produtos serão removidos."
                okText="Limpar"
                cancelText="Cancelar"
                onConfirm={() => dispatch(clearCart())}
              >
                <Button>Limpar carrinho</Button>
              </Popconfirm>

              <Button type="primary" icon={<ShoppingCartOutlined />} onClick={handleCheckout}>
                Finalizar compra
              </Button>
            </Space>
          </Space>
        </>
      )}
    </Drawer>
  );
};

export default CartDrawer;
