
import { useNavigate } from "react-router-dom";

import {
    FaEye,
    FaEdit,
    FaTrash
} from "react-icons/fa";

const ProjectCard = ({
    project,
    onEdit,
    onDelete,
    canManage
}) => {
    const navigate = useNavigate();

    const statusClass = {
        pending: "bg-warning text-dark",
        "in-progress": "bg-primary",
        completed: "bg-success"
    };

    return (
        <div className="card h-100 shadow-sm border-0">
            <div className="card-body">
                <div className="d-flex justify-content-between align-items-start">
                    <h5 className="card-title">
                        {project.title}
                    </h5>

                    <span
                        className={`badge ${
                            statusClass[project.status] || "bg-secondary"
                        }`}
                    >
                        {project.status}
                    </span>
                </div>

                <p className="text-muted small">
                    {project.description}
                </p>

                <div className="small mb-2">
                    <strong>Start:</strong>{" "}
                    {new Date(project.startDate).toLocaleDateString()}
                </div>

                <div className="small mb-3">
                    <strong>Deadline:</strong>{" "}
                    {new Date(project.endDate).toLocaleDateString()}
                </div>

                <div className="small mb-3">
                    <strong>Members:</strong>{" "}
                    {project.members?.length || 0}
                </div>

                <div className="d-flex gap-2 flex-wrap">
                    <button
                        className="btn btn-sm btn-outline-primary"
                        onClick={() =>
                            navigate(`/project/${project._id}`)
                        }
                    >
                        <FaEye className="me-1" />
                        View
                    </button>

                    {canManage && (
                        <>
                            <button
                                className="btn btn-sm btn-outline-warning"
                                onClick={() => onEdit(project)}
                            >
                                <FaEdit className="me-1" />
                                Edit
                            </button>

                            <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => onDelete(project._id)}
                            >
                                <FaTrash className="me-1" />
                                Delete
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProjectCard;
