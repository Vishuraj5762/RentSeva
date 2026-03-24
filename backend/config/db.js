import mongoose from "mongoose"

const connectDb=async()=>{
    try {
        await mongoose.connect(process.env.MONGODBURL)
        console.log("db connected")
    } catch (error) {
        console.log("db connection error");
        
    }
}

export default connectDb