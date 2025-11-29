import { createSlice } from '@reduxjs/toolkit';

interface BidState {
  bid: Array<any>;
  customId: any;
  dragActive: boolean;
}

const initialState: BidState = {
  bid: Array(),
  customId: null,
  dragActive: false,
};

/**
 * Shopping cart/bid management slice with business logic:
 * - Add items with quantity accumulation
 * - Update quantities with max limit enforcement
 * - Edit item details
 * - Remove items
 * - Clear entire cart
 */
export const bidSlice = createSlice({
  name: 'bid',
  initialState,
  reducers: {
    incrementByQuantity: (state, action) => {
      const itemInCart: any = state.bid.find((item: any) => item.id === action.payload.id);

      if (itemInCart) {
        itemInCart.quantity = action.payload.count;
      }
    },
    addToBid: (state, action: any) => {
      const itemInCart: any = state.bid.find((item: any) => item.id === action.payload.id);
      
      if (itemInCart) {
        // Accumulate quantity if item already exists
        itemInCart.quantity += action.payload.quantity;
        itemInCart.identifier = action.payload.identifier;

        // Enforce maximum quantity limit
        if (itemInCart.quantity >= 9999) {
          itemInCart.quantity = 9999;
        }
      } else {
        // Add new item to cart
        state.bid.push({ ...action.payload });
      }
    },
    editBid: (state, action: any) => {
      const itemInCart: any = state.bid.find((item: any) => item.id === action.payload.id);
      if (itemInCart) {
        // Update item properties
        itemInCart.name = action.payload.name;
        itemInCart.code = action.payload.code;
        itemInCart.identifier = action.payload.identifier;
        itemInCart.description = action.payload.description;
        // Create new array reference for proper React re-renders
        itemInCart.customImageUrls = [...action.payload.customImageUrls];
      }
    },
    removeBidItem: (state, action) => {
      const itemId = action.payload;
      state.bid = state.bid.filter(item => item.id !== itemId);
      state.customId = null;
    },
    clearBid: state => {
      state.bid = [];
    },
    setCustomId: (state, action) => {
      state.customId = action.payload;
    },
    setDragActive: (state, action) => {
      state.dragActive = action.payload;
    },
  },
});

export const bidActions = bidSlice.actions;
export const bidReducer = bidSlice.reducer;

