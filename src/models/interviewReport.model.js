const mongoose = require("mongoose")

const technicalQuestionSchema = mongoose.Schema({
    question:{
        type:String,
        required:[true, "technical question required"]
    },
    intension:{
        type:String,
        required:[true, "intension is required"]
    },
    answer:{
        type:String,
        required:[true, "answer is required"]
    }
}, {_id:false})

const behaviourQuestionSchema = mongoose.Schema({
    question:{
        type:String,
        required:[true, "technical question required"]
    },
    intension:{
        type:String,
        required:[true, "intension is required"]
    },
    answer:{
        type:String,
        required:[true, "answer is required"]
    }
}, {_id:false})

const skillGapSchema = mongoose.Schema({
    skill:{
        type:String,
        required:[true, "skill is required"]
    },
    severity:{
        type:String,
        enum:["low", "medium", "high"],
        required:[true, "severity is required"]
    }
}, {_id:false})

const preparationPlanSchema = mongoose.Schema({
     day:{
        type:Number,
        required:[true, "day is required"]
    },
    focus:{
        type:String,
        required:[true, "focus is required"]
    },
    tasks:[{
        type:String,
        required:[true, "Task is required"]
    }],
}, {_id:false})


const interviewReportSchema = mongoose.Schema({
    jobDescription:{
        type:String,
        required:true
    },
    resume:{
        type:String
    },
    selfDescription:{
        type:String
    },

    matchScore:{
        type:Number,
        min:0,
        max:100
    },

    technicalQuestionSchema : [technicalQuestionSchema],
    behaviourQuestionSchema:[behaviourQuestionSchema],
    skillGapSchema:[skillGapSchema],
    preparationPlan:[preparationPlanSchema],

    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    title:{
        type:String,
        required:[true, "job title is required"]
    }
}, {timestamps:true})

const interviewReportModel = mongoose.model("interviewReportModel", interviewReportSchema)
module.exports =interviewReportModel


