import { useEffect, useContext } from "react";
import { Navigate, Outlet } from "react-router";
import { socket } from "../managesocket";
import { AuthContext } from "./AuthCheck";
import LoadingPage from "../otherComponents/loadingPage";
export default function AuthCheckMain() {
  const { userData, authStatus } = useContext(AuthContext)
  const isValid = authStatus === true && userData?.status === "userValid";
  useEffect(() => {
    if(!isValid){
      socket.disconnect();
    }
  }, [isValid])
  if(authStatus===null){
    return <LoadingPage someError={"Loading"}/>
  }
  if(isValid){
    return <Outlet/>
  }
  return <Navigate to="/login" replace />;
}
