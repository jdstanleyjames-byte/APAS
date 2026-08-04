import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from "../components/layout/Layout";

import Dashboard from "../pages/Dashboard/Dashboard";
import Students from "../pages/Students/Students";
import Admissions from "../pages/Admissions/Admissions";
import Reports from "../pages/Reports/Reports";
import Settings from "../pages/Settings/Settings";
import AccessPage from "../pages/Auth/AccessPage";
import Staff from "../pages/Administration/Staff";
import TeachingAssignments from "../pages/Academics/TeachingAssignments";
import TimetableBuilder from "../pages/Academics/TimetableBuilder";
import ClassTeachers from "../pages/Academics/ClassTeachers";
import Substitutions from "../pages/Academics/Substitutions";
import { PublicOnly, RequireAuth } from "../auth/RouteGuards";

function AppRoutes() {
    return (
        <BrowserRouter>

            <Routes>
                <Route path="/setup" element={<PublicOnly><AccessPage setup /></PublicOnly>} />
                <Route path="/login" element={<PublicOnly><AccessPage /></PublicOnly>} />

                <Route path="/" element={<RequireAuth><Layout /></RequireAuth>}>

                    <Route index element={<Dashboard />} />

                    <Route path="students" element={<Students />} />

                    <Route path="admissions" element={<Admissions />} />

                    <Route path="reports" element={<Reports />} />

                    <Route path="settings" element={<Settings />} />
                    <Route path="administration/staff" element={<Staff />} />
                    <Route path="academics/teaching-assignments" element={<TeachingAssignments />} />
                    <Route path="academics/timetable-builder" element={<TimetableBuilder />} />
                    <Route path="academics/class-teachers" element={<ClassTeachers />} />
                    <Route path="academics/substitutions" element={<Substitutions />} />

                </Route>

            </Routes>

        </BrowserRouter>
    );
}

export default AppRoutes;
