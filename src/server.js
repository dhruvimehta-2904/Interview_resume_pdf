const app = require("./app")

const port = process.env.PORT

// const {resume, jobDescriptin, selfDescription} = require("./services/temp")
// const {generateInterviewreport} = require("./services/ai.service")

// generateInterviewreport({resume, jobDescriptin, selfDescription})



app.listen(process.env.PORT, ()=>{
    console.log(`http://localhost:${port}`);
    
})