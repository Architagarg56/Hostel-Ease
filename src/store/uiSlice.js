import { createSlice } from '@reduxjs/toolkit';
const uiSlice = createSlice({
  name: 'ui',
  initialState: { toast: '' },
  reducers: {
    showToast: (state, action) => { state.toast = action.payload; },
    clearToast: state => { state.toast = ''; }
  }
});
export const { showToast, clearToast } = uiSlice.actions;
export default uiSlice.reducer;
