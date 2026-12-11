import { serverMemberListModel, userListModel } from "../schema/databaseSchema.js";

async function getUser(userId){
    const userData = await userListModel.findOne({userId:userId})
    if(userData){
        const userinfo = {
            status:"userValid",
            username:userData.username,
            profileURL:userData.profileURL || " ",
            version:userData.version,
            userId:userId
        };
        return userinfo;
    }
}
async function getUserServerList(userId){
    const userServerList = await serverMemberListModel.find({userId}).populate('serverId'); //.explain("executionStats")
    // console.log(userServerList);
    return userServerList
    
}
export {getUser,getUserServerList}