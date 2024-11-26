import mongoose from "mongoose";

const userFriendsSchema = new mongoose.Schema({
    user: {
        type: String,
        required: true
    },
    friendsPending: {
        type: Array,
        default: []
    }
});

const UserFriends = mongoose.model('UserFriends', userFriendsSchema);

export default UserFriends; 