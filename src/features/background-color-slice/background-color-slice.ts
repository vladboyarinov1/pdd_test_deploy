import { createSlice } from '@reduxjs/toolkit';

const backgroundColorSlice = createSlice({
  name: 'backgroundColor',
  initialState: {
    color: '#ffffff'
  },
  reducers: {
    setBackgroundColor: (state, action) => {
      state.color = action.payload;
    }
  }
});

export const { setBackgroundColor } = backgroundColorSlice.actions;
export default backgroundColorSlice.reducer;
