import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";

const Layout = () => {
    return (
        <div className="d-flex">
            <Sidebar />

            <main className="flex-grow-1 bg-light p-4">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;