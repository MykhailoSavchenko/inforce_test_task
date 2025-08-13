import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { Product } from "../../types/product";

const API = "https://inforce-backend.onrender.com";

export const fetchProducts = createAsyncThunk("products/fetch", async () => {
  const res = await axios.get<Product[]>(`${API}/products`);
  return res.data;
});

export const addProduct = createAsyncThunk(
  "products/add",
  async (product: Omit<Product, "id">) => {
    const res = await axios.post<Product>(`${API}/products`, product);
    return res.data;
  }
);

export const updateProduct = createAsyncThunk(
  "products/update",
  async (product: Product) => {
    const res = await axios.put<Product>(
      `${API}/products/${product.id}`,
      product
    );
    return res.data;
  }
);

export const deleteProduct = createAsyncThunk(
  "products/delete",
  async (id: number) => {
    await axios.delete(`${API}/products/${id}`);
    return id;
  }
);

interface ProductsState {
  items: Product[];
  loading: boolean;
  sort: "DEFAULT" | "NAME_ASC" | "NAME_DESC" | "COUNT_ASC" | "COUNT_DESC";
}

const initialState: ProductsState = {
  items: [],
  loading: false,
  sort: "DEFAULT",
};

const slice = createSlice({
  name: "products",
  initialState,
  reducers: {
    setSort(state, action: PayloadAction<ProductsState["sort"]>) {
      state.sort = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (s) => {
        s.loading = true;
      })
      .addCase(fetchProducts.fulfilled, (s, a: PayloadAction<Product[]>) => {
        s.items = a.payload;
        s.loading = false;
      })
      .addCase(addProduct.fulfilled, (s, a: PayloadAction<Product>) => {
        s.items.push(a.payload);
      })
      .addCase(updateProduct.fulfilled, (s, a: PayloadAction<Product>) => {
        const i = s.items.findIndex((p) => p.id === a.payload.id);
        if (i >= 0) s.items[i] = a.payload;
      })
      .addCase(deleteProduct.fulfilled, (s, a: PayloadAction<number>) => {
        s.items = s.items.filter((p) => p.id !== a.payload);
      });
  },
});

export const { setSort } = slice.actions;
export default slice.reducer;
