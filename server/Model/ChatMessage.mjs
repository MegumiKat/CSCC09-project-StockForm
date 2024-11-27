import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    sender: {
        type: String,
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
    isRead: {
        type: Boolean,
        default: false,
    },
});

const chatSchema = new mongoose.Schema({
    users: {
        type: [String],
        validate: [array => array.length === 2, "Chat must include exactly 2 users."],
        required: true,
    },
    messages: {
        type: [messageSchema],
        default: [],
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const Chat = mongoose.model("Chat", chatSchema);

export default Chat;
