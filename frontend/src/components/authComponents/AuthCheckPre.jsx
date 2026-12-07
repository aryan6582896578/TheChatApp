import { useContext, useEffect } from "react";
import { Outlet, useNavigate } from "react-router";
import { AuthContext } from "./AuthCheck";
import { socket } from "../managesocket";


export default function AuthCheckPre() {
  const { userData, authStatus } = useContext(AuthContext)
  const navigate = useNavigate();
    useEffect(() => {
      if (authStatus === true && userData?.status === "userValid") {
          return navigate(`/channels/@me`);
      }else{
          socket.disconnect();
      }
    }, [])
    
  return <Outlet />;
}
