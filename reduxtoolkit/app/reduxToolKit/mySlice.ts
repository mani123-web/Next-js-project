import { createSlice, nanoid } from "@reduxjs/toolkit";

const initialState = {
  students: [] as { id: string; name: string }[],
};

const Slice = createSlice({
  name: "studentsSlice",
  initialState,
  reducers: {
    addStudents: (state, action) => {
      const data = {
        id: nanoid(), // ✅ call the function
        name: action.payload,
      };
      state.students.push(data);
    },
  },
});

export const { addStudents } = Slice.actions;
export default Slice.reducer;