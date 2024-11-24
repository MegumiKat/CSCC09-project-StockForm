import mongoose from "mongoose";


const stockSchema = new mongoose.Schema({
    stockCode: {
        type: String,
        required: true,
        unique: true,
        uppercase: true
    },
    stockCompanyName: {
        type: String,
        required: true
    },
    stockCompanyLogo: {
        type: String,
        required: true
    },
    Property:{
        type: String,
        default: "global",
        required: true
    }
});


const Stock = mongoose.model('Stock', stockSchema);
export default Stock;