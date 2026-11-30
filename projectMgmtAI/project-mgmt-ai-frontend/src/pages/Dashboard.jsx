import { useSelector } from "react-redux";

const Dashboard = () => {
    const { user } = useSelector((state) => state.auth);

    return (
        <div>
            <h2>Dashboard</h2>

            <p className="text-muted">
                Welcome back, {user?.name}!
            </p>

            <div className="row g-3 mt-3">
                <div className="col-md-4">
                    <div className="card shadow-sm border-0 p-4">
                        <h6>Total Projects</h6>
                        <h2>0</h2>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card shadow-sm border-0 p-4">
                        <h6>Pending Tasks</h6>
                        <h2>0</h2>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="card shadow-sm border-0 p-4">
                        <h6>Completed Tasks</h6>
                        <h2>0</h2>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;