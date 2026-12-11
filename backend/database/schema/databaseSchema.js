import { mongoose, Schema } from "mongoose";

const userListSchema =  new Schema({
    _id:{type:String,required:true},
    username:{type:String,required: true,unique: true},
    password:{type:String,required: true},
    userId:{type:String,required:true},
    profileURL:{type:String},
    version:{type:Number,required:true}
},{ timestamps: true });
userListSchema.index({userId:1},{unique:true});
const userListModel = mongoose.model("userList", userListSchema);

const serverListSchema = new Schema({
    _id:{type:String,required:true},
    name:{type:String,required: true},
    ownerId:{type:String},
    serverId:{type:String,required:true},
    profileURL:{type:String},
    bannerURL:{type:String},
    isDeleted:{type:Boolean,default:false}
},{ timestamps: true });
serverListSchema.index({serverId:1});
const serverListModel = mongoose.model("serverList", serverListSchema);

const serverChannelListSchema = mongoose.Schema({
    _id:{type:String,required:true},
    name:{type:String,required: true},
    channelId:{type:String,required:true},
    serverId:{type:String,required: true},
    position:{type:Number,required:true},
    isPrivate:{type:Boolean,required:true},
    isViewOnly:{type:Boolean,required:true}
    },{ timestamps: true });
serverChannelListSchema.index({serverId:1,position:1});    
const serverChannelListModel = mongoose.model("serverChannelList", serverChannelListSchema);

const serverMemberListSchema = new Schema({
    _id:{type:String},
    serverId:{type: String,ref:"serverList",required: true},
    userId:{type:String,required:true},
    roles: [{type: String,ref: "serverRoleList"}]
},{timestamps:true});
serverMemberListSchema.index({userId:1});
const serverMemberListModel = mongoose.model("serverMemberList",serverMemberListSchema);

const serverRoleListSchema = new Schema({
    _id:{type:String,required:true},
    serverId:{type: String,ref:"serverList",required: true},
    roleId:{type:String,required:true},
    name:{type:String,required:true},
    permissions:[{type:String}]
});
serverRoleListSchema.index({serverId:1});
const serverRoleListModel = mongoose.model("serverRoleList",serverRoleListSchema);

const inviteData = mongoose.Schema({
    _id: {type:String,required: true},
    serverId:{type:String,required: true},
    inviteCode:{type:String,required: true},
    createdDate: { type:String,required: true },
   },{ timestamps: true });
const inviteDataModel = mongoose.model("inviteData", inviteData);

const messageData = mongoose.Schema({
    _id: {type:String,required: true},
    serverId: {type:String,required: true},
    channelId: {type:String,required: true},
    userId: {type:String,required: true},
    displayDate:{type:String,required: true},
    message:{type:String,required: true},
    // username:{type:String,required: true},
},{ timestamps: true })
const messageDataModel = mongoose.model("messageData", messageData);


export { userListModel,serverListModel,serverMemberListModel,serverChannelListModel,serverRoleListModel,inviteDataModel,messageDataModel };
