import { createContext, useContext, useEffect, useState } from "react";
import { getSchoolProfile } from "../services/school.service";
const SchoolContext=createContext({school:null,refreshSchool:async()=>{}});
export function SchoolProvider({children}){const[school,setSchool]=useState(null);const refreshSchool=async()=>{const response=await getSchoolProfile();setSchool(response.data||null)};useEffect(()=>{void refreshSchool().catch(()=>setSchool(null))},[]);return <SchoolContext.Provider value={{school,refreshSchool}}>{children}</SchoolContext.Provider>}
// eslint-disable-next-line react-refresh/only-export-components
export const useSchool=()=>useContext(SchoolContext);
