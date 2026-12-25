import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

export interface UserInfo {
  id: number
  email: string
  fullName: string
  phone: string | null
  role: string
}

interface AuthState {
  user: UserInfo | null
  expired: boolean
}

const initialState: AuthState = { user: null, expired: false }

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state: AuthState, action: PayloadAction<UserInfo | null>): void {
      state.user = action.payload
      state.expired = false
    },
    expireSession(state: AuthState): void {
      state.user = null
      state.expired = true
    },
  },
})

export const { setUser, expireSession } = authSlice.actions
export const authReducer = authSlice.reducer
