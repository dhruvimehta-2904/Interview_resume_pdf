const mongoose = require("mongoose")

const blacklistModel = mongoose.Schema({
    accessToken:{
        type:String,
        required:[true, "token is required to added the blacklist"]
    },
     refreshTokens:{
        type:String,
        required:[true, "token is required to added the blacklist"]
    }
}, {timestamps:true})


const Blacklist = mongoose.model("Blacklist", blacklistModel)
module.exports = Blacklist
