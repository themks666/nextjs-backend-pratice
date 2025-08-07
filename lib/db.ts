import mongoose from "mongoose";

const MONGOOSE_URL = process.env.MONGODB_URL;

const connect = async ()=>{
  const connectionState = mongoose.connection.readyState
  if (connectionState === 1) {
    console.log("Already connected ");
    return ;
  }else if(connectionState === 2){
    console.log("connecting to database...")
    return;
  }
  try {
    await mongoose.connect(MONGOOSE_URL!, {
      dbName: "restApi",
      bufferCommands: true
    } as mongoose.ConnectOptions)
  } catch (error: any) {
    console.log("error in connecting to database", error);
    throw new Error(error)
    
  }
}


export default connect