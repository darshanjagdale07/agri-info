"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState([]);
  const [validationmsg, setvalidationmsg] = useState([]);
  const router = useRouter();

  // ✅ FETCH COMPANY NAME ON PAGE LOAD
  useEffect(() => {
    fetch("/api/companydata?endpoint=getdata")
      .then((res) => res.json())
      .then((json) => {
        const data = Array.isArray(json) ? json : json.data || [];
        setCompanyName(data);
      })
      .catch(() => setCompanyName([]));
  }, []);

  // ✅ HANDLE LOGIN (ONLY HERE)
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch(`/api/usermasterdata?endpoint=user`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ uname: userName, pass: password }),
      });

      const json = await res.json();
      console.log("Login response:", json);
      ("Login response:", json);
      if (json[0]?.msg === "OK") {
        // alert("Login successful!");
        sessionStorage.setItem("UserName", userName);
        router.push("/menu2");
      } else {
        setvalidationmsg(json[0]?.msg); // "Invalid User" or "Invalid Password"
      }
    } catch (err) {
      console.error("Login error:", err);
      alert("Network or server error");
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center min-vh-100">
      <div
        className="card shadow p-4"
        style={{ maxWidth: "400px", width: "100%" }}
      >
        <h5 className="text-center mb-2">
          {companyName.length > 0 ? companyName[0].CompanyName : "**********"}
        </h5>

        <h3 className="text-center mb-4">Login</h3>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Username</label>
            <input
              className="form-control"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary w-100">
            Login
          </button>

          <h6 className="text-danger">{validationmsg}</h6>
        </form>
      </div>
    </div>
  );
}
