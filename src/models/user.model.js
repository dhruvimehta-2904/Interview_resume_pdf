const mongoose = require("mongoose")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")

const userSchema = mongoose.Schema({
    username:{
        type:String,
        required:true,
        unique:true
    },
    email:{
        type:String,
        required:[true, "please enter valid format"],
        unique:true
    },
    password:{
        type:String,
        required:true
    },
    refreshToken:{
        type:String,
        // required:true
    }
})

userSchema.pre("save", async function(){
    if(!this.isModified("password")) return
    this.password = await bcrypt.hash(this.password, 10)
})


userSchema.methods.isPasswordCorrect = async function(password){
    return await bcrypt.compare(password, this.password)
}

userSchema.methods.accessToken = async function(){
    return jwt.sign({
        _id:this._id
    }, process.env.ACCESS_TOKEN, {
        expiresIn:process.env.ACCESS_TOKEN_EXPIRY
    })
}

userSchema.methods.refreshTokens = async function(){
    return jwt.sign({
        _id:this._id
    }, process.env.REFRESH_TOKEN, {
        expiresIn:process.env.REFRESH_TOKEN_EXPIRY
    })
}

const User = mongoose.model("User", userSchema)
module.exports = User