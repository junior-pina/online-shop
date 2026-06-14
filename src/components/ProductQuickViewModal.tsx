import React, { useEffect, useState } from 'react';
import { Button, Flex, Image, InputNumber, Modal, Rate, Space, Tag, Typography, message } from 'antd';
import { ShoppingCartOutlined } from '@ant-design/icons';
import { addQuantityToCart } from '../store/cartSlice';
import { useAppDispatch } from '../store/hooks';
import { Product } from '../types/Product';
import { useI18n } from '../i18n/I18nContext';

const { Paragraph, Text, Title } = Typography;

interface ProductQuickViewModalProps {
  open: boolean;
  product: Product | null;
  onClose: () => void;
}

const ProductQuickViewModal: React.FC<ProductQuickViewModalProps> = ({ open, product, onClose }) => {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (open) {
      setQuantity(1);
    }
  }, [open, product?.id]);

  if (!product) {
    return null;
  }

  const handleAddToCart = () => {
    dispatch(addQuantityToCart({ product, quantity }));
    message.success(`${quantity} x ${product.title} ${t('product.addedToCart')}`);
    onClose();
  };

  return (
    <Modal
      title={t('product.details')}
      open={open}
      onCancel={onClose}
      footer={null}
      width={760}
      centered
      destroyOnClose
    >
      <Flex gap="large" wrap="wrap" align="stretch">
        <Flex
          justify="center"
          align="center"
          style={{
            flex: '1 1 240px',
            minHeight: 280,
            border: '1px solid #eef1f5',
            borderRadius: 8,
            padding: 16,
            background: '#fff',
          }}
        >
          <Image
            src={product.image}
            alt={product.title}
            preview={false}
            style={{ maxHeight: 250, maxWidth: '100%', objectFit: 'contain' }}
            fallback={`https://via.placeholder.com/220?text=${t('product.imageUnavailable')}`}
          />
        </Flex>

        <Flex vertical gap="middle" style={{ flex: '1 1 300px', minWidth: 0 }}>
          <Space wrap>
            <Tag color="blue">{product.category}</Tag>
            <Space size="small">
              <Rate disabled defaultValue={product.rating.rate} style={{ fontSize: 14 }} />
              <Text type="secondary">({product.rating.count})</Text>
            </Space>
          </Space>

          <div>
            <Title level={3} style={{ marginTop: 0, marginBottom: 8 }}>
              {product.title}
            </Title>
            <Title level={4} style={{ marginTop: 0 }}>
              R$ {product.price.toFixed(2)}
            </Title>
          </div>

          <Paragraph style={{ marginBottom: 0 }}>
            {product.description}
          </Paragraph>

          <Flex align="center" gap="middle" wrap="wrap">
            <Text strong>{t('product.quantity')}</Text>
            <InputNumber
              min={1}
              max={99}
              value={quantity}
              onChange={value => setQuantity(Number(value || 1))}
              style={{ width: 120 }}
            />
          </Flex>

          <Button
            type="primary"
            size="large"
            icon={<ShoppingCartOutlined />}
            onClick={handleAddToCart}
            block
          >
            {t('product.addToCart')}
          </Button>
        </Flex>
      </Flex>
    </Modal>
  );
};

export default ProductQuickViewModal;
