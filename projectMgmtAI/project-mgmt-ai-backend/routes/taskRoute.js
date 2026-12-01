const express = require("express");
const { auth, admin, adminOrManager } = require("../middlware/auth");
const upload = require("../middlware/multer");
const { createTask, getAllTask, myTasks, getTaskByID, updateTask, deleteTask, statusUpdate, commentToTask } = require("../controllers/taskController");

const router = express.Router();

router.post("/", auth, adminOrManager, upload.single("descriptionPDF"), createTask);
router.get("/getAllTask", auth, admin, getAllTask);
router.get("/myTasks", auth, myTasks);
router.get("/getTaskByID/:id", auth, getTaskByID);
router.put("/updateTask/:id", auth, upload.single("descriptionPDF"), updateTask);
router.delete("/deleteTask/:id", auth, deleteTask);
router.patch("/statusUpdate/:id", auth, statusUpdate);
router.post("/commentToTask/:id", auth, commentToTask);

module.exports = router;