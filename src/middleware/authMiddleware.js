const { loginUser } = require("../controller/user.controller")
const User = require("../models/user.model")
const ApiError = require("../utils/ApiError")
const jwt = require("jsonwebtoken")
const Blacklist = require("../models/blacklist.model")

const authMiddleware = async(req,res,next)=>{
    try {
        let token

        if(req.cookies.accessToken){
            token = req.cookies.accessToken
        }else if(req.headers.authorization?.startsWith("Bearer ")){
            token = req.headers.authorization.split(" ")[1]
        }

        if(!token){
            throw new ApiError("not token provided", 400)
        }

        const Tokenblacklist = await Blacklist.findOne({accessToken:token})

        if(Tokenblacklist)
        {
            throw new ApiError("token is balcklisted", 400)
        }

        const decoded = jwt.verify(token, process.env.ACCESS_TOKEN)
        const user = await User.findById(decoded._id).select("-password -refreshToken")
        req.user = user
        next()


    } catch (error) {
        console.log(error);
        res.status(400).json({message:error.message})
        
    }
}

module.exports =authMiddleware