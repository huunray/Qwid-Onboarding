import "../lib/native";
import { createRoot } from "react-dom/client";
import DashboardApp from "../dashboard/DashboardApp";

import "../styles/pages/dashboard.css";

createRoot(document.getElementById("root")).render(<DashboardApp />);
