import express from "express";
import { verifyJwt} from "../database/managedata/authData.js";
import { getUser } from "../database/services/userServices.js";
import { getServerChannel, getServerChannelList, getServerData } from "../database/services/serverServices.js";

const router = express.Router({caseSensitive: true, strict: true})

export default function server(io,upload,redisClient){
  async function checkJwt(req, res, next) {
      try {
        const cookie = req.cookies.jwtToken;
        if(cookie){
            const validToken = verifyJwt(cookie);
            if (validToken) {
                req.validUser=true;
                req.userId=validToken.userId;
                req.version=validToken.version;
            } else {
                res.clearCookie("jwtToken");
                req.validUser = false;
                console.log(validToken, "cookie error")
            }   
        }else{
            req.validUser = false;
        }
      } catch (error) {
        console.log("no cookie jwtcheck auth");
      }
      next()
      
  }
  router.get('/:serverId',checkJwt,async (req,res)=>{
    if(req.validUser){
        const serverId = req.params.serverId;
        const userId = req.userId;
        const member = await getServerData(serverId,userId)||null;
        let isAdmin = false;
        for(const x in member.roles){
            if(x==="@admin"){
                isAdmin=true;
                break;
            }
        }
        const channelList = await getServerChannelList(serverId,isAdmin);
        if(member.serverId.isDeleted===false){
            return res.json({ status: "userValid",member:member,channelList:channelList});
        }else{
            return res.json({ status: "userInvalid" });
        }
    }else{
        return res.json({ status: "userInvalid" });
    }
  })
  router.get('/:serverId/:channelId',checkJwt,async (req,res)=>{
    if(req.validUser){
        const serverId = req.params.serverId;
        const channelId=req.params.channelId;
        const userId = req.userId;
        const member = await getServerData(serverId,userId)||null;
        let isAdmin = false;
        for(const x in member.roles){
            if(x==="@admin"){
                isAdmin=true;
                break;
            }
        }
        const channel = await getServerChannel(serverId,isAdmin,channelId);
        if(member.serverId.isDeleted===false && channel.length!=0){
            return res.json({ status: "userValid"});
        }else{
            return res.json({ status: "userInvalid" });
        }
    }else{
        return res.json({ status: "userInvalid" });
    }
  })

  return router
}



