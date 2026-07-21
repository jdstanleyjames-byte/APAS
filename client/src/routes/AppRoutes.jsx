import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from "../components/layout/Layout";

import Dashboard from "../pages/Dashboard/Dashboard";
import Students from "../pages/Students/Students";
import Admissions from "../pages/Admissions/Admissions";
import Reports from "../pages/Reports/Reports";
import Settings from "../pages/Settings/Settings";

function AppRoutes() {
    return (
        <BrowserRouter>

            <Routes>

                <Route path="/" element={<Layout />}>

                    <Route index element={<Dashboard />} />

                    <Route path="students" element={<Students />} />

                    <Route path="admissions" element={<Admissions />} />

                    <Route path="reports" element={<Reports />} />

                    <Route path="settings" element={<Settings />} />

                </Route>

            </Routes>

        </BrowserRouter>
    );
}

export default AppRoutes;