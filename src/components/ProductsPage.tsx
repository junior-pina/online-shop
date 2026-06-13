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
  Space,
  Spin,
  Typography,
  message,
  notification,
  theme,
} from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { Product } from '../types/Product';
import { addToCart } from '../store/cartSlice';
import { addProduct, deleteProduct, fetchProducts, setProductSearchText, updateProduct } from '../store/productSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';

const { Content } = Layout;
const { Title, Text, Paragraph } = Typography;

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
  const dispatch = useAppDispatch();
  const { items: products, loading, error, searchText } = useAppSelector(state => state.products);
  const [isCreateModalVisible, setIsCreateModalVisible] = useState<boolean>(false);
  const [isEditDrawerVisible, setIsEditDrawerVisible] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [createForm] = Form.useForm<ProductFormValues>();
  const [editForm] = Form.useForm<ProductFormValues>();
  const { token } = theme.useToken();

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      notification.error({
        message: 'Erro ao carregar produtos',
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

  const filteredProducts = useMemo(() => {
    const normalizedSearch = searchText.trim().toLowerCase();
    if (!normalizedSearch) return products;

    return products.filter(product =>
      product.title.toLowerCase().includes(normalizedSearch)
    );
  }, [products, searchText]);

  const handleAddProduct = (values: ProductFormValues) => {
    dispatch(addProduct(createProductFromValues(values)));
    message.success('Produto cadastrado com sucesso!');
    setIsCreateModalVisible(false);
    createForm.resetFields();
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

  const handleUpdateProduct = (values: ProductFormValues) => {
    if (!editingProduct) return;

    dispatch(updateProduct({
      ...editingProduct,
      ...values,
      image: values.image || 'https://via.placeholder.com/150?text=Sem+Imagem',
    }));

    message.success('Produto atualizado com sucesso!');
    closeEditDrawer();
  };

  const handleDeleteProduct = (product: Product) => {
    dispatch(deleteProduct(product.id));
    message.success('Produto excluído com sucesso!');
  };

  const handleBuyClick = (product: Product) => {
    dispatch(addToCart(product));
    message.success(`Produto "${product.title}" adicionado ao carrinho!`);
  };

  const renderProductForm = () => (
    <>
      <Form.Item
        name="title"
        label="Title"
        rules={[{ required: true, message: 'Por favor, insira o título do produto' }]}
      >
        <Input />
      </Form.Item>

      <Form.Item
        name="price"
        label="Price"
        rules={[{ required: true, message: 'Por favor, insira o preço do produto' }]}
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
        label="Description"
        rules={[{ required: true, message: 'Por favor, insira a descrição do produto' }]}
      >
        <Input.TextArea rows={4} />
      </Form.Item>

      <Form.Item
        name="category"
        label="Category"
        rules={[{ required: true, message: 'Por favor, insira a categoria do produto' }]}
      >
        <Input />
      </Form.Item>

      <Form.Item name="image" label="Image">
        <Input placeholder="URL Image" />
      </Form.Item>
    </>
  );

  return (
    <Layout>
      <Content style={{ padding: '0 50px', marginTop: 20 }}>
        <Flex justify="space-between" align="center" style={{ marginBottom: 20 }}>
          <div>
            <Title level={2} style={{ marginBottom: 0 }}>Products</Title>
            <Text type="secondary">Lista de produtos com cadastro, edição, exclusão e busca.</Text>
          </div>

          <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsCreateModalVisible(true)}>
            Add New Product
          </Button>
        </Flex>

        <Spin spinning={loading}>
          <List
            grid={{ gutter: 16, xs: 1, sm: 2, md: 3, lg: 4, xl: 4, xxl: 5 }}
            dataSource={filteredProducts}
            locale={{ emptyText: 'Não há dados' }}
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
                    height: '100%',
                  }}
                >
                  <Flex justify="center" align="center" style={{ height: '200px', marginBottom: token.marginLG }}>
                    <Image
                      alt={product.title}
                      src={product.image}
                      style={{ maxHeight: '180px', maxWidth: '100%', objectFit: 'contain' }}
                      fallback="https://via.placeholder.com/150?text=Imagem+não+disponível"
                      preview
                    />
                  </Flex>

                  <Flex vertical flex={1}>
                    <Flex align="center" gap="small">
                      <Rate disabled defaultValue={product.rating.rate} style={{ fontSize: 12 }} />
                      <Text type="secondary">({product.rating.count})</Text>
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
                        onClick={() => handleBuyClick(product)}
                      >
                        Buy
                      </Button>

                      <Button icon={<EditOutlined />} onClick={() => openEditDrawer(product)}>
                        Edit
                      </Button>

                      <Popconfirm
                        title="Excluir produto?"
                        description="Tem certeza que deseja remover este produto?"
                        okText="Excluir"
                        cancelText="Cancelar"
                        okButtonProps={{ danger: true }}
                        onConfirm={() => handleDeleteProduct(product)}
                      >
                        <Button danger icon={<DeleteOutlined />}>
                          Delete
                        </Button>
                      </Popconfirm>
                    </Space>
                  </Flex>
                </Flex>
              </List.Item>
            )}
          />
        </Spin>

        <Modal
          title="New Product"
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
                Save
              </Button>
            </Form.Item>
          </Form>
        </Modal>

        <Drawer
          title="Edit Product"
          open={isEditDrawerVisible}
          onClose={closeEditDrawer}
          width={480}
          destroyOnClose
        >
          <Form form={editForm} layout="vertical" onFinish={handleUpdateProduct}>
            {renderProductForm()}

            <Form.Item>
              <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
                Save
              </Button>
            </Form.Item>
          </Form>
        </Drawer>
      </Content>
    </Layout>
  );
};

export default ProductsPage;
