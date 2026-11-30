import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-toastify";

import { updateProfile } from "../API/userAPI";
import { setUser } from "../redux/authSlice";

const Profile = () => {
    const { user } = useSelector((state) => state.auth);
    const dispatch = useDispatch();

    const [editMode, setEditMode] = useState(false);
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        name: user?.name || "",
        contactNumber: user?.contactNumber || "",
        profileImage: null
    });

    function handleChange(e) {
        const { name, value, files } = e.target;

        setFormData({
            ...formData,
            [name]: files ? files[0] : value
        });
    }

    async function handleSubmit(e) {
        e.preventDefault();

        try {
            setLoading(true);

            const data = new FormData();

            data.append("name", formData.name);
            data.append("contactNumber", formData.contactNumber);

            if (formData.profileImage) {
                data.append("profileImage", formData.profileImage);
            }

            const response = await updateProfile(data);

            if (response.data.success) {
                // Update Redux user data if backend returns updated user
                if (response.data.user) {
                    dispatch(setUser(response.data.user));
                }

                toast.success(response.data.msg || "Profile updated");

                setEditMode(false);
            } else {
                toast.error(response.data.msg || "Update failed");
            }
        } catch (error) {
            toast.error(
                error.response?.data?.msg || "Unable to update profile"
            );
        } finally {
            setLoading(false);
        }
    }

    if (!user) {
        return <p>Loading profile...</p>;
    }

    return (
        <div className="container">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>My Profile</h2>

                <button
                    className="btn btn-primary"
                    onClick={() => setEditMode(!editMode)}
                >
                    {editMode ? "Cancel" : "Edit Profile"}
                </button>
            </div>

            <div className="card border-0 shadow-sm p-4">
                <div className="d-flex align-items-center gap-3 mb-4">
                    <img
                        src={
                            user.profileImage ||
                            "https://placehold.co/100x100?text=User"
                        }
                        alt="Profile"
                        width="100"
                        height="100"
                        className="rounded-circle"
                        style={{ objectFit: "cover" }}
                    />

                    <div>
                        <h4>{user.name}</h4>
                        <span className="badge bg-primary text-uppercase">
                            {user.role}
                        </span>
                    </div>
                </div>

                {editMode ? (
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label">Name</label>
                            <input
                                type="text"
                                name="name"
                                className="form-control"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Contact Number</label>
                            <input
                                type="text"
                                name="contactNumber"
                                className="form-control"
                                value={formData.contactNumber}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="mb-3">
                            <label className="form-label">Profile Image</label>
                            <input
                                type="file"
                                name="profileImage"
                                className="form-control"
                                accept="image/*"
                                onChange={handleChange}
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-success"
                            disabled={loading}
                        >
                            {loading ? "Updating..." : "Save Changes"}
                        </button>
                    </form>
                ) : (
                    <>
                        <div className="row mb-3">
                            <div className="col-md-3 fw-bold">Name</div>
                            <div className="col-md-9">{user.name}</div>
                        </div>

                        <div className="row mb-3">
                            <div className="col-md-3 fw-bold">Email</div>
                            <div className="col-md-9">{user.email}</div>
                        </div>

                        <div className="row mb-3">
                            <div className="col-md-3 fw-bold">Contact</div>
                            <div className="col-md-9">{user.contactNumber}</div>
                        </div>

                        <div className="row mb-3">
                            <div className="col-md-3 fw-bold">Role</div>
                            <div className="col-md-9">{user.role}</div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Profile;