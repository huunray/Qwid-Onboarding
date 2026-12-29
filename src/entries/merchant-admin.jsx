import "../lib/native";
import { createRoot } from "react-dom/client";
import AdminApp from "../merchant-admin/AdminApp";

import "../styles/pages/merchant-admin.css";

createRoot(document.getElementById("root")).render(<AdminApp />);
