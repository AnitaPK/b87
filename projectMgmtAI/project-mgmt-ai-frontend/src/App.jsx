import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ToastContainer } from "react-toastify";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";

import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

import { getUserInfo } from "./API/userAPI";
import {
    setUser,
    logout,
    setLoading
} from "./redux/authSlice";
import Users from "./pages/Users";
import Managers from "./pages/Managers";
import Projects from "./components/Projects";
import MyProjects from "./components/MyProjects";
import ProjectDetails from "./components/ProjectDetails";

function App() {
    const dispatch = useDispatch();

    const { token } = useSelector((state) => state.auth);

    useEffect(() => {
        async function fetchUser() {
            if (!token) {
                dispatch(setLoading(false));
                return;
            }

            try {
                const response = await getUserInfo();

                if (response.data.success) {
                    dispatch(setUser(response.data.user));
                } else {
                    dispatch(logout());
                }
            } catch (error) {
                dispatch(logout());
            }
        }

        fetchUser();
    }, [token, dispatch]);

    return (
        <>
            <Routes>
                <Route
                    path="/"
                    element={<Navigate to="/dashboard" replace />}
                />

                <Route path="/register" element={<Register />} />
                <Route path="/login" element={<Login />} />

                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <Layout />
                        </ProtectedRoute>
                    }
                >
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="users" element={<Users />} />
                    <Route path="managers" element={<Managers />} />
                    <Route path="projects" element={<Projects />} />
                    <Route path="my-projects" element={<MyProjects />} />
                    <Route path="project/:id" element={<ProjectDetails />} />

                    <Route
                        path="users"
                        element={<h2>All Users</h2>}
                    />

                    <Route
                        path="managers"
                        element={<h2>All Managers</h2>}
                    />

                    <Route
                        path="projects"
                        element={<h2>Projects</h2>}
                    />

                    <Route
                        path="my-projects"
                        element={<h2>My Projects</h2>}
                    />
                </Route>

                <Route
                    path="*"
                    element={<Navigate to="/dashboard" replace />}
                />
            </Routes>

            <ToastContainer position="top-right" autoClose={3000} />
        </>
    );
}

export default App;