const Blacklist = require("../models/blacklist.model")
const User = require("../models/user.model")
const ApiError = require("../utils/ApiError")
const ApiResponse = require("../utils/ApiResponse")
const asyncHandler = require("../utils/async-handler")
const bcrypt = require("bcrypt")

module.exports.registerUser = asyncHandler(async(req,res)=>{
    const {username, email, password} = req.body

    if(!username || !email || !password){
        throw new ApiError("All fields are required", 404)
    }

    const alreadyRegister = await User.findOne(
        {$or:[{username}, {email}]}
    )

    if(alreadyRegister){
        throw new ApiError("user alredy register", 400)
    }

    

    const user = await User.create({
        username, email, password,  
    })

    const accessToken = await user.accessToken()
    const refreshTokens = await user.refreshTokens()

    user.refreshTokens = refreshTokens
    await user.save({validateBeforeSave:false})

    res.cookie("accessToken", accessToken,{
        httpOnly:true,
        secure:true
    })

     res.cookie("refreshTokens", refreshTokens,{
        httpOnly:true,
        secure:true
    })

    const createdUser = await User.findById(user._id).select("-password -refreshToken")

    res.status(201).json(new ApiResponse(201, {createdUser, accessToken}, "inserted sucessfully"))

})


module.exports.loginUser = asyncHandler(async(req,res)=>{
     const {username, email, password} = req.body

     const user = await User.findOne({
        $or:[{username}, {email}]
     })

     if(!user){
        throw new ApiError("not user found", 400)
     }

     const isMatchPassword = await user.isPasswordCorrect(password)
     if(!isMatchPassword){
        throw new ApiError("password not match", 400)
     }

    const accessToken = await user.accessToken()
    const refreshTokens = await user.refreshTokens()

    user.refreshTokens = refreshTokens
    await user.save({validateBeforeSave:false})

    res.cookie("accessToken", accessToken,{
        httpOnly:true,
        secure:true
    })

     res.cookie("refreshTokens", refreshTokens,{
        httpOnly:true,
        secure:true
    })

    const loggedUser = await User.findById(user._id).select("-password -refreshToken")

    res.status(200).json(new ApiResponse(200, {loggedUser, accessToken}, "login sucessfully"))

     
})

module.exports.logout = asyncHandler(async(req,res)=>{
    const accessToken = req.cookies.accessToken
    const refreshTokens = req.cookies.refreshTokens

    if(accessToken || refreshTokens){
        await Blacklist.create({accessToken, refreshTokens })
    }

    res.clearCookie("accessToken")
    res.clearCookie("refreshTokens")

    res.status(200).json({message:"user logout sucessfully"})
})

module.exports.getData = asyncHandler(async(req,res)=>{
    
    const user = await User.findById(req.user._id)

    if(!user){
        throw new ApiError("user not found", 400)
    }

    res.status(200).json(new ApiResponse(200, user, "fetched by id"))

})