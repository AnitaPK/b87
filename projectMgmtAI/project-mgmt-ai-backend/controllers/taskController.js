const Task = require("../models/taskModel");
const Project = require("../models/projectModel");
const mongoose = require("mongoose");

async function validateAssignedMembers(projectID, members) {
    if (typeof members === "string") {
    members = JSON.parse(members);
    console.log("INVALIDATE members", typeof members)
}

    if (!Array.isArray(members)) {
        return {
            valid: false,
            msg: "Assigned users must be an array"
        };
    }

    const project = await Project.findById(projectID);

    if (!project) {
        return {
            valid: false,
            msg: "Project not found"
        };
    }

    const projectMemberIDs = project.members.map(
        (member) => String(member)
    );

    const invalidMembers = members.some(
        (userID) => !projectMemberIDs.includes(String(userID))
    );

    if (invalidMembers) {
        return {
            valid: false,
            msg: "You can assign tasks only to project members"
        };
    }

    return {
        valid: true,
        project
    };
}

async function createTask(req, res) {
    console.log("********")
    try {
        let {
            title,
            description,
            startDate,
            endDate,
            priority,
            projectID,
            members
        } = req.body;

        if (
            !title ||
            !description ||
            !startDate ||
            !endDate ||
            !projectID
        ) {
            return res.status(400).send({
                msg: "Required fields are missing",
                success: false
            });
        }
        console.log("1")
        if (!mongoose.Types.ObjectId.isValid(projectID)) {
            return res.status(400).send({
                msg: "Invalid project ID",
                success: false
            });
        }
        console.log("2")

        if (new Date(startDate) > new Date(endDate)) {
            return res.status(400).send({
                msg: "End date must be after start date",
                success: false
            });
        }
        console.log("3")
  members = req.body.members || [];

 if (typeof members === "string") {
        members = JSON.parse(members);
    }    
        console.log("4")

const validation = await validateAssignedMembers(projectID, members);

if (!validation.valid) {
    return res.status(400).send({
        msg: validation.msg,
        success: false
    });
}
        console.log("5")

        const project = validation.project;
        console.log(project,"project")
        if (
            req.user.role !== "admin" &&
            String(project.createdBy) !== req.user.id
        ) {
            return res.status(403).send({
                msg: "You can create tasks only in your projects",
                success: false
            });
        }

        const descriptionPDF = req.file
            ? `upload/task/${req.file.filename}`
            : "";
            console.log("descriptionPDF",descriptionPDF)
            console.log(req.file)
            console.log("-------6------------------------------------")
    console.log("After 6------------ members", typeof members)

        console.log({
            title,
            description,
            startDate,
            endDate,
            priority: priority || "medium",
            projectID,
            members: members || [],
            descriptionPDF,
            createdBy: req.user.id,
            updatedBy: req.user.id
        })
        const task = await Task.create({
            title,
            description,
            startDate,
            endDate,
            priority: priority || "medium",
            projectID,
            members: members || [],
            descriptionPDF,
            createdBy: req.user.id,
            updatedBy: req.user.id
        });
        console.log(task,"77777task")
        res.status(201).send({
            msg: "Task created successfully",
            success: true,
            task
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}

async function getAllTask(req, res) {
    try {
        const tasks = await Task.find()
            .populate("projectID", "title")
            .populate("members", "name email")
            .populate("createdBy", "name email")
            .populate("updatedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).send({
            tasks,
            success: true
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}
async function myTasks(req, res) {
    try {
        const tasks = await Task.find({
            members: req.user.id
        })
            .populate("projectID", "title")
            .populate("members", "name email")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).send({
            tasks,
            success: true
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}
async function getTaskByID(req, res) {
    try {
        const taskID = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(taskID)) {
            return res.status(400).send({
                msg: "Invalid task ID",
                success: false
            });
        }

        const task = await Task.findById(taskID)
            .populate("projectID", "title")
            .populate("members", "name email")
            .populate("createdBy", "name email")
            .populate("updatedBy", "name email")
            .populate("comments.commentedBy", "name email");

        if (!task) {
            return res.status(404).send({
                msg: "Task not found",
                success: false
            });
        }

        const isAdmin = req.user.role === "admin";
        const isCreator = String(task.createdBy._id) === req.user.id;

        const isAssigned = task.members.some(
            (user) => String(user._id) === req.user.id
        );

        if (!isAdmin && !isCreator && !isAssigned) {
            return res.status(403).send({
                msg: "You are not authorized to view this task",
                success: false
            });
        }

        res.status(200).send({
            task,
            success: true
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}
async function updateTask(req, res) {
    try {
        const taskID = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(taskID)) {
            return res.status(400).send({
                msg: "Invalid task ID",
                success: false
            });
        }

        const task = await Task.findById(taskID);

        if (!task) {
            return res.status(404).send({
                msg: "Task not found",
                success: false
            });
        }

        const isAdmin = req.user.role === "admin";
        const isCreator = String(task.createdBy) === req.user.id;

        if (!isAdmin && !isCreator) {
            return res.status(403).send({
                msg: "You are not authorized to update this task",
                success: false
            });
        }

        const {
            title,
            description,
            startDate,
            endDate,
            priority,
            projectID,
            members
        } = req.body;

        const updatedProjectID = projectID || String(task.projectID);

        const updatedMembers = members !== undefined
            ? parsemembers(members)
            : task.members.map((member) => String(member));

        if (!updatedMembers) {
            return res.status(400).send({
                msg: "Invalid assigned users",
                success: false
            });
        }

        if (!mongoose.Types.ObjectId.isValid(updatedProjectID)) {
            return res.status(400).send({
                msg: "Invalid project ID",
                success: false
            });
        }

        const validation = await validateAssignedMembers(
            updatedProjectID,
            updatedMembers
        );

        if (!validation.valid) {
            return res.status(400).send({
                msg: validation.msg,
                success: false
            });
        }

        const updatedStartDate = startDate || task.startDate;
        const updatedEndDate = endDate || task.endDate;

        if (new Date(updatedStartDate) > new Date(updatedEndDate)) {
            return res.status(400).send({
                msg: "End date must be after start date",
                success: false
            });
        }

        if (title !== undefined) task.title = title;
        if (description !== undefined) task.description = description;
        if (startDate !== undefined) task.startDate = startDate;
        if (endDate !== undefined) task.endDate = endDate;
        if (priority !== undefined) task.priority = priority;

        task.projectID = updatedProjectID;
        task.members = updatedMembers;

        if (req.file) {
            task.descriptionPDF = `upload/task/${req.file.filename}`;
        }

        task.updatedBy = req.user.id;

        await task.save();

        res.status(200).send({
            msg: "Task updated successfully",
            success: true,
            task
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}
async function deleteTask(req, res) {
    try {
        const taskID = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(taskID)) {
            return res.status(400).send({
                msg: "Invalid task ID",
                success: false
            });
        }

        const task = await Task.findById(taskID);

        if (!task) {
            return res.status(404).send({
                msg: "Task not found",
                success: false
            });
        }

        const isAdmin = req.user.role === "admin";
        const isCreator = String(task.createdBy) === req.user.id;

        if (!isAdmin && !isCreator) {
            return res.status(403).send({
                msg: "You are not authorized to delete this task",
                success: false
            });
        }

        await Task.findByIdAndDelete(taskID);

        res.status(200).send({
            msg: "Task deleted successfully",
            success: true
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}
async function statusUpdate(req, res) {
    try {
        const taskID = req.params.id;
        const { status } = req.body;

        const allowedStatus = [
            "pending",
            "in-progress",
            "completed"
        ];

        if (!mongoose.Types.ObjectId.isValid(taskID)) {
            return res.status(400).send({
                msg: "Invalid task ID",
                success: false
            });
        }

        if (!allowedStatus.includes(status)) {
            return res.status(400).send({
                msg: "Invalid task status",
                success: false
            });
        }

        const task = await Task.findById(taskID);

        if (!task) {
            return res.status(404).send({
                msg: "Task not found",
                success: false
            });
        }

        const isAdmin = req.user.role === "admin";
        const isCreator = String(task.createdBy) === req.user.id;

        const isAssigned = task.members.some(
            (member) => String(member) === req.user.id
        );

        if (!isAdmin && !isCreator && !isAssigned) {
            return res.status(403).send({
                msg: "You are not authorized to update this task",
                success: false
            });
        }

        task.status = status;
        task.updatedBy = req.user.id;

        await task.save();

        res.status(200).send({
            msg: "Task status updated successfully",
            success: true,
            task
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}
async function commentToTask(req, res) {
    try {
        const taskID = req.params.id;
        const { comment } = req.body;

        if (!mongoose.Types.ObjectId.isValid(taskID)) {
            return res.status(400).send({
                msg: "Invalid task ID",
                success: false
            });
        }

        if (!comment || !comment.trim()) {
            return res.status(400).send({
                msg: "Comment is required",
                success: false
            });
        }

        const task = await Task.findById(taskID);

        if (!task) {
            return res.status(404).send({
                msg: "Task not found",
                success: false
            });
        }

        const isAdmin = req.user.role === "admin";
        const isCreator = String(task.createdBy) === req.user.id;

        const isAssigned = task.members.some(
            (member) => String(member) === req.user.id
        );

        if (!isAdmin && !isCreator && !isAssigned) {
            return res.status(403).send({
                msg: "You are not authorized to comment on this task",
                success: false
            });
        }

        task.comments.push({
            comment: comment.trim(),
            commentedBy: req.user.id
        });

        task.updatedBy = req.user.id;

        await task.save();

        const updatedTask = await Task.findById(taskID)
            .populate("comments.commentedBy", "name email");

        res.status(200).send({
            msg: "Comment added successfully",
            success: true,
            comments: updatedTask.comments
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}
async function getTasksByProject(req, res) {
    try {
        const { projectID } = req.params;

        if (!mongoose.Types.ObjectId.isValid(projectID)) {
            return res.status(400).send({
                msg: "Invalid project ID",
                success: false
            });
        }

        const project = await Project.findById(projectID);

        if (!project) {
            return res.status(404).send({
                msg: "Project not found",
                success: false
            });
        }

        const isAdmin = req.user.role === "admin";
        const isCreator = String(project.createdBy) === req.user.id;
        const isMember = project.members.some(
            member => String(member) === req.user.id
        );

        if (!isAdmin && !isCreator && !isMember) {
            return res.status(403).send({
                msg: "You are not authorized to view these tasks",
                success: false
            });
        }

        const tasks = await Task.find({ projectID })
            .populate("projectID", "title")
            .populate("members", "name email")
            .populate("createdBy", "name email")
            .populate("updatedBy", "name email")
            .sort({ createdAt: -1 });

        const updatedTasks = tasks.map(task => ({
            ...task.toObject(),
            descriptionPDF: task.descriptionPDF
                ? `http://localhost:7007/${task.descriptionPDF}`
                : null
        }));
        res.status(200).send({
            tasks:updatedTasks,
            success: true
        });

    } catch (error) {
        res.status(500).send({
            msg: "Server Error",
            success: false
        });
    }
}
module.exports = {
    getTasksByProject, createTask, getAllTask, myTasks, getTaskByID, updateTask, deleteTask, statusUpdate, commentToTask
}