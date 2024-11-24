import mongoose from "mongoose";

const StockForUsersSchema = new mongoose.Schema({
    stockCode: {
        type: String,
        required: true,
        unique: true,
        uppercase: true
    },
    user: {
        type: String,
        ref: 'User',
        required: true
    },
    totalCost: {
        type: Number,
        required: true
    },
    volume: {
        type: Number,
        required: true
    }
});


const StockForUsers = mongoose.model('StockForUsers', StockForUsersSchema);
export default StockForUsers;