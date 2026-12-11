import express from "express";
import { signJwt,verifyJwt,createPasswordHash,checkPasswordHash, } from "../database/managedata/authData.js";
import { getUser, getUserServerList } from "../database/services/userServices.js";
import { createCustomId } from "../database/managedata/customData.js";
import { serverMemberListModel, userListModel } from "../database/schema/databaseSchema.js";
import mongoose from "mongoose";
// import  { getGoogleAuthUrl, oauth2Client } from "../auth/googleoauth.js";
// import url from 'url';
// import { google } from 'googleapis';
// import crypto from 'crypto';
const router = express.Router({ mergeParams: true })

export default function auth(io,upload,redisClient){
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
  router.get("/@me", checkJwt, async (req, res) => {
    if (req.validUser) {
        try {
            const a = await getUserServerList(req.userId)
            const userData = await getUser(req.userId);
            if(userData){
                const versionDB = userData.version
                const versionJWT = req.version
                if(versionDB===versionJWT){
                    return res.json(userData);
                }else{
                    res.clearCookie("jwtToken");
                    return res.json({ status: "jwtInvalid" });
                }
            }else{
                res.clearCookie("jwtToken");
                return res.json({ status: "jwtInvalid" });
                
            }
        } catch (error) {
            console.log("error in @me auth ",error)
        }
    } else {
        res.json({ status: "cookieInvalid" });
    }
  });

  router.post("/register",checkJwt, async (req, res) => {
    if(req.validUser){
        res.json({ status: "userValid" });
    }else{
        const usernameData = req.body.username;
        const passwordData = req.body.password;
        if(usernameData.length<4){
            res.json({status:"usernameLimitMin"})
        }else if(usernameData.length>15){
            res.json({status:"usernameLimitMax"})
        }else if(passwordData.length>30){
            res.json({status:"passwordLimitMax"})
        }else if(passwordData.length<10){
            res.json({status:"passwordLimitMin"})
        }else{
            const session = await mongoose.startSession();
            try {
                const userId = createCustomId().toString();
                const serverUserId = createCustomId().toString();
                const defaultServerId = "7326033090969600000";
                const hashedhPassword = await createPasswordHash(passwordData);
                const timestamp = Date.now();

                await session.withTransaction(async()=>{
                    await userListModel.create([{
                        _id: `${userId}`,
                        username: `${usernameData}`,
                        password: `${hashedhPassword}`,
                        userId: `${userId}`,
                        profileURL: "https://res.cloudinary.com/dz9lsudey/image/upload/v1759405162/default_pfp_aflbjz.png",
                        version:0
                    }],{session});

                    await serverMemberListModel.create([{
                        _id:serverUserId,
                        serverId:`${defaultServerId}`,
                        userId:userId,
                        roles:[defaultServerId]
                    }],{session})


                })
                const createToken = signJwt(userId,timestamp,0);
                res.cookie("jwtToken",createToken,{
                    maxAge: 15 * 24 * 60 * 60 * 1000,
                    httpOnly:true,
                    sameSite: "lax",
                    path: "/"}
                );
                return res.json({
                    status: "userValid",
                    username: usernameData,
                    userprofileurl: "https://res.cloudinary.com/dz9lsudey/image/upload/v1759405162/default_pfp_aflbjz.png",
                    userId:userId
                });

            } catch (error) {
                if(error.code ===11000){
                    res.json({ status: "userExists" });
                }else{
                    res.json({ status: "serverError" });
                }
                console.log(error, "some err in register");
            }finally{
                await session.endSession();
            }
        }
        }
    });

    router.post("/login",checkJwt, async (req, res) => {
        if(req.validUser){
            res.json({ status: "userValid" });
        }else{
            const usernameData = req.body.username;
            const passwordData = req.body.password;
            if (usernameData.length>=4 && passwordData.length>=10) { // return error message for length
                const getUserdata = await userListModel.findOne({ username: usernameData });
                if (getUserdata) {
                    const userID = getUserdata.userId;
                    const checkHash = await checkPasswordHash(passwordData,getUserdata.password);
                    try {
                        if (getUserdata && checkHash === true) {
                            const timestamp = Date.now();
                            const version = getUserdata.version
                            // const setRedisData = await redisClient.hSet(getUserdata.userid,{
                            //     userprofileurl:getUserdata.userprofileurl,
                            //     lastUpdated:getUserdata.lastUpdated,
                            //     username:usernameData
                            // })
                            const createToken = signJwt(userID,timestamp,version);
                            console.log("New Login: ",usernameData,timestamp)
                            res.cookie("jwtToken",createToken,{
                                maxAge: 15 * 24 * 60 * 60 * 1000,
                                httpOnly:true}
                            );
                            return res.json({
                                status: "userValid",
                                username: getUserdata.username,
                                userprofileurl: getUserdata.userprofileurl,
                                userId:getUserdata.userId
                            });
                        } else {
                            res.json({ status: "userInValid" });
                        }
                    } catch (error) {
                        res.json({ status: "userInValid" });
                        console.log(error, "some err in login");
                    }
                    } else {
                        res.json({ status: "userInValid" });
                    }
            }else{
                res.json({ status: "userInValid" });
            }
        }
    });
    router.get("/logout",checkJwt, async (req, res) => {
     if(req.validUser){
        res.clearCookie("jwtToken");
        return res.json({status:"ok"})
     }   
    })
// const oauth2Client = new google.auth.OAuth2(
//   process.env.GoogleClientId,
//   process.env.GoogleClientSecret,
//   process.env.GoogleRedirectURL,
// );
// const scopes = [
//   'https://www.googleapis.com/auth/userinfo.email',
//   'https://www.googleapis.com/auth/userinfo.profile'
// ];
//   router.get("/google/google-callback",async(req,res)=>{
//     // console.log(req.query)
//     let q = url.parse(req.url, true).query;
//     console.log(q)
//         // let x = await getcc(q.code)

//     const { tokens } = await oauth2Client.getToken(q.code);
//     console.log(tokens.access_token);
// const ticket = await oauth2Client.verifyIdToken({
//   idToken: tokens.id_token,
//   audience: process.env.GoogleClientId,
// });

// const payload = ticket.getPayload();
// console.log(payload);
//         console.log(q)
    
//     res.json({"hmm":"ok??"})
//   })
//   router.get("/google/auth",async(req,res)=>{
//     const link = await getGoogleAuthUrl();
//     // res.json({"link":link})
//     res.redirect(link)
//   })
  return router
}



