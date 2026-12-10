import { mongoose} from "mongoose";
async function dbApp() {
  try {
    const uri = `mongodb+srv://${process.env.MongoUsername}:${process.env.MongoPassword}@thechatappmongodbs27.aebqvnn.mongodb.net/?appName=TheChatAppMongoDBS27&compressors=zlib`
    await mongoose.connect(uri).then(() => {
        console.log("connected to mongodb");
      })
  } catch (error) {
    console.log("mongodb connection ",error);
  }
}
export { dbApp };
