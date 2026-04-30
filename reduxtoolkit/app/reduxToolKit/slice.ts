import { createAsyncThunk, createSlice, current, nanoid } from "@reduxjs/toolkit";
import ApiData from "../api-data/page";

const initialState = {
  employees: [] as { id: string; name: string }[],
  isLoading: false,
  error: null as string | null, // ✅ fixed type
  employeesApiData: [],
};

export const apiData = createAsyncThunk("apiData", async () => {
  const response = await fetch("https://jsonplaceholder.typicode.com/users");
  return response.json();
});

const Slice = createSlice({
  name: "addEmployeeSlice",
  initialState,
  reducers: {
    addEmployee: (state, action) => {
      console.log(action);
      const data = {
        id: nanoid(),
        name: action.payload,
      };
      state.employees.push(data);
     
      let empData= JSON.stringify(current(state.employees));
      localStorage.setItem("emp",empData);
    },
    removeEmployee: (state, action) => {
      const data = state.employees.filter((item) => {
        return item.id != action.payload;
      });
      state.employees = data;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(apiData.pending, (state) => {
      state.isLoading = true;
      state.error = null; // ✅ fixed comma issue
    });
    builder.addCase(apiData.fulfilled, (state, action) => {
      state.isLoading = false;
      state.employeesApiData = action.payload; // ✅ fixed comma issue
    });
    builder.addCase(apiData.rejected, (state, action) => {
      state.isLoading = false;
      state.error = action.error.message || null; // ✅ fixed type issue
    });
  },
});

export const { addEmployee, removeEmployee } = Slice.actions;
export default Slice.reducer;