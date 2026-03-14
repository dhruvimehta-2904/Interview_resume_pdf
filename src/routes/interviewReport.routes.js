const express = require("express")
const router = express.Router()

const authMiddleware = require("../middleware/authMiddleware")
const interviewController = require("../controller/interview.controller")
const upload = require("../middleware/muter.middleware")

router.post("/",authMiddleware, upload.single("resume") , interviewController.generateInterviewReport)
router.get("/getAll", authMiddleware, interviewController.getAllInterview)
router.get("/getAllById/:id", authMiddleware, interviewController.getAllById)
router.get("/resume/pdf/:id", authMiddleware, interviewController.generateResumePdfController)

module.exports = router