
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";

import {
    getProjectById,
    updateProjectStatus
} from "../API/projectAPI";

const ProjectDetails = () => {
    const { id } = useParams();

    const [project, setProject] = useState(null);
    const [status, setStatus] = useState("");
    const [loading, setLoading] = useState(true);

    async function fetchProject() {
        try {
            const response = await getProjectById(id);

            if (response.data.success) {
                setProject(response.data.project);
                setStatus(response.data.project.status);
            }
        } catch (error) {
            toast.error(
                error.response?.data?.msg || "Unable to fetch project"
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchProject();
    }, [id]);

    async function handleStatusUpdate() {
        try {
            const response = await updateProjectStatus(id, status);

            if (response.data.success) {
                toast.success(response.data.msg);
                fetchProject();
            }
        } catch (error) {
            toast.error(
                error.response?.data?.msg || "Unable to update status"
            );
        }
    }

    if (loading) {
        return <p>Loading project...</p>;
    }

    if (!project) {
        return <div className="alert alert-danger">Project not found</div>;
    }

    return (
        <div className="container-fluid">
            <div className="card shadow-sm border-0">
                <div className="card-body p-4">
                    <h2>{project.title}</h2>

                    <span className="badge bg-primary mb-3">
                        {project.status}
                    </span>

                    <p>{project.description}</p>

                    <hr />

                    <p>
                        <strong>Start Date:</strong>{" "}
                        {new Date(project.startDate).toLocaleDateString()}
                    </p>

                    <p>
                        <strong>End Date:</strong>{" "}
                        {new Date(project.endDate).toLocaleDateString()}
                    </p>

                    <p>
                        <strong>Created By:</strong>{" "}
                        {project.createdBy?.name}
                    </p>

                    <h5 className="mt-4">Project Members</h5>

                    <ul>
                        {project.members?.map((member) => (
                            <li key={member._id}>
                                {member.name} - {member.email}
                            </li>
                        ))}
                    </ul>

                    <hr />

                    <h5>Update Project Status</h5>

                    <div className="d-flex gap-2">
                        <select
                            className="form-select"
                            style={{ maxWidth: "250px" }}
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                        >
                            <option value="pending">Pending</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>

                        <button
                            className="btn btn-primary"
                            onClick={handleStatusUpdate}
                            disabled={status === project.status}
                        >
                            Update
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectDetails;
