import { userListModel } from "../schema/databaseSchema.js";

async function getUser(userId){
    const userData = await userListModel.findOne({userId:userId})
    if(userData){
        const userinfo = {
            username:userData.username,
            lastUpdated:userData.lastUpdated,
            userprofileurl:userData.userprofileurl || " ",
            version:userData.version,
        };
        return userinfo;
    }
}
export {getUser}