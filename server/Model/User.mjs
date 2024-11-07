import mongoose from "mongoose";

const verificationSchema = new mongoose.Schema({
    code: {
        type: String,
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 600, // Automatically delete this subdocument after 10 minutes (600 seconds)
    },
});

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
})

const UserModel = mongoose.model("user", UserSchema)
// module.exports = UserModel
export default UserModel