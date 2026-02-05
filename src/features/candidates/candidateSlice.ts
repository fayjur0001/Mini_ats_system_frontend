import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '@/lib/api-client';
import type { PaginatedParams } from '@/lib/api-client';
import type { ICandidate, CandidateStatus } from '@/types';
import toast from 'react-hot-toast';

interface CandidateState {
  candidates: ICandidate[];
  selectedCandidate: ICandidate | null;
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  totalPages: number;
  stats: any | null;
}

const initialState: CandidateState = {
  candidates: [],
  selectedCandidate: null,
  loading: false,
  error: null,
  total: 0,
  page: 1,
  totalPages: 1,
  stats: null,
};

export const fetchCandidates = createAsyncThunk(
  'candidates/fetchCandidates',
  async (params: PaginatedParams | undefined, { rejectWithValue }) => {
    try {
      const response = await api.candidates.getAll(params);
      console.log(response, 'response');	
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch candidates');
    }
  }
);

export const getCandidateById = createAsyncThunk(
  'candidates/getCandidateById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.candidates.getById(id);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch candidate');
    }
  }
);

export const updateCandidateStatus = createAsyncThunk(
  'candidates/updateStatus',
  async ({ id, status, suppressToast }: { id: string; status: CandidateStatus; suppressToast?: boolean }, { rejectWithValue }) => {
    try {
      const response = await api.candidates.updateStatus(id, { status });
      if (!suppressToast) {
        toast.success('Candidate status updated');
      }
      return response.data;
    } catch (error: any) {
      if (!suppressToast) {
        // toast.error is handled by api interceptor
      }
      return rejectWithValue(error.response?.data?.message || 'Failed to update status');
    }
  }
);

export const deleteCandidate = createAsyncThunk(
  'candidates/deleteCandidate',
  async (id: string, { rejectWithValue }) => {
    try {
      await api.candidates.delete(id);
      toast.success('Candidate deleted successfully');
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete candidate');
    }
  }
);

export const importCandidates = createAsyncThunk(
  'candidates/importCandidates',
  async (file: File, { rejectWithValue }) => {
    try {
      const response = await api.candidates.import(file);
      // The response already contains the data body because api-client unwraps it
      // response = { success: true, message: '...', count: N }
      toast.success(`Successfully imported ${response.count} candidates`);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Import failed');
    }
  }
);

export const getCandidateStats = createAsyncThunk(
  'candidates/getStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.candidates.getStats();
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch stats');
    }
  }
);

const candidateSlice = createSlice({
  name: 'candidates',
  initialState,
  reducers: {
    clearSelectedCandidate: (state) => {
      state.selectedCandidate = null;
    },
    clearErrors: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Candidates
      .addCase(fetchCandidates.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCandidates.fulfilled, (state, action) => {
        state.loading = false;
        console.log('Fetch candidates payload:', action);
        // Handle both array response and enveloped response
        if (Array.isArray(action.payload)) {
            state.candidates = action.payload;
        } else if (action.payload?.data && Array.isArray(action.payload.data)) {
            state.candidates = action.payload.data;
        } else {
            state.candidates = [];
            console.error('Unexpected candidates response format:', action.payload);
        }
        
        state.total = action.payload.pagination?.total || state.candidates.length;
        state.page = action.payload.pagination?.page || 1;
        state.totalPages = action.payload.pagination?.totalPages || 1;
      })
      .addCase(fetchCandidates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      
      // Get Candidate By Id
      .addCase(getCandidateById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCandidateById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedCandidate = action.payload;
      })
      .addCase(getCandidateById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Update Status
      .addCase(updateCandidateStatus.fulfilled, (state, action) => {
        const index = state.candidates.findIndex(c => c._id === action.payload._id);
        if (index !== -1) {
          state.candidates[index] = action.payload;
        }
        if (state.selectedCandidate?._id === action.payload._id) {
          state.selectedCandidate = action.payload;
        }
      })

      // Delete Candidate
      .addCase(deleteCandidate.fulfilled, (state, action) => {
        state.candidates = state.candidates.filter(c => c._id !== action.payload);
      })

      // Import Candidates
      .addCase(importCandidates.pending, (state) => {
        state.loading = true;
      })
      .addCase(importCandidates.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(importCandidates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // Get Stats
      .addCase(getCandidateStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      });
  },
});

export const { clearSelectedCandidate, clearErrors } = candidateSlice.actions;
export default candidateSlice.reducer;
