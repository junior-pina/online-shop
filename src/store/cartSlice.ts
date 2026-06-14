import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Product } from '../types/Product';

export const CART_STORAGE_KEY = 'cart_items';

export interface CartItem {
  product: Product;
  quantity: number;
}

interface AddToCartPayload {
  product: Product;
  quantity: number;
}

interface CartState {
  items: CartItem[];
}

const readCartItems = (): CartItem[] => {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const initialState: CartState = {
  items: readCartItems(),
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action: PayloadAction<Product>) {
      const existingItem = state.items.find(item => item.product.id === action.payload.id);
      if (existingItem) {
        existingItem.quantity += 1;
        return;
      }

      state.items.push({
        product: action.payload,
        quantity: 1,
      });
    },
    addQuantityToCart(state, action: PayloadAction<AddToCartPayload>) {
      const quantity = Math.max(1, action.payload.quantity);
      const existingItem = state.items.find(item => item.product.id === action.payload.product.id);
      if (existingItem) {
        existingItem.quantity += quantity;
        return;
      }

      state.items.push({
        product: action.payload.product,
        quantity,
      });
    },
    removeFromCart(state, action: PayloadAction<number>) {
      state.items = state.items.filter(item => item.product.id !== action.payload);
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const { addQuantityToCart, addToCart, clearCart, removeFromCart } = cartSlice.actions;
export default cartSlice.reducer;
