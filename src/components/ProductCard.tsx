import React from 'react';
import { Card, Typography, Rate, Button } from 'antd';
import { Product } from '../types/Product';
import { useI18n } from '../i18n/I18nContext';

const { Text, Title } = Typography;

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { t } = useI18n();

  return (
    <Card
      hoverable
      style={{ width: '100%', marginBottom: 16 }}
      cover={
        <div style={{ height: 200, display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', padding: 10 }}>
          <img 
            alt={product.title} 
            src={product.image} 
            style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} 
          />
        </div>
      }
    >
      <div style={{ minHeight: 120 }}>
        <Rate disabled defaultValue={product.rating.rate} style={{ fontSize: 12, marginBottom: 8 }} />
        <Text type="secondary" style={{ display: 'inline-block', marginLeft: 8 }}>({product.rating.count})</Text>
        <Title level={5} style={{ marginTop: 0, marginBottom: 8, height: 44, overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {product.title}
        </Title>
        <div
          style={{ 
            marginBottom: 8, 
            height: 40, 
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical'
          }}
        >
          {product.description}
        </div>
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
        <Title level={5} style={{ margin: 0 }}>{t('common.price')}: R$ {product.price.toFixed(2)}</Title>
        <Button type="primary">{t('product.buy')}</Button>
      </div>
    </Card>
  );
};

export default ProductCard;
