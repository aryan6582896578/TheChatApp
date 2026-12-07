import axios from 'axios';
import { createContext, useContext, useEffect, useState } from 'react';
import { Outlet } from 'react-router';
import ServerErrorPage from '../otherComponents/ServerErrorPage';
import LoadingPage from '../otherComponents/loadingPage';

export const AuthContext = createContext(null);
export default function AuthCheck(){

    const[userData,setuserData]= useState(null);
    const[authStatus,setauthStatus]=useState(false);
    const[loading,setloading]=useState(true);

    async function authenticateInitalLoad() {
        try {
            const getUserData = await axios.get(`${import.meta.env.VITE_BASESERVERURL}/auth/@me`,{
                withCredentials: true,
                })
            console.log(getUserData.data)
            if(getUserData.data){
                if(getUserData.data.status==="userValid"){
                    setuserData(getUserData.data||"ff")
                    setauthStatus(true)
                }
                
                
            }
        } catch (e) {
            console.log("Server Error AuthCheck",e);
        }finally{
            setloading(false)
        }
    }

    useEffect(() => {
        authenticateInitalLoad()
        console.log("o inital check")
    }, [])
  
    if(loading){
        return <LoadingPage someError={"loading"}/>
    }
    return(
        <AuthContext.Provider value={{setuserData,userData,setauthStatus,authStatus}}>
            <Outlet/> 
        </AuthContext.Provider>
    )
}