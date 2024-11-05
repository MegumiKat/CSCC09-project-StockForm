const mongoose = require('mongoose')

const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: true,
        required: true,
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    preferName: {
        type: String,
        default: ""
    }
})

const UserModel = mongoose.model("user", UserSchema)
module.exports = UserModel