import express from "express";
import { signJwt,verifyJwt,createPasswordHash,checkPasswordHash, } from "../database/managedata/authData.js";
import { serverChannelsDataModel, serverDataModel, userDataModel } from "../database/schema/databaseSchema.js";
import { createCustomId } from "../database/managedata/customData.js";
import { getUserProfile } from "../database/managedata.js";
// import  { getGoogleAuthUrl, oauth2Client } from "../auth/googleoauth.js";
// import url from 'url';
// import { google } from 'googleapis';
// import crypto from 'crypto';
const router = express.Router({ mergeParams: true })

export default function auth(app,io,upload,redisClient){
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
            const userData = await getUserProfile(req.userId);
            if(userData){
                const versionDB = userData.version
                const versionJWT = req.version
                if(versionDB===versionJWT){
                    return res.json({
                    status: "userValid",
                    username: userData.username,
                    userprofileurl: userData.userprofileurl,
                    userId:req.userId
                    });
                }else{
                    res.clearCookie("jwtToken");
                    return res.json({ status: "jwtInvalid" });
                }
            }else{
                console.log("error in @me auth ",userData)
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
            try {
                const date = new Date();
                const currentDate = date.toUTCString();
                const userID = createCustomId().toString();
                const defaultServer = "7326033090969600000";
                const hashedhPassword = await createPasswordHash(passwordData);
                const timestamp = Date.now();
                const version = 0;
                
                await userDataModel.create({
                    _id: `${userID}`,
                    username: `${usernameData}`,
                    password: `${hashedhPassword}`,
                    createdDate: `${currentDate}`,
                    userid: `${userID}`,
                    userprofileurl: "https://res.cloudinary.com/dz9lsudey/image/upload/v1759405162/default_pfp_aflbjz.png",
                    lastUpdated:`${timestamp}`,
                    version:version
                });

                await userDataModel.findOneAndUpdate(
                    { userid: `${userID}` },
                    { $push: { servers: `${defaultServer}` } }
                );

                await serverDataModel.findOneAndUpdate(
                    { serverId: `${defaultServer}` },
                    { $push: { members: `${userID}` } }
                );

                await serverChannelsDataModel.findOneAndUpdate(
                    { serverId: `${defaultServer}` },
                    { $push: { members: `${userID}` } }
                );
                const createToken = signJwt(userID,timestamp,version);
                const userCreated = await userDataModel.findOne({
                    userid: `${userID}`,
                });

                console.log(userCreated, "new user created");
                res.cookie("jwtToken",createToken,{
                    maxAge: 15 * 24 * 60 * 60 * 1000,
                    httpOnly:true}
                );

                return res.json({
                    status: "userValid",
                    username: usernameData,
                    userprofileurl: "https://res.cloudinary.com/dz9lsudey/image/upload/v1759405162/default_pfp_aflbjz.png",
                    userId:userID
                });
            } catch (error) {
                res.json({ status: "userExists" });
                console.log(error, "some err in register");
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
                const getUserdata = await userDataModel.findOne({ username: usernameData });
                if (getUserdata) {
                    const userID = getUserdata.userid;
                    const checkHash = await checkPasswordHash(passwordData,getUserdata.password);
                    try {
                        if (getUserdata && checkHash === true) {
                            const timestamp = Date.now();
                            const version = getUserdata.version
                            const setRedisData = await redisClient.hSet(getUserdata.userid,{
                                userprofileurl:getUserdata.userprofileurl,
                                lastUpdated:getUserdata.lastUpdated,
                                username:usernameData
                            })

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
                        console.log("nooo get data")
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



