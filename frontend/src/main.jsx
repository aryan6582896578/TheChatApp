import { createRoot, ReactDOM } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import "./index.css";
import HomePage from "./components/homePageComponents/HomePage.jsx";
import ErrorPage from "./components/otherComponents/ErrorPage.jsx";
import AuthCheckPre from "./components/authComponents/AuthCheckPre.jsx";
import ChatPage from "./components/homePageComponents/chatPage.jsx";
import AuthCheckRoute from "./components/authComponents/AuthCheckRoute.jsx"
import MainChatPage from "./components/chatPageComponents/MainChatPage.jsx"
import { emitter, socket } from "./components/managesocket.js";
import axios from "axios";
import LoginComponent from "./components/authComponents/LoginComponent.jsx";
import AuthCheck from "./components/authComponents/AuthCheck.jsx";
import RegisterComponent from "./components/authComponents/RegisterComponent.jsx";
import AuthCheckMain from "./components/authComponents/authCheckMain.jsx";


let container = null;
document.addEventListener("DOMContentLoaded",async function (event) {
  if (!container) {
    container = document.getElementById("root");
    const root = createRoot(container);
    // function getJwtCookie(){  
    //   const cookie = document.cookie.match(/(?:^|;\s*)tokenJwt=([^;]*)/);
    //   if(cookie){
    //     return cookie[1]
    //   }
    // }
    // function setSocketData(){
    //   const jwtToken = getJwtCookie()
    //   socket.auth = {jwtToken}
    // }
    // async function getUserData() {
    //   const userData = await axios.get(`${import.meta.env.VITE_SERVERURL}${import.meta.env.VITE_VERSION_LIVE}/@me`, {
    //       withCredentials: true,
    //     })
    //   return userData.data.userId
    // }
    // setSocketData();
    // if (!socket.connected) {
    //   socket.connect();
    // }
    // const userId=await getUserData();
    // const jwtToken = getJwtCookie();
    // socket.emit("joinUserUpdates", { jwtToken});
    // socket.on(`${userId}`,async (userData)=>{
    //   emitter.emit(`${userData.type}`, userData.type)    
    // })

    
  root.render(
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="*" element={<ErrorPage />} />
        <Route element={<AuthCheck/>}>
          <Route element={<AuthCheckPre />}>
            <Route path="login" element={<LoginComponent />} />
            <Route path="register" element={< RegisterComponent/>} />
          </Route>
          <Route path="/channels" element={<AuthCheckMain />}>
            <Route index element={<Navigate to="@me" replace />} />
            <Route index path="@me" element={<ChatPage/>} />
            <Route path=":serverId" element={<AuthCheckRoute/>} >
              <Route path=":channelId?" element={< MainChatPage />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
    );
  }
});
