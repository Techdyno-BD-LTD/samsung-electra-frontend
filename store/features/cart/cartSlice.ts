import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CartItem {
  id: string;
  title: string;
  brand: string;
  image: string;
  price: string;
  originalPrice: string;
  discountPercent: string;
  saveAmount: string;
  color?: string;
  type?: string;
  weight?: string;
  variant?: string;
  slug?: string;
  productId: number;
  quantity: number;
  minQty?: number;
}

const withMinQty = (quantity: number, minQty?: number) => Math.max(quantity, minQty || 1);

interface CartState {
  items: CartItem[];
}

const initialState: CartState = {
  items: [],
};

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    setCartItems: (state, action: PayloadAction<CartItem[]>) => {
      state.items = action.payload;
    },
    addToCart: (state, action: PayloadAction<Omit<CartItem, "quantity"> & { quantity?: number }>) => {
      const item = action.payload;
      const existingItem = state.items.find(i => i.id === item.id);
      if (existingItem) {
        existingItem.minQty = item.minQty ?? existingItem.minQty;
        existingItem.quantity = withMinQty(existingItem.quantity + (item.quantity || 1), existingItem.minQty);
      } else {
        state.items.push({ ...item, quantity: withMinQty(item.quantity || 1, item.minQty) });
      }
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter(item => item.id !== action.payload);
    },
    updateQuantity: (state, action: PayloadAction<{ id: string; newQuantity: number }>) => {
      const { id, newQuantity } = action.payload;
      const item = state.items.find(i => i.id === id);
      if (item && newQuantity >= (item.minQty || 1)) {
        item.quantity = newQuantity;
      }
    },
    updateItemDetails: (state, action: PayloadAction<{ id: string; updates: Partial<CartItem> }>) => {
      const { id, updates } = action.payload;
      const index = state.items.findIndex(i => i.id === id);
      if (index !== -1) {
        const item = { ...state.items[index], ...updates };
        state.items[index] = { ...item, quantity: withMinQty(item.quantity, item.minQty) };
      }
    },
    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const { setCartItems, addToCart, removeFromCart, updateQuantity, updateItemDetails, clearCart } = cartSlice.actions;

export default cartSlice.reducer;
