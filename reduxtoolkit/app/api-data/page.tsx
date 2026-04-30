'use client'

import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { apiData } from '../reduxToolKit/slice';

const APIData = () => {
  const dispatch = useDispatch<any>();

const employeeApiData = useSelector((state: any) => state.addEmployeeSlice.employeesApiData);
const isLoading = useSelector((state: any) => state.addEmployeeSlice.isLoading);
const error = useSelector((state: any) => state.addEmployeeSlice.error);

  useEffect(() => {
    dispatch(apiData());
  }, []);

  return (
    <div>
      <h2>API data </h2>

      {isLoading && <p>Loading...</p>}

      {error && <p>error {error}</p>}

      {
        employeeApiData.length > 0 ? (
          employeeApiData.map((item: any) => ( // ✅ fixed map + typing
            <h3 key={item.id}>
              {item.name}
            </h3>
          ))
        ) : (
          !isLoading && <p>no data available</p> // ✅ fixed syntax + tag
        )
      }
    </div>
  )
}

export default APIData