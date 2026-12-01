const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadPath = path.join(__dirname,"..","upload","profile")
const taskPath = path.join(__dirname, "..", "upload", "task");

fs.mkdirSync(uploadPath, { recursive: true });
fs.mkdirSync(taskPath, { recursive: true });

console.log(uploadPath,"uploadPath")

const storage = multer.diskStorage({
    destination:(req,file,cb)=>{
        if (file.fieldname === "profileImage") {
            cb(null, profilePath);
        } else if (file.fieldname === "descriptionPDF") {
            cb(null, taskPath);
        } else {
            cb(new Error("Invalid file field"), false);
        }
    },
    filename:(req,file,cb)=>{
        const extension = path.extname(file.originalname).toLowerCase();
         const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
        // console.log(uniqueName)
        cb(null,uniqueName)
    }
})

const fileFilter = (req,file,cb) =>{

    const extension = path.extname(file.originalname).toLowerCase();

     if (file.fieldname === "profileImage") {
        const allowedExtensions = [".png", ".jpg", ".jpeg"];
        const allowedMimeTypes = ["image/png", "image/jpeg"];

        if (
            allowedExtensions.includes(extension) &&
            allowedMimeTypes.includes(file.mimetype)
        ) {
            return cb(null, true);
        }

        return cb(
            new Error("Only PNG, JPG and JPEG images are allowed"),
            false
        );
    }

    if (file.fieldname === "descriptionPDF") {
        if (
            extension === ".pdf" &&
            file.mimetype === "application/pdf"
        ) {
            return cb(null, true);
        }

        return cb(new Error("Only PDF files are allowed"), false);
    }

    return cb(new Error("Invalid file field"), false);

}

const upload = multer({
    storage:storage,
    fileFilter:fileFilter,
    limits:{
        fileSize : 5 *1024*1024 //5mb
    }
})

module.exports = upload