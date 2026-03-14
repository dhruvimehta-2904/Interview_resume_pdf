const multer = require("multer")

// const storage = multer.diskStorage({
//     destination: function(req,file,cb){
//         cb(null, "uploads/")
//     },
//     filename:function(req,file,cb){
//         const uniquesuffix = Date.now() + '-'+ Math.round(Math.random() * 1E9)
//         cb(null, file.fieldname + '-' + uniquesuffix)
//     }
// })

// const fileFilter = (req, file, cb) => {
//     if (file.mimetype === "application/pdf") {
//         cb(null, true)
//     } else {
//         cb(new Error("Only PDF files are allowed"), false)
//     }
// }

// const upload = multer({storage:storage, fileFilter:fileFilter})

const upload= multer({
    storage:multer.memoryStorage(),
    limits:{
        fileSize: 3*1024*1024
    }
})

module.exports = upload