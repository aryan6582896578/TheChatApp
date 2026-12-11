import { serverListModel,serverChannelListModel,serverRoleListModel } from "../schema/databaseSchema.js"
export default async function createDefaultData(){
  
    try {
        const findDefault = await serverListModel.findOne({serverId:"7326033090969600000"})

        if(findDefault){
            console.log("default server exists \nserverId - 7326033090969600000 \nchannelId - 7326033090969690000");       
        }else{
            console.log("default server does not exists \ntrying to create default server")
            try {//add transaction
                await serverListModel.create({
                    _id: "7326033090969600000",
                    name: "Global Server",
                    serverId:"7326033090969600000",
                    profileURL:"https://res.cloudinary.com/dz9lsudey/image/upload/v1766653403/gklm2fo8ybn1zrysowzs.png",
                    bannerURL:"https://res.cloudinary.com/dz9lsudey/image/upload/v1766653411/oi7wztc39bsfjymmij94.jpg",

                })

                await serverChannelListModel.create({
                    _id: "7326033090969690000",
                    name:"General",
                    channelId:"7326033090969690000",
                    serverId:"7326033090969600000",
                    position:1,
                    isPrivate:false,
                    isViewOnly:false,
                })
                await serverChannelListModel.create({
                    _id: "7326033090969690001",
                    name:"Updates",
                    channelId:"7326033090969690001",
                    serverId:"7326033090969600000",
                    position:1,
                    isPrivate:false,
                    isViewOnly:true,
                })
                await serverChannelListModel.create({
                    _id: "7326033090969690002",
                    name:"hidden?",
                    channelId:"7326033090969690002",
                    serverId:"7326033090969600000",
                    position:1,
                    isPrivate:true,
                    isViewOnly:true,
                })
                await serverRoleListModel.create({
                    _id: "7326033090969600000",
                    serverId: "7326033090969600000",
                    roleId: "7326033090969600000",
                    name:"@everyone",
                    permissions:["SEND_MESSAGE","READ_MESSAGE","VIEW_CHANNEL"],
                })

                console.log("created default server")

            } catch (error) {
                console.log(error,"error in default server creation")
            }
        }
    } catch (error) {
        console.log(error,"error in default data creation")
    }
}
//const serverId = createCustomId().toString()
//let defaultid = (1746662400000n<<22n) | (0n <<17n) | (0n<<12n) | 0n; 
//7326033090969600000