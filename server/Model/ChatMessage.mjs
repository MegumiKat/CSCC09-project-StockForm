import mongoose from "mongoose";

const chatMessageSchema = new mongoose.Schema({
    recipient: {
        type: String,
        required: true
    },
    sender: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        required: true
    }
});

const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);

export default ChatMessage;