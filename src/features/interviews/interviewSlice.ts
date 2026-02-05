import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '@/lib/api-client';
import type { PaginatedParams } from '@/lib/api-client';
import type { IInterview } from '@/types';
import toast from 'react-hot-toast';

interface InterviewState {
  interviews: IInterview[];
  upcomingInterviews: IInterview[];
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  totalPages: number;
  stats: any | null;
}

const initialState: InterviewState = {
  interviews: [],
  upcomingInterviews: [],
  loading: false,
  error: null,
  total: 0,
  page: 1,
  totalPages: 1,
  stats: null,
};

export const fetchInterviews = createAsyncThunk(
  'interviews/fetchInterviews',
  async (params: PaginatedParams | undefined, { rejectWithValue }) => {
    try {
      const response = await api.interviews.getAll(params);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch interviews');
    }
  }
);

export const fetchUpcomingInterviews = createAsyncThunk(
  'interviews/fetchUpcoming',
  async (days: number | undefined, { rejectWithValue }) => {
    try {
      const response = await api.interviews.getUpcoming(days);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch upcoming interviews');
    }
  }
);

export const scheduleInterview = createAsyncThunk(
  'interviews/schedule',
  async (data: any, { rejectWithValue }) => {
    try {
      const response = await api.interviews.schedule(data);
      toast.success('Interview scheduled successfully');
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to schedule interview');
    }
  }
);

export const updateInterview = createAsyncThunk(
  'interviews/update',
  async ({ id, data, suppressToast }: { id: string; data: any; suppressToast?: boolean }, { rejectWithValue }) => {
    try {
      const response = await api.interviews.update(id, data);
      if (!suppressToast) {
        toast.success('Interview updated successfully');
      }
      return response.data;
    } catch (error: any) {
      if (!suppressToast) {
        // toast.error is handled by api interceptor
      }
      return rejectWithValue(error.response?.data?.message || 'Failed to update interview');
    }
  }
);

export const deleteInterview = createAsyncThunk(
  'interviews/delete',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.interviews.delete(id);
      toast.success('Interview deleted successfully');
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete interview');
    }
  }
);

export const getInterviewStats = createAsyncThunk(
  'interviews/getStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.interviews.getStats();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch stats');
    }
  }
);

const interviewSlice = createSlice({
  name: 'interviews',
  initialState,
  reducers: {
    clearErrors: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Interviews
      .addCase(fetchInterviews.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchInterviews.fulfilled, (state, action) => {
        state.loading = false;
        state.interviews = action.payload;
        state.total = action.payload.total;
        state.page = action.payload.page;
        state.totalPages = action.payload.pages;
        console.log("fetch interviews", action.payload) 
      })
      .addCase(fetchInterviews.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Fetch Upcoming
      .addCase(fetchUpcomingInterviews.fulfilled, (state, action) => {
        state.upcomingInterviews = action.payload;
        console.log("fetch upcoming interviews", action.payload) 
      })

      // Schedule Interview
      .addCase(scheduleInterview.fulfilled, (state, action) => {
        state.interviews.unshift(action.payload);
        console.log("schedule interview", action.payload) 
      })

      // Update Interview
      .addCase(updateInterview.fulfilled, (state, action) => {
        const index = state.interviews.findIndex(i => i._id === action.payload._id);
        if (index !== -1) {
          state.interviews[index] = action.payload;
        }
        console.log("update interview", action.payload) 
      })

      // Delete Interview
      .addCase(deleteInterview.fulfilled, (state, action) => {
        state.interviews = state.interviews.filter(i => i._id !== action.payload);
        console.log("delete interview", action.payload)
      })

      // Stats
      .addCase(getInterviewStats.fulfilled, (state, action) => {
        state.stats = action.payload;
        console.log("get interview stats", action.payload)
      });
  },
});

export const { clearErrors } = interviewSlice.actions;
export default interviewSlice.reducer;
