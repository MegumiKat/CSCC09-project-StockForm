import mongoose from "mongoose";

const generateRandomAvatar = () => {
    const seed = Math.random().toString(36).substring(2, 8);
    return `https://api.dicebear.com/5.x/avataaars/svg?seed=${seed}`;
};

const UserSchema = new mongoose.Schema({
    email: {
        type: String,
        unique: true,
        required: true,
        trim: true
    },
    githubId: {
        type: String,
        unique: true,
        sparse: true,
    },

    password: {
        type: String,
        required: function () {return !this.githubId;},
    },


    userName: {
        type: String,
        default: ""
    },
    account: {
        type: Number,
        default: 5000
    },
    avatar: {
        type: String,
        default: generateRandomAvatar
    },
    status: {
        type: String,
        default: "offline"
    }
});

const UserModel = mongoose.model("user", UserSchema);

export default UserModel;