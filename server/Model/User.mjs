import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    email: {
        type: String,
        unique: true,
        required: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    userName: {
        type: String,
        default: ""
    },
    account: {
        type: Number,
        default: 5000
    },
})

const UserModel = mongoose.model("user", UserSchema)
// module.exports = UserModel
export default UserModel