'use client'

import { useDispatch, useSelector } from "react-redux";
import { removeEmployee } from "../reduxToolKit/slice";

const ShowEmployees = () => {
  const employeeData = useSelector((data:any) => data.addEmployeeSlice.employees);
  const dispatch = useDispatch();
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-md">
        <h2 className="text-2xl font-semibold text-gray-800 text-center mb-4">
          Show Employees
        </h2>

        <div className="border-t pt-4 text-gray-600 text-center">
          {/* Employee content will go here */}
          employees data  display
          {
            employeeData.map((item:any)=>(
              <h4 key={item.id}><span>{item.name}</span>
              
              <button onClick={()=>dispatch(removeEmployee(item.id))} className="bg-red-700 m-2 p-2">Delete</button>
              </h4>
            ))
          }
        </div>
      </div>
    </div>
  );
};

export default ShowEmployees;
