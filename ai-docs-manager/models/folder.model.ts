import mongoose from 'mongoose';
interface IFolder{
name:string,
userId:mongoose.Types.ObjectId;
}
const folderSchema=new mongoose.Schema(
    {
        name:{type:String,required:true},
        userId:{type:mongoose.Schema.Types.ObjectId,ref:"User"},
    },
    {timestamps:true}
);
export default mongoose.models.folder || mongoose.model("Folder",folderSchema);