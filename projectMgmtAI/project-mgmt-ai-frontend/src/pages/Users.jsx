import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import { getAllUsers } from "../API/userAPI";

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    async function fetchUsers() {
        try {
            const response = await getAllUsers();

            if (response.data.success) {
                setUsers(response.data.users);
            }
        } catch (error) {
            toast.error(
                error.response?.data?.msg || "Unable to fetch users"
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchUsers();
    }, []);

    if (loading) {
        return <p>Loading users...</p>;
    }

    return (
        <div className="container-fluid">
            <h2 className="mb-4">All Users</h2>

            <div className="card border-0 shadow-sm">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="table-dark">
                            <tr>
                                <th>Profile</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Contact</th>
                                <th>Role</th>
                            </tr>
                        </thead>

                        <tbody>
                            {users.map((user) => (
                                <tr key={user._id}>
                                    <td>
                                        <img
                                            src={
                                                user.profileImage ||
                                                "https://placehold.co/40x40?text=U"
                                            }
                                            alt="User"
                                            width="40"
                                            height="40"
                                            className="rounded-circle"
                                            style={{ objectFit: "cover" }}
                                        />
                                    </td>

                                    <td>{user.name}</td>
                                    <td>{user.email}</td>
                                    <td>{user.contactNumber}</td>

                                    <td>
                                        <span className="badge bg-secondary text-uppercase">
                                            {user.role}
                                        </span>
                                    </td>
                                </tr>
                            ))}

                            {users.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="text-center">
                                        No users found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Users;