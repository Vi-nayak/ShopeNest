import { createSlice } from '@reduxjs/toolkit';

const loadCartFromStorage = () => {
  try {
    const serializedCart = localStorage.getItem('cart');
    if (serializedCart) {
      return JSON.parse(serializedCart);
    }
  } catch (err) {
    console.error('Error loading cart from localStorage:', err);
  }
  return { items: [], totalAmount: 0 };
};

const saveCartToStorage = (state) => {
  try {
    localStorage.setItem('cart', JSON.stringify(state));
  } catch (err) {
    console.error('Error saving cart to localStorage:', err);
  }
};

const initialState = loadCartFromStorage();

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (state, action) => {
      const newItem = action.payload; // expects { productId, productName, imageUrl, price, quantity }
      const existingItem = state.items.find(item => item.productId === newItem.productId);
      const quantityToAdd = newItem.quantity || 1;

      if (existingItem) {
        existingItem.quantity += quantityToAdd;
        existingItem.subtotal = existingItem.quantity * existingItem.price;
      } else {
        state.items.push({
          ...newItem,
          quantity: quantityToAdd,
          subtotal: quantityToAdd * newItem.price
        });
      }

      state.totalAmount = state.items.reduce((sum, item) => sum + item.subtotal, 0);
      saveCartToStorage(state);
    },
    removeItem: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter(item => item.productId !== productId);
      state.totalAmount = state.items.reduce((sum, item) => sum + item.subtotal, 0);
      saveCartToStorage(state);
    },
    updateQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      const existingItem = state.items.find(item => item.productId === productId);

      if (existingItem && quantity > 0) {
        existingItem.quantity = quantity;
        existingItem.subtotal = quantity * existingItem.price;
      }

      state.totalAmount = state.items.reduce((sum, item) => sum + item.subtotal, 0);
      saveCartToStorage(state);
    },
    clearCart: (state) => {
      state.items = [];
      state.totalAmount = 0;
      saveCartToStorage(state);
    },
    setCart: (state, action) => {
      // Useful for syncing with backend cart response: { items, totalAmount }
      state.items = action.payload.items || [];
      state.totalAmount = action.payload.totalAmount || 0;
      saveCartToStorage(state);
    }
  }
});

export const { addItem, removeItem, updateQuantity, clearCart, setCart } = cartSlice.actions;
export default cartSlice.reducer;
