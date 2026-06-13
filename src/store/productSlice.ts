import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product } from '../types/Product';

export const PRODUCTS_STORAGE_KEY = 'products_state';
const LEGACY_PRODUCTS_STORAGE_KEY = 'products';

interface ProductsState {
  items: Product[];
  loading: boolean;
  loaded: boolean;
  error: string | null;
  searchText: string;
}

const readProducts = (key: string): Product[] | null => {
  try {
    const stored = localStorage.getItem(key);
    if (!stored) return null;
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const normalizeProduct = (product: Product): Product => ({
  ...product,
  rating: product.rating || { rate: 0, count: 0 },
});

export const fetchProducts = createAsyncThunk<Product[]>('products/fetchProducts', async () => {
  const persistedProducts = readProducts(PRODUCTS_STORAGE_KEY);
  if (persistedProducts) {
    return persistedProducts.map(normalizeProduct);
  }

  const response = await fetch('https://fakestoreapi.com/products');
  if (!response.ok) {
    throw new Error('Nao foi possivel carregar produtos.');
  }

  const apiProducts: Product[] = await response.json();
  const legacyProducts = readProducts(LEGACY_PRODUCTS_STORAGE_KEY) || [];
  const apiIds = new Set(apiProducts.map(product => product.id));
  const mergedProducts = [
    ...apiProducts,
    ...legacyProducts.filter(product => !apiIds.has(product.id)),
  ];

  return mergedProducts.map(normalizeProduct);
});

const initialState: ProductsState = {
  items: [],
  loading: false,
  loaded: false,
  error: null,
  searchText: localStorage.getItem('searchText') || '',
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setProductSearchText(state, action: PayloadAction<string>) {
      state.searchText = action.payload;
    },
    addProduct(state, action: PayloadAction<Product>) {
      state.items = [normalizeProduct(action.payload), ...state.items];
    },
    updateProduct(state, action: PayloadAction<Product>) {
      const updatedProduct = normalizeProduct(action.payload);
      state.items = state.items.map(product =>
        product.id === updatedProduct.id ? updatedProduct : product
      );
    },
    deleteProduct(state, action: PayloadAction<number>) {
      state.items = state.items.filter(product => product.id !== action.payload);
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchProducts.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.loaded = true;
        state.error = action.error.message || 'Erro ao carregar produtos.';
      });
  },
});

export const { addProduct, deleteProduct, setProductSearchText, updateProduct } = productsSlice.actions;
export default productsSlice.reducer;
