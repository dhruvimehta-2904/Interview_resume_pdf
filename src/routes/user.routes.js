const express = require("express")
const router = express.Router()

const userController = require("../controller/user.controller")
const authMiddleware = require("../middleware/authMiddleware")

router.post("/register", userController.registerUser)
router.post("/login", userController.loginUser)
router.get("/logout", userController.logout)
router.get("/get-me", authMiddleware, userController.getData)

module.exports = router