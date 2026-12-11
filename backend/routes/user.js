import express from "express";
import {signJwt,verifyJwt,createPasswordHash,checkPasswordHash,} from "../database/managedata/authData.js";
import { createCustomId } from "../database/managedata/customData.js";
import uploadImage from "../database/managedata/imageData.js";
import { getUserServerList } from "../database/services/userServices.js";
const router = express.Router({ mergeParams: true });

export default function user(io, upload, redisClient) {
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

  router.get("/serverList", checkJwt, async (req, res) => {
    if (req.validUser) {
      const serverList = await getUserServerList(req.userId);
      if(serverList){
        res.json(serverList)
      }else{
        res.json(null)
      }

    } else {
      res.json({ status: "userInvalid" });
    }
  });

  // router.post("/createServer", checkJwt, async (req, res) => {
  //   const serverName = req.body.serverName;
  //   if (req.validUser && serverName) {
  //     try {
  //       const date = new Date();
  //       const currentDate = date.toUTCString();
  //       const serverId = createCustomId();
  //       const userId = await req.userId;

  //       await serverDataModel.create({
  //         _id: `${serverId}`,
  //         name: `${serverName}`,
  //         createdDate: `${currentDate}`,
  //         ownerId: `${userId}`,
  //         serverId: `${serverId}`,
  //         isDeleted: false,
  //       });

  //       const channelId = createCustomId();

  //       await serverChannelsDataModel.create({
  //         _id: `${channelId}`,
  //         name: "General",
  //         createdDate: `${currentDate}`,
  //         channelId: `${channelId}`,
  //         serverId: `${serverId}`,
  //         isDeleted: false,
  //       });

  //       await serverDataModel.findOneAndUpdate(
  //         { serverId: `${serverId}` },
  //         { $push: { channels: `${channelId}` } },
  //       );

  //       await userDataModel.findOneAndUpdate(
  //         { userid: `${userId}` },
  //         { $push: { servers: `${serverId}` } },
  //       );

  //       await serverDataModel.findOneAndUpdate(
  //         { serverId: `${serverId}` },
  //         { $push: { members: `${userId}` } },
  //       );
  //       await serverDataModel.findOneAndUpdate(
  //         { serverId: `${serverId}` },
  //         { $push: { admins: `${userId}` } },
  //       );

  //       await serverChannelsDataModel.findOneAndUpdate(
  //         { channelId: `${channelId}` },
  //         { $push: { members: `${userId}` } },
  //       );
  //       const updateData = { type: "ServerListComponent" };
  //       io.to(`${req.userId}`).emit(`${req.userId}`, updateData);
  //       res.json({ status: "CreatedServer", serverId: `${serverId}` });
  //     } catch (error) {
  //       console.log(error, "error in creating server ");
  //     }
  //   }
  // });

  // router.get("/serverList", checkJwt, async (req, res) => {
  //   if (req.validUser) {
  //     const userDataSevers = await userDataSeverList(req.username);

  //     res.json({ serverList: userDataSevers, username: req.username });
  //   }
  // });

  // router.post("/joinServer", checkJwt, async (req, res) => {
  //   if (req.validUser) {
  //     const serverInviteCodeJoin = req.body.serverInviteCode;
  //     try {
  //       const serverInviteCode = await inviteDataModel.findOne({
  //         inviteCode: `${serverInviteCodeJoin}`,
  //       });
  //       if (serverInviteCode) {
  //         const getUserid = req.userId;

  //         const userInServerCheck = await userDataModel.findOne({
  //           userid: `${getUserid}`,
  //         });

  //         if (userInServerCheck.servers.includes(serverInviteCode.serverId)) {
  //           res.json({
  //             status: "alreadyJoined",
  //             serverId: `${serverInviteCode.serverId}`,
  //           });
  //         } else {
  //           const channelList = await serverDataModel.findOne({
  //             serverId: serverInviteCode.serverId,
  //           });
  //           await userDataModel.findOneAndUpdate(
  //             { userid: `${getUserid}` },
  //             { $push: { servers: `${serverInviteCode.serverId}` } },
  //           );
  //           await serverDataModel.findOneAndUpdate(
  //             { serverId: `${serverInviteCode.serverId}` },
  //             { $push: { members: `${getUserid}` } },
  //           );
  //           const channelListId = channelList.channels;
  //           channelListId.map(async (x) => {
  //             await serverChannelsDataModel.findOneAndUpdate(
  //               { channelId: `${x}` },
  //               { $push: { members: `${getUserid}` } },
  //             );
  //           });
  //           const updateData = { type: "ServerListComponent" };
  //           io.to(`${req.userId}`).emit(`${req.userId}`, updateData);
  //           const updateData01 = {
  //             type: "MainChatPage",
  //             refresh: "serverMemberList",
  //           };
  //           io.to(`${serverInviteCode.serverId}`).emit(
  //             `${serverInviteCode.serverId}`,
  //             updateData01,
  //           );
  //           res.json({
  //             status: "ServerJoined",
  //             serverId: `${serverInviteCode.serverId}`,
  //           });
  //         }
  //       } else {
  //         res.json({ status: "invalidCode" });
  //       }
  //     } catch (error) {
  //       console.log(error, "error in joining server ");
  //     }
  //   }
  // });

  // router.post("/updateProfilePicture", checkJwt, async (req, res) => {
  //   async function runMiddleware(req, res, fn) {
  //     return new Promise((resolve, reject) => {
  //       fn(req, res, (result) => {
  //         if (result instanceof Error) {
  //           return reject(result);
  //         }
  //         return resolve(result);
  //       });
  //     });
  //   }
  //   if (req.validUser) {
  //     const myUploadMiddleware = upload.single("img");
  //     try {
  //       await runMiddleware(req, res, myUploadMiddleware);
  //       const b64 = Buffer.from(req.file.buffer).toString("base64");
  //       let dataURI = "data:" + req.file.mimetype + ";base64," + b64;
  //       const cldRes = await uploadImage(dataURI);
  //       console.log(cldRes);
  //       await userDataModel.findOneAndUpdate(
  //         {
  //           userid: `${req.userId}`,
  //         },
  //         {
  //           userprofileurl: `${cldRes.url}`,
  //         },
  //       );
  //       let redisData = await redisClient.hGetAll(req.userId);
  //       const setRedisData = await redisClient.hSet(req.userId, {
  //         userprofileurl: cldRes.url,
  //         lastUpdated: redisData.lastUpdated,
  //         username: redisData.username,
  //       });
  //       console.log("pfp updated", redisData);
  //       const updateData = { type: "UserProfileComponent" };
  //       io.to(`${req.userId}`).emit(`${req.userId}`, updateData);
  //       res.json({ status: "updated" });
  //     } catch (error) {
  //       console.log(error);
  //       res.send({
  //         message: error.message,
  //       });
  //     }
  //   }
  // });

  // router.put("/updateUsername", checkJwt, async (req, res) => {
  //   const newUsername = req.body.newUsername;
  //   if (req.validUser && newUsername) {
  //     if (newUsername.length < 4) {
  //       res.json({ status: "usernameLimitMin" });
  //     } else if (newUsername.length > 15) {
  //       res.json({ status: "usernameLimitMax" });
  //     } else {
  //       try {
  //         const updateUsername = await userDataModel.findOneAndUpdate(
  //           { username: req.username },
  //           { username: newUsername },
  //         );
  //         let redisData = await redisClient.hGetAll(req.userId);
  //         const setRedisData = await redisClient.hSet(req.userId, {
  //           userprofileurl: redisData.userprofileurl,
  //           lastUpdated: redisData.lastUpdated,
  //           username: newUsername,
  //         });
  //         const updateData = { type: "UserProfileComponent" };
  //         io.to(`${req.userId}`).emit(`${req.userId}`, updateData);
  //         res.send({ status: "usernameUpdated" });
  //       } catch (error) {
  //         console.log(error, "err username exists");
  //         res.send({ status: "usernameExists" });
  //       }
  //     }
  //     console.log(
  //       "Trying to change username from:",
  //       req.username,
  //       "to",
  //       newUsername,
  //     );
  //   }
  // });

  return router;
}
