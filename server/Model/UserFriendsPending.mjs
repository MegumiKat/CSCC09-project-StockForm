import mongoose from "mongoose";

const userFriendsPendingSchema = new mongoose.Schema({
    user: {
        type: String, // Username
        required: true,
        unique: true // Ensure one document per user
    },
    pendingRequests: [{
        from: {
            type: String, // Username of the requester
            required: true
        },
        status: {
            type: String,
            enum: ['pending', 'accepted', 'rejected'],
            default: 'pending'
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    }]
});

const UserFriendsPending = mongoose.model('UserFriendsPending', userFriendsPendingSchema);

export default UserFriendsPending;
