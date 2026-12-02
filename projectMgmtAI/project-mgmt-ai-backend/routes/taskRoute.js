const express = require("express");
const { auth, admin, adminOrManager } = require("../middlware/auth");
const upload = require("../middlware/multer");
const { createTask, getAllTask, myTasks, getTaskByID, updateTask, 
    deleteTask, statusUpdate, commentToTask, getTasksByProject} = require("../controllers/taskController");

const router = express.Router();

router.post("/", auth, adminOrManager,(req, res, next) => {
        console.log("Before Multer:", req.headers["content-type"]);
        next();
    },
    upload.single("descriptionPDF"),
    (req, res, next) => {
        console.log("After Multer:", req.file);
        next();
    }, createTask);
router.get("/getAllTask", auth, admin, getAllTask);
router.get("/myTasks", auth, myTasks);
router.get("/getTaskByID/:id", auth, getTaskByID);
router.put("/updateTask/:id", auth, upload.single("descriptionPDF"), updateTask);
router.delete("/deleteTask/:id", auth, deleteTask);
router.patch("/statusUpdate/:id", auth, statusUpdate);
router.post("/commentToTask/:id", auth, commentToTask);
router.get("/getTasksByProject/:projectID", auth, getTasksByProject);

module.exports = router;