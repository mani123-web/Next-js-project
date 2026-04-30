import { configureStore } from "@reduxjs/toolkit";
import addEmployeeReducer from "./slice";
import studentReducer from './mySlice'
export const store = configureStore({
  reducer: {  addEmployeeSlice: addEmployeeReducer,
    studentData:studentReducer
  },
});
