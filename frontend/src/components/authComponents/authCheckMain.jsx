import { useState, useEffect, useContext } from "react";
import { Outlet, useNavigate } from "react-router";
import axios from "axios";
import ServerError from "../otherComponents/ServerErrorPage";
import { getJwtCookie, socket } from "../managesocket";
import { AuthContext } from "./AuthCheck";
export default function AuthCheckMain() {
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
  // return(<div>hii</div>)
}



// import { useState, useEffect } from "react";
// import { Outlet, useNavigate } from "react-router";
// import axios from "axios";
// import ServerError from "../otherComponents/ServerErrorPage";
// import { getJwtCookie, socket } from "../managesocket";
// export default function AuthCheckMain() {
//   const navigate = useNavigate();
//   const [userStatus, setuserStatus] = useState(false);

//   async function verifyUser(){
//     const userData = await axios.get(`${import.meta.env.VITE_SERVERURL}${import.meta.env.VITE_VERSION_LIVE}/@me`, {
//       withCredentials: true,
//     })
//     if(userData.data.status === "userValid"){
//       setuserStatus(true);
//       const jwtToken = getJwtCookie();
//       // socket.emit("joinUserUpdates",{jwtToken});
//       // socket.on(userData.data.userId,async(data)=>{
//       //   console.log("yess",data);
//       // })
//       // socket.emit(userData.data.userId,"yep frontend");
//     }else{
//       socket.disconnect();
//       navigate(`/login`);
//     }
//   }
//   useEffect(() => {
//     verifyUser()
//   }, []);

//   if(userStatus){
//     return <Outlet />;
//   }else{
//     return <ServerError/>
//     }
// }
