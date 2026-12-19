
import React, { useEffect } from 'react'

import Home from './pages/Home.jsx'

import { useDispatch } from 'react-redux'
import { setUserdata } from './redux/userSlice.js'
import getCurrentUser from './features/getCurrentUser.js'

const App = () => {
  const dispatch = useDispatch()

  useEffect(()=>{
  const getUser=async ()=>{
   const data =  await getCurrentUser()
  //  console.log(data)
   dispatch(setUserdata(data))
   
  }
  getUser()
},[])

  return (
  <Home/>
  )
}

export default App
