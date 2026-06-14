import React, { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Drawer,
  Flex,
  Form,
  Image,
  Input,
  InputNumber,
  Layout,
  List,
  Modal,
  Popconfirm,
  Rate,
  Select,
  Space,
  Spin,
  Tag,
  Typography,
  message,
  notification,
  theme,
} from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { Product } from '../types/Product';
import { addProduct, deleteProduct, fetchProducts, setProductSearchText, updateProduct } from '../store/productSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { backendProducts, isBackendUnavailable } from '../services/backendApi';
import { useI18n } from '../i18n/I18nContext';
import ProductQuickViewModal from './ProductQuickViewModal';

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;
const ALL_CATEGORIES = '__all__';

type ProductFormValues = {
  title: string;
  price: number;
  description: string;
  category: string;
  image?: string;
};

const createProductFromValues = (values: ProductFormValues): Product => ({
  id: Date.now(),
  title: values.title,
  price: values.price,
  description: values.description,
  category: values.category,
  image: values.image || 'https://via.placeholder.com/150?text=Sem+Imagem',
  rating: {
    rate: 0,
    count: 0,
  },
});

const ProductsPage: React.FC = () => {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const { items: products, loading, error, searchText } = useAppSelector(state => state.products);
  const currentUser = useAppSelector(state => state.auth.user);
  const [isCreateModalVisible, setIsCreateModalVisible] = useState<boolean>(false);
  const [isEditDrawerVisible, setIsEditDrawerVisible] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>(ALL_CATEGORIES);
  const [createForm] = Form.useForm<ProductFormValues>();
  const [editForm] = Form.useForm<ProductFormValues>();
  const { token } = theme.useToken();
  const canManageProducts = currentUser?.role === 'ADMIN';

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      notification.error({
        message: t('product.loadError'),
        description: error,
      });
    }
  }, [error]);

  useEffect(() => {
    const storedSearchText = localStorage.getItem('searchText');
    if (storedSearchText) {
      dispatch(setProductSearchText(storedSearchText));
    }
  }, [dispatch]);

  const categories = useMemo(() => (
    Array.from(new Set(products.map(product => product.category).filter(Boolean)))
      .sort((a, b) => a.localeCompare(b))
  ), [products]);

  const filteredProducts = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();

    return products.filter(product =>
      (selectedCategory === ALL_CATEGORIES || product.category === selectedCategory)
      && (!normalizedSearch || product.title.toLowerCase().includes(normalizedSearch))
    );
  }, [products, searchText, selectedCategory]);

  const handleAddProduct = async (values: ProductFormValues) => {
    try {
      let createdProduct: Product;
      try {
        createdProduct = await backendProducts.create({
          title: values.title,
          price: values.price,
          description: values.description,
          category: values.category,
          image: values.image || `https://via.placeholder.com/150?text=${t('product.fallbackImage')}`,
        });
      } catch (error) {
        if (!isBackendUnavailable(error)) {
          throw error;
        }
        createdProduct = createProductFromValues(values);
      }

      dispatch(addProduct(createdProduct));
      message.success(t('product.created'));
      setIsCreateModalVisible(false);
      createForm.resetFields();
    } catch (error: any) {
      message.error(error?.message || t('product.createError'));
    }
  };

  const openEditDrawer = (product: Product) => {
    setEditingProduct(product);
    editForm.setFieldsValue({
      title: product.title,
      price: product.price,
      description: product.description,
      category: product.category,
      image: product.image,
    });
    setIsEditDrawerVisible(true);
  };

  const closeEditDrawer = () => {
    setIsEditDrawerVisible(false);
    setEditingProduct(null);
    editForm.resetFields();
  };

  const handleUpdateProduct = async (values: ProductFormValues) => {
    if (!editingProduct) return;

    const nextProduct = {
      ...editingProduct,
      ...values,
      image: values.image || `https://via.placeholder.com/150?text=${t('product.fallbackImage')}`,
    };

    try {
      let savedProduct: Product;
      try {
        savedProduct = await backendProducts.update(nextProduct);
      } catch (error) {
        if (!isBackendUnavailable(error)) {
          throw error;
        }
        savedProduct = nextProduct;
      }

      dispatch(updateProduct(savedProduct));
      message.success(t('product.updated'));
      closeEditDrawer();
    } catch (error: any) {
      message.error(error?.message || t('product.updateError'));
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    try {
      try {
        await backendProducts.remove(product.id);
      } catch (error) {
        if (!isBackendUnavailable(error)) {
          throw error;
        }
      }

      dispatch(deleteProduct(product.id));
      message.success(t('product.deleted'));
    } catch (error: any) {
      message.error(error?.message || t('product.deleteError'));
    }
  };

  const renderProductForm = () => (
    <>
      <Form.Item
        name="title"
        label={t('common.title')}
        rules={[{ required: true, message: t('validation.requiredProductTitle') }]}
      >
        <Input />
      </Form.Item>

      <Form.Item
        name="price"
        label={t('common.price')}
        rules={[{ required: true, message: t('validation.requiredProductPrice') }]}
      >
        <InputNumber
          min={0}
          precision={2}
          style={{ width: '100%' }}
          formatter={(value) => `R$ ${value}`}
          parser={(value: any) => {
            if (!value) return '';
            return value.toString().replace(/R\$\s?/g, '');
          }}
        />
      </Form.Item>

      <Form.Item
        name="description"
        label={t('common.description')}
        rules={[{ required: true, message: t('validation.requiredProductDescription') }]}
      >
        <Input.TextArea rows={4} />
      </Form.Item>

      <Form.Item
        name="category"
        label={t('common.category')}
        rules={[{ required: true, message: t('validation.requiredProductCategory') }]}
      >
        <Input />
      </Form.Item>

      <Form.Item name="image" label={t('common.image')}>
        <Input placeholder="URL" />
      </Form.Item>
    </>
  );

  return (
    <Layout>
      <Content style={{ padding: '0 50px', marginTop: 20 }}>
        <Flex justify="space-between" align="center" style={{ marginBottom: 20 }}>
          <div>
            <Title level={2} style={{ marginBottom: 0 }}>{t('product.pageTitle')}</Title>
            <Text type="secondary">
              {canManageProducts
                ? t('product.adminSubtitle')
                : t('product.clientSubtitle')}
            </Text>
          </div>

          {canManageProducts && (
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsCreateModalVisible(true)}>
              {t('product.new')}
            </Button>
          )}
        </Flex>

        <Flex align="center" gap="small" wrap="wrap" style={{ marginBottom: 18 }}>
          <Text strong>{t('common.category')}</Text>
          <Select
            value={selectedCategory}
            onChange={setSelectedCategory}
            style={{ minWidth: 240 }}
            options={[
              { label: t('product.allCategories'), value: ALL_CATEGORIES },
              ...categories.map(category => ({ label: category, value: category })),
            ]}
          />
          <Text type="secondary">
            {filteredProducts.length} {t('product.itemsFound')}
          </Text>
        </Flex>

        <Spin spinning={loading}>
          <List
            grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4, xl: 4, xxl: 5 }}
            dataSource={filteredProducts}
            locale={{ emptyText: t('common.noData') }}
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
                  <Flex justify="center" align="center" style={{ height: '200px', marginBottom: token.marginLG }}>
                    <Image
                      alt={product.title}
                      src={product.image}
                      style={{ maxHeight: '180px', maxWidth: '100%', objectFit: 'contain' }}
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

                    <Title level={5} ellipsis={{ rows: 2 }} style={{ marginTop: 8, marginBottom: 8, height: 44 }}>
                      {product.title}
                    </Title>

                    <Paragraph ellipsis={{ rows: 2 }} style={{ marginBottom: token.marginLG, flex: 1 }}>
                      {product.description}
                    </Paragraph>

                    <Title level={5} style={{ margin: 0, marginBottom: token.marginSM }}>
                      R$ {product.price.toFixed(2)}
                    </Title>

                    <Space wrap>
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

                      {canManageProducts && (
                        <Button
                          icon={<EditOutlined />}
                          onClick={event => {
                            event.stopPropagation();
                            openEditDrawer(product);
                          }}
                        >
                          {t('common.edit')}
                        </Button>
                      )}

                      {canManageProducts && (
                        <Popconfirm
                          title={t('product.deleteTitle')}
                          description={t('product.deleteDescription')}
                          okText={t('common.delete')}
                          cancelText={t('common.cancel')}
                          okButtonProps={{ danger: true }}
                          onConfirm={event => {
                            event?.stopPropagation();
                            handleDeleteProduct(product);
                          }}
                        >
                          <Button
                            danger
                            icon={<DeleteOutlined />}
                            onClick={event => event.stopPropagation()}
                          >
                            {t('common.delete')}
                          </Button>
                        </Popconfirm>
                      )}
                    </Space>
                  </Flex>
                </Flex>
              </List.Item>
            )}
          />
        </Spin>

        <Modal
          title={t('product.new')}
          open={isCreateModalVisible}
          onCancel={() => {
            setIsCreateModalVisible(false);
            createForm.resetFields();
          }}
          footer={null}
          maskClosable={false}
          keyboard={false}
        >
          <Form form={createForm} layout="vertical" onFinish={handleAddProduct}>
            {renderProductForm()}

            <Form.Item>
              <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
                {t('common.save')}
              </Button>
            </Form.Item>
          </Form>
        </Modal>

        <Drawer
          title={t('product.edit')}
          open={isEditDrawerVisible}
          onClose={closeEditDrawer}
          width={480}
          destroyOnClose
        >
          <Form form={editForm} layout="vertical" onFinish={handleUpdateProduct}>
            {renderProductForm()}

            <Form.Item>
              <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
                {t('common.save')}
              </Button>
            </Form.Item>
          </Form>
        </Drawer>

        <ProductQuickViewModal
          open={!!selectedProduct}
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      </Content>
    </Layout>
  );
};

export default ProductsPage;
