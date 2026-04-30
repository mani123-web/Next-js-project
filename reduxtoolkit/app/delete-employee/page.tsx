'use client'
import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { removeEmployee } from '../reduxToolKit/slice'

const DeleteEmployee = () => {
  const data = useSelector((state: any) => state.addEmployeeSlice.employees)
  const dispatch = useDispatch()

  return (
    <div>
      Delete Employees
      {data.map((item: any) => (
        <div key={item.id}>
          <span>{item.name}</span>
          <button
            onClick={() => dispatch(removeEmployee(item.id))}
            className="bg-red-400 m-2 p-2"
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  )
}

export default DeleteEmployee