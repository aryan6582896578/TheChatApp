import { useState} from "react";
import { UserSettingComponent } from "./UserSettingComponent";
import { emitter } from "../managesocket";
import { useContext } from "react";
import { AuthContext } from "../authComponents/AuthCheck";
export function UserProfileComponent() {
  const{userData}=useContext(AuthContext)
  const[settingDisplay,setsettingDisplay]=useState(false)
  return (
      <div className=" min-w-[250px] max-w-[250px] max-h-[55px] min-h-[55px] bg-primaryColor flex sm:flex border-solid border-t-[1px] border-secondaryColor relative">
        <div className=" ml-[5px] flex mt-auto mb-auto w-[40px] h-[40px]">
          <img src={userData?.userprofileurl} className="w-[100%] h-[100%] rounded-[100%] " draggable={false} alt="NULL"/>
        </div>
        <div className="text-[25px] p-[5px] text-white font-semibold hover:text-otherColor/80 hover:cursor-pointer"> {userData?.username || "NULL"}</div>
        <button className="min-w-[5px] min-h-[100%] bg-textColor hover:bg-red-500 rounded-[0px] absolute end-0 cursor-pointer duration-[0.5s]" onClick={()=>{
          setsettingDisplay(true)
        }}/>
        {settingDisplay? <UserSettingComponent setsettingDisplay={setsettingDisplay} /> :""}
      </div>
    );
  }