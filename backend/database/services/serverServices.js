import { serverChannelListModel, serverMemberListModel } from "../schema/databaseSchema.js";

async function getServerData(serverId,userId){
    const serverData = await serverMemberListModel.findOne({serverId:serverId,userId:userId}).select("userId").populate("serverId","name bannerURL isDeleted").populate("roles","name permissions").lean();
    return serverData;
}

async function getServerChannelList(serverId,isPrivate) {
    const channelList = await serverChannelListModel.find({serverId:serverId,isPrivate:isPrivate}).select("channelId name").lean();
    return channelList;
}
async function getServerChannel(serverId,isPrivate,channelId) {
    const channelList = await serverChannelListModel.find({serverId:serverId,isPrivate:isPrivate,channelId:channelId}).select("channelId name").lean();
    return channelList;
}

export{getServerData,getServerChannelList,getServerChannel}