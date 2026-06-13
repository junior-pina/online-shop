import React, { useState, useEffect } from 'react';
import { Typography, Spin, notification, List, Image, Rate, Button, Flex, message, theme } from 'antd';
import { ShoppingCartOutlined, EyeFilled } from '@ant-design/icons';
import axios from 'axios';
import { Product } from '../types/Product';
import { addToCart } from '../store/cartSlice';
import { useAppDispatch } from '../store/hooks';

const { Title, Text, Paragraph } = Typography;

const ProductList: React.FC = () => {
  const dispatch = useAppDispatch();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const { token } = theme.useToken();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await axios.get('https://fakestoreapi.com/products?limit=5');
        setProducts(response.data);
      } catch (error) {
        notification.open({
          message: 'Error',
          description: 'Failed to load products',
          icon: <EyeFilled style={{ color: token.colorError }} />,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [token.colorError]);

  const handleBuyClick = (product: Product) => {
    dispatch(addToCart(product));
    message.success(`Produto "${product.title}" adicionado ao carrinho!`);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <Title level={2} style={{ textAlign: 'center', marginBottom: '40px', marginTop: '30px', fontWeight: 'normal' }}>
        Welcome to the Shop
      </Title>
      
      <Title level={3} style={{ textAlign: 'center', marginBottom: '30px', fontWeight: 'normal' }}>
        Top 5 Products
      </Title>
      
      {loading ? (
        <div style={{ textAlign: 'center', padding: '50px' }}>
          <Spin size="large" />
        </div>
      ) : (
        <List
          grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4, xl: 4, xxl: 5 }}
          dataSource={products}
          renderItem={(product) => (
            <List.Item>
              <Flex 
                vertical 
                style={{ 
                  background: token.colorBgContainer,
                  border: `1px solid ${token.colorBorderSecondary}`,
                  borderRadius: token.borderRadiusLG,
                  padding: token.paddingLG,
                  boxShadow: token.boxShadowSecondary,
                  height: '100%'
                }}
              >
                <Flex justify="center" align="center" style={{ height: 200, marginBottom: token.marginLG }}>
                  <Image 
                    alt={product.title}
                    src={product.image}
                    style={{ maxHeight: 180, maxWidth: '100%', objectFit: 'contain' }}
                    fallback="https://via.placeholder.com/150?text=Imagem+não+disponível"
                    preview
                  />
                </Flex>

                <Flex vertical flex={1}>
                  <Flex align="center" gap="small">
                    <Rate disabled defaultValue={product.rating.rate} style={{ fontSize: 12 }} />
                    <Text type="secondary">({product.rating.count})</Text>
                  </Flex>

                  <Title level={5} ellipsis={{ rows: 2 }} style={{ marginTop: token.marginSM, marginBottom: token.marginSM, height: 44 }}>
                    {product.title}
                  </Title>

                  <Paragraph ellipsis={{ rows: 2 }} style={{ marginBottom: token.marginLG, flex: 1 }}>
                    {product.description}
                  </Paragraph>

                  <Flex justify="space-between" align="center">
                    <Title level={5} style={{ margin: 0 }}>R$ {product.price.toFixed(2)}</Title>
                    <Button 
                      type="primary" 
                      icon={<ShoppingCartOutlined />} 
                      onClick={() => handleBuyClick(product)}
                    >
                      Buy
                    </Button>
                  </Flex>
                </Flex>
              </Flex>
            </List.Item>
          )}
        />
      )}
    </div>
  );
};

export default ProductList;
