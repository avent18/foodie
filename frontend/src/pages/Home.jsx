import React from 'react'
import { useSelector } from 'react-redux'
import DeliveryboyDashboard from '../components/DeliveryboyDashboard'
import OwnerDashboard from '../components/OwnerDashboard'
import UserDashboard from '../components/UserDashboard.jsx'

const Home = () => {
  const {userData} = useSelector((state) => state.user);
  return (
    <div className='w-[100vw] min-h-[100vh] pt-[100px] flex flex-col items-center justify-center bg-[#fff9f6]'>
      {userData?.user?.role === "user" && <UserDashboard />}
      {userData?.user?.role  === "owner" && <OwnerDashboard />}
      {userData?.user?.role  === "deliveryBoy" && <DeliveryboyDashboard />}
    </div>
  )
}

export default Home