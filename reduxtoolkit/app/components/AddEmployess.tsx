'use client'

import { useDispatch } from "react-redux";
import { addEmployee } from "../reduxToolKit/slice";
import { useState } from "react";
import Link from "next/link";

const AddEmployees = () => {
  const [empName,setEmpName]=useState('')
  const dispatch=useDispatch();
  const dataDispatch=()=>{
dispatch(addEmployee(empName));
setEmpName('');
console.log(empName)
  }
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white shadow-lg rounded-xl p-6 w-full max-w-md">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4 text-center">
          Add Employees
        </h2>

        <input
          type="text" value={empName}
          placeholder="Enter Employee Data"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4" onChange={(e)=>setEmpName(e.target.value)}
        />

        <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition duration-200" onClick={dataDispatch}>
          Add
        </button>
        <Link href="/delete-employee" >Delete</Link>
      </div>
    </div>
  );
};

export default AddEmployees;