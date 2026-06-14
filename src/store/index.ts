import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import cartReducer, { CART_STORAGE_KEY } from './cartSlice';
import productsReducer, { PRODUCTS_STORAGE_KEY } from './productSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
    products: productsReducer,
  },
});

store.subscribe(() => {
  const state = store.getState();

  if (state.products.loaded) {
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(state.products.items));
  }

  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart.items));
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
