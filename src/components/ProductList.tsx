import React, { useState, useEffect } from 'react';
import { Typography, Spin, notification, List, Image, Rate, Button, Flex, Tag, Space, theme } from 'antd';
import { ShoppingCartOutlined, EyeFilled } from '@ant-design/icons';
import { Product } from '../types/Product';
import { useI18n } from '../i18n/I18nContext';
import ProductQuickViewModal from './ProductQuickViewModal';
import { backendProducts, isBackendUnavailable } from '../services/backendApi';
import { demoProducts } from '../data/demoProducts';

const { Title, Text, Paragraph } = Typography;

interface ProductListProps {
  compact?: boolean;
}

const ProductList: React.FC<ProductListProps> = ({ compact = false }) => {
  const { t } = useI18n();
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const { token } = theme.useToken();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const loadedProducts = await backendProducts.list();
        setProducts(compact ? loadedProducts.slice(0, 5) : loadedProducts);
      } catch (error) {
        if (!isBackendUnavailable(error)) {
          notification.open({
            message: t('product.loadError'),
            description: t('product.loadFailure'),
            icon: <EyeFilled style={{ color: token.colorError }} />,
          });
        }

        setProducts(compact ? demoProducts.slice(0, 5) : demoProducts);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [compact, t, token.colorError]);

  return (
    <div style={{ padding: compact ? '0' : '20px', maxWidth: '1200px', margin: '0 auto' }}>
      {!compact && (
        <>
          <Title level={2} style={{ textAlign: 'center', marginBottom: '40px', marginTop: '30px', fontWeight: 'normal' }}>
            {t('product.welcome')}
          </Title>

          <Title level={3} style={{ textAlign: 'center', marginBottom: '30px', fontWeight: 'normal' }}>
            {t('product.topFive')}
          </Title>
        </>
      )}
      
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
                role="button"
                tabIndex={0}
                title={t('product.openDetails')}
                onClick={() => setSelectedProduct(product)}
                onKeyDown={event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    setSelectedProduct(product);
                  }
                }}
                style={{ 
                  background: token.colorBgContainer,
                  border: `1px solid ${token.colorBorderSecondary}`,
                  borderRadius: token.borderRadiusLG,
                  padding: token.paddingLG,
                  boxShadow: token.boxShadowSecondary,
                  height: '100%',
                  cursor: 'pointer',
                }}
              >
                <Flex justify="center" align="center" style={{ height: 200, marginBottom: token.marginLG }}>
                  <Image 
                    alt={product.title}
                    src={product.image}
                    style={{ maxHeight: 180, maxWidth: '100%', objectFit: 'contain' }}
                    fallback={`https://via.placeholder.com/150?text=${t('product.imageUnavailable')}`}
                    preview
                  />
                </Flex>

                <Flex vertical flex={1}>
                  <Flex align="center" justify="space-between" gap="small" wrap="wrap">
                    <Tag color="blue">{product.category}</Tag>
                    <Space size="small">
                      <Rate disabled defaultValue={product.rating.rate} style={{ fontSize: 12 }} />
                      <Text type="secondary">({product.rating.count})</Text>
                    </Space>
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
                      onClick={event => {
                        event.stopPropagation();
                        setSelectedProduct(product);
                      }}
                    >
                      {t('product.buy')}
                    </Button>
                  </Flex>
                </Flex>
              </Flex>
            </List.Item>
          )}
        />
      )}

      <ProductQuickViewModal
        open={!!selectedProduct}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
};

export default ProductList;
