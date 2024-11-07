import mongoose from "mongoose";

const verificationSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
    },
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

const VerificationModel = mongoose.model("verification", verificationSchema);
export default VerificationModel;