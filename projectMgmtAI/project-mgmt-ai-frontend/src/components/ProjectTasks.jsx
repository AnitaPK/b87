import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

import {
    getTasksByProject,
    createTask,
    updateTask,
    deleteTask,
    updateTaskStatus
} from "../API/taskAPI";

import TaskForm from "./TaskForm";

const ProjectTasks = ({ project }) => {
    const { user } = useSelector((state) => state.auth);

    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(false);

    const [showTaskForm, setShowTaskForm] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    // Fetch tasks belonging to this project
    async function fetchTasks() {
        try {
            setLoading(true);

            const res = await getTasksByProject(project._id);

            setTasks(res.data.tasks || []);
        } catch (error) {
            toast.error("Failed to fetch project tasks");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (project?._id) {
            fetchTasks();
        }
    }, [project?._id]);

    // Create or update task
    async function handleTaskSubmit(formData) {
        try {
            if (editingTask) {
                await updateTask(
                    editingTask._id,
                    formData
                );

                toast.success("Task updated successfully");
            } else {
                await createTask(formData);

                toast.success("Task created successfully");
            }

            setShowTaskForm(false);
            setEditingTask(null);

            fetchTasks();
        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Failed to save task"
            );
        }
    }

    // Delete task
    async function handleDeleteTask(taskID) {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) return;

        try {
            await deleteTask(taskID);

            toast.success("Task deleted successfully");

            fetchTasks();
        } catch (error) {
            toast.error("Failed to delete task");
        }
    }

    // Update task status
    async function handleTaskStatus(taskID, status) {
        try {
            await updateTaskStatus(taskID, status);

            toast.success("Task status updated");

            fetchTasks();
        } catch (error) {
            toast.error("Failed to update task status");
        }
    }

    const currentUserID = user?._id || user?.id;

    const projectCreatorID =
        project.createdBy?._id || project.createdBy;

    const isAdmin = user?.role === "admin";

    const isProjectCreator =
        String(projectCreatorID) === String(currentUserID);

    const canCreateTask =
        isAdmin || user?.role === "manager";

    return (
        <div className="card shadow-sm mt-4">
            <div className="card-header d-flex justify-content-between align-items-center">
                <h5 className="mb-0">
                    Project Tasks
                </h5>

                {canCreateTask && (
                    <button
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                            setEditingTask(null);
                            setShowTaskForm(true);
                        }}
                    >
                        <i className="fa fa-plus me-1"></i>
                        Add Task
                    </button>
                )}
            </div>

            <div className="card-body p-0">
                {loading ? (
                    <div className="text-center py-4">
                        <div className="spinner-border text-primary"></div>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-hover table-bordered align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>#</th>
                                    <th>Task</th>
                                    <th>Priority</th>
                                    <th>Members</th>
                                    <th>Start Date</th>
                                    <th>End Date</th>
                                    <th>Status</th>
                                    <th>PDF</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {tasks.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="9"
                                            className="text-center py-4"
                                        >
                                            No tasks found
                                        </td>
                                    </tr>
                                ) : (
                                    tasks.map((task, index) => {
                                        const taskCreatorID =
                                            task.createdBy?._id ||
                                            task.createdBy;

                                        const isTaskCreator =
                                            String(taskCreatorID) ===
                                            String(currentUserID);

                                        const canManageTask =
                                            isAdmin ||
                                            isProjectCreator ||
                                            isTaskCreator;

                                        const isAssignedMember =
                                            task.members?.some(
                                                (member) => {
                                                    const memberID =
                                                        member?._id ||
                                                        member;

                                                    return (
                                                        String(memberID) ===
                                                        String(currentUserID)
                                                    );
                                                }
                                            );

                                        const canUpdateStatus =
                                            canManageTask ||
                                            isAssignedMember;

                                        return (
                                            <tr key={task._id}>
                                                <td>{index + 1}</td>

                                                <td>
                                                    <strong>
                                                        {task.title}
                                                    </strong>

                                                    <div className="small text-muted">
                                                        {task.description}
                                                    </div>
                                                </td>

                                                <td>
                                                    <span
                                                        className={`badge ${
                                                            task.priority === "high"
                                                                ? "bg-danger"
                                                                : task.priority === "medium"
                                                                ? "bg-warning text-dark"
                                                                : "bg-success"
                                                        }`}
                                                    >
                                                        {task.priority}
                                                    </span>
                                                </td>

                                                <td>
                                                    {task.members?.length
                                                        ? task.members.map(
                                                              (member) => (
                                                                  <div
                                                                      key={
                                                                          member._id
                                                                      }
                                                                  >
                                                                      {member.name}
                                                                  </div>
                                                              )
                                                          )
                                                        : "-"}
                                                </td>

                                                <td>
                                                    {new Date(
                                                        task.startDate
                                                    ).toLocaleDateString()}
                                                </td>

                                                <td>
                                                    {new Date(
                                                        task.endDate
                                                    ).toLocaleDateString()}
                                                </td>

                                                <td>
                                                    {canUpdateStatus ? (
                                                        <select
                                                            className="form-select form-select-sm"
                                                            value={task.status}
                                                            onChange={(e) =>
                                                                handleTaskStatus(
                                                                    task._id,
                                                                    e.target.value
                                                                )
                                                            }
                                                        >
                                                            <option value="pending">
                                                                Pending
                                                            </option>

                                                            <option value="in-progress">
                                                                In Progress
                                                            </option>

                                                            <option value="completed">
                                                                Completed
                                                            </option>
                                                        </select>
                                                    ) : (
                                                        task.status
                                                    )}
                                                </td>

                                                <td>
                                                    {task.descriptionPDF ? (
                                                        <a
                                                            href={`http://localhost:7001/${task.descriptionPDF}`}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="btn btn-outline-danger btn-sm"
                                                        >
                                                            View PDF
                                                        </a>
                                                    ) : (
                                                        "-"
                                                    )}
                                                </td>

                                                <td>
                                                    {canManageTask && (
                                                        <div className="d-flex gap-2">
                                                            <button
                                                                className="btn btn-warning btn-sm"
                                                                onClick={() => {
                                                                    setEditingTask(
                                                                        task
                                                                    );

                                                                    setShowTaskForm(
                                                                        true
                                                                    );
                                                                }}
                                                            >
                                                                <i className="fa fa-edit"></i>
                                                            </button>

                                                            <button
                                                                className="btn btn-danger btn-sm"
                                                                onClick={() =>
                                                                    handleDeleteTask(
                                                                        task._id
                                                                    )
                                                                }
                                                            >
                                                                <i className="fa fa-trash"></i>
                                                            </button>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Task Form */}
            {showTaskForm && (
                <TaskForm
                    project={project}
                    task={editingTask}
                    onSubmit={handleTaskSubmit}
                    onClose={() => {
                        setShowTaskForm(false);
                        setEditingTask(null);
                    }}
                />
            )}
        </div>
    );
};

export default ProjectTasks;