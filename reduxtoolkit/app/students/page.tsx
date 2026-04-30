'use client'

import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { addStudents } from '../reduxToolKit/mySlice';

const Students = () => {
    const [std,setStd]= useState('');
    const dispatch = useDispatch();
    const stdData= useSelector((data:any)=>data.studentData.students)
  return (
    <div className='bg-green-300'>
<input onChange={(e)=>setStd(e.target.value)} type='text'placeholder='register students' className='m-2 p-2 border-3' />
<br></br>
<button onClick={()=>dispatch(addStudents(std))} className='bg-amber-200 m-2 p-2'>Register</button>
<h4>
    Show Students
</h4>
{
    std.length && stdData.map((item:any)=>(
        <div key={item.id}>
            <h4>
                {item.name}
            </h4>
            </div>
    ))
}
    </div>
  )
}

export default Students;