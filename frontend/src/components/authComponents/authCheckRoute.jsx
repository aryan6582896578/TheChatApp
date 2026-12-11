import axios from "axios";
import { createContext, useEffect, useState } from "react";
import { Outlet, useNavigate, useParams } from "react-router";
import LoadingPage from "../otherComponents/loadingPage";

export const ServerAuthContext = createContext(null);
export default function AuthCheckRoute() {
  const navigate = useNavigate();
  const parms=useParams();
  const{serverId} = useParams();
  const[serverAuthStatus,setserverAuthStatus]=useState(false);
  const[serverData,setserverData]=useState(null);
  const[loading,setloading]=useState(true);
  async function getServerInfo(){
    const serverInfo = await axios.get(`${import.meta.env.VITE_BASESERVERURL}/server/${serverId}`,{
      withCredentials:true
    })
    setloading(false)
    if(serverInfo.data.status==="userValid"){
      const channelId = parms.channelId || null;
      setserverAuthStatus(true)
      setserverData(serverInfo.data)
      const redirect = serverInfo?.data?.channelList[0]?.channelId || null;
      if(channelId){
        navigate(`/channels/${serverId}/${channelId}`)
      }else if(redirect!=null){
        navigate(`/channels/${serverId}/${serverInfo?.data?.channelList[0]?.channelId}`)
      }
      
    }else if(serverInfo.data.status==="userInvalid"){
      navigate("/channels/@me")
    }
  }
  useEffect(() => {
    getServerInfo()
  }, [serverId])
  
  if(loading){
    return <LoadingPage someError={"loading"}/>
  }
  if(serverAuthStatus){
    return(
      <ServerAuthContext value={{serverData,serverAuthStatus}}>
        <Outlet/>
      </ServerAuthContext>
    )
  }
  
}

