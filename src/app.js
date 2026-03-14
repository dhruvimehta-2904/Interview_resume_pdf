
const express = require("express")
const app = express()

const dotenv = require("dotenv")
dotenv.config()

const connectDB = require("./db/db")
connectDB()

const cookieParser = require("cookie-parser")
const userRoutes = require("./routes/user.routes")
const interviewRoutes = require("./routes/interviewReport.routes")

app.use(cookieParser())
app.use(express.json())
app.use(express.urlencoded({extended:false}))
app.use("/api/v1", userRoutes)
app.use("/interview", interviewRoutes)

module.exports = app