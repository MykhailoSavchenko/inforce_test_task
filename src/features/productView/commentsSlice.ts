import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit'
import axios from 'axios'
import { CommentModel } from '../../types/comment'

const API = 'http://localhost:5000'

export const fetchCommentsByProduct = createAsyncThunk('comments/fetchByProduct', async (productId: number) => {
  const res = await axios.get<CommentModel[]>(`${API}/comments?productId=${productId}`)
  return { productId, comments: res.data }
})

export const addComment = createAsyncThunk('comments/add', async (payload: { productId: number, description: string }) => {
  const now = new Date()
  const pad = (n:number)=>String(n).padStart(2, '0')
  const date = `${pad(now.getHours())}:${pad(now.getMinutes())} ${pad(now.getDate())}.${pad(now.getMonth()+1)}.${now.getFullYear()}`
  const res = await axios.post<CommentModel>(`${API}/comments`, { productId: payload.productId, description: payload.description, date })
  return res.data
})

export const deleteComment = createAsyncThunk('comments/delete', async (id: number) => {
  await axios.delete(`${API}/comments/${id}`)
  return id
})

interface CommentsState {
  byProduct: Record<number, CommentModel[]>
  loading: boolean
}

const initialState: CommentsState = { byProduct: {}, loading: false }

const slice = createSlice({
  name: 'comments',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchCommentsByProduct.pending, (s)=>{ s.loading = true })
      .addCase(fetchCommentsByProduct.fulfilled, (s, a: PayloadAction<{productId:number, comments: CommentModel[]}>)=>{
        s.byProduct[a.payload.productId] = a.payload.comments
        s.loading = false
      })
      .addCase(addComment.fulfilled, (s, a: PayloadAction<CommentModel>)=>{
        const list = s.byProduct[a.payload.productId] ?? []
        s.byProduct[a.payload.productId] = [...list, a.payload]
      })
      .addCase(deleteComment.fulfilled, (s, a: PayloadAction<number>)=>{
        for (const pid of Object.keys(s.byProduct)) {
          const num = Number(pid)
          s.byProduct[num] = s.byProduct[num]?.filter(c=>c.id!==a.payload) ?? []
        }
      })
  }
})

export default slice.reducer
