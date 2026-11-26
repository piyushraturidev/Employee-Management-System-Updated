import "./App.css";
import Login from "./components/Auth/Login";
import EmployeeDashboard from "./components/DashBoard/EmployeeDashboard";
import AdminDashboard from "./components/DashBoard/AdminDashboard";
import { useContext, useEffect, useState } from "react";
import { Authcontext } from "./context/AuthProvider";

const App = () => {
  const [user, setUser] = useState(null);
  const [loggedInUserData, setLoggedInUserData] = useState(null)
  const [userData,SetUserData] = useContext(Authcontext);

  useEffect(() => {
      const loggedInUser = localStorage.getItem("loggedInUser");
      if (loggedInUser) {
        const parsed = JSON.parse(loggedInUser)
        setUser(parsed.role)
        setLoggedInUserData(parsed.data)
      }
  }, []);

  useEffect(() => {
    if (user === "employee" && loggedInUserData && Array.isArray(userData)) {
      const freshUser = userData.find((e) => e.email === loggedInUserData.email || e.id === loggedInUserData.id)
      if (freshUser && JSON.stringify(freshUser) !== JSON.stringify(loggedInUserData)) {
        setLoggedInUserData(freshUser)
      }
    }
  }, [userData, user, loggedInUserData]);



  

  const handlelogin = (email, password) => {
    const loginIdentifier = email.trim().toLowerCase()
    const storedAdmin = JSON.parse(localStorage.getItem("Admin") || "null")

    if (
      storedAdmin &&
      loginIdentifier === storedAdmin.email.trim().toLowerCase() &&
      password === storedAdmin.password
    ) {
      setUser("admin");
      localStorage.setItem("loggedInUser", JSON.stringify({ role: "admin" }));
    }

     else if (Array.isArray(userData)) {
        const employeeWithStoredEmail = userData.find(
          (e) => typeof e.email === "string" && loginIdentifier === e.email.trim().toLowerCase()
        )
        let employee = null
        if (employeeWithStoredEmail) {
          employee = employeeWithStoredEmail.password === password ? employeeWithStoredEmail : null
        } else {
          employee = userData.find(
            (e) =>
              ["Sanya", "Vani"].includes(e.firstName) &&
              loginIdentifier === `${e.firstName.trim().toLowerCase()}@company.com` &&
              e.password === password
          )
        }
        if(employee){
      setUser("employee");
      setLoggedInUserData(employee)
      localStorage.setItem("loggedInUser", JSON.stringify({ role: "employee", data:employee }));
      }
      else {
      alert("Invalid Credentials");
    }
    }
    
     
  };

  return (
    <>
      {!user ? <Login handlelogin={handlelogin}  /> : ""}
      {user === "admin" && <AdminDashboard changeUser = {setUser} />}
      {user === "employee" && <EmployeeDashboard changeUser = {setUser} data = {loggedInUserData} />}
    </>
  );
};

export default App;
