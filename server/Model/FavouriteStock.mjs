import mongoose from "mongoose";

const favouriteStockSchema = new mongoose.Schema({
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
    subscriptionUsers: { // Renamed to plural for clarity
        type: [String], // Define as an array of strings
        required: true,
        default: [] // Default to an empty array
    },
});

const FavouriteStock = mongoose.model('FavouriteStock', favouriteStockSchema);
export default FavouriteStock;
