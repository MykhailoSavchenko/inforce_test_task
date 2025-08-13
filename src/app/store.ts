import { configureStore } from '@reduxjs/toolkit'
import productsReducer from '../features/products/productsSlice'
import commentsReducer from '../features/productView/commentsSlice'

export const store = configureStore({
  reducer: {
    products: productsReducer,
    comments: commentsReducer
  }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
