    const asyncHandler = require("../utils/async-handler");
    const interviewReportModel = require("../models/interviewReport.model")
    const pdfParser = require("pdf-parse")
    const  {generateInterviewreport, generatePdfToHtml, generateResumePdf} = require("../services/ai.service");
    // const {generateInterviewreport} = require("../services/ai.service")
    const ApiResponse = require("../utils/ApiResponse");
    const ApiError = require("../utils/ApiError")
// const { ApiError } = require("@google/genai");

    module.exports.generateInterviewReport = asyncHandler(async(req,res)=>{

        const resumeContent = await (new pdfParser.PDFParse(Uint8Array.from(req.file.buffer))).getText()

        const {selfDescription, jobDescription} = req.body

            const interviewReport = await generateInterviewreport({
                resume:resumeContent.text,
            selfDescription,
            jobDescription
            })
      

        if(!interviewReport){
    throw new Error("AI report generation failed")
}

   
        const interview = await interviewReportModel.create({
            user:req.user.id,
            resume:resumeContent.text,
            selfDescription,
            jobDescription,
        ...interviewReport
            
        })

        res.status(200).json(new ApiResponse(200, interview, "interview report generated successfully"))

    })


    module.exports.getAllInterview = asyncHandler(async(req,res)=>{
        const id = req.user.id
        const getAll = await interviewReportModel.find({user: id})
        .sort({createdAt:-1})
        .select("-resume -jobDescription -selfDescription -technicalQuestionSchema -behaviourQuestionSchema -skillGapSchema -preparationPlan -__v -createdAt")

        if(getAll.length === 0){
            throw new ApiError("not interview report", 400)
        }

        res.status(200).json(new ApiResponse(200, getAll, "all interview report"))
    })

    module.exports.getAllById = asyncHandler(async(req,res)=>{
        const id = req.params.id

        const data = await interviewReportModel.findById(id)
        .select("-resume -jobDescription -selfDescription ")
        if(!data){
            throw new ApiError("no data found", 400)
        }

        res.status(200).json(new ApiResponse(200, data, "data is fetched"))
    })

    module.exports.generateResumePdfController = asyncHandler(async(req,res)=>{
        const id = req.params.id

        const interviewReport = await interviewReportModel.findById(id)
            

        if(!interviewReport){
            throw new ApiError("Not data of this id", 400)
        }

        const {resume, jobDescription, selfDescription} = interviewReport

        const resumePdfBuffer = await generateResumePdf({resume, jobDescription, selfDescription})
// console.log(resumePdfBuffer);

        res.set({
            "Content-Type":"application/pdf",
            "Content-Disposition":`attachment; filename=resume_${id}.pdf`
        })

        // res.status(200).json(new ApiResponse(200, { buffer: resumePdfBuffer }, "resume PDF generated successfully"))

        res.send(resumePdfBuffer)
        console.log(resumePdfBuffer);
        console.log("TYPE:", typeof resumePdfBuffer)
console.log("IS BUFFER:", Buffer.isBuffer(resumePdfBuffer))
console.log("SIZE:", resumePdfBuffer?.length)
        
    })


    // ai se html generate then html to puppeteer and generate pdf



