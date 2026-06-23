"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function FarmModal() {
  const router = useRouter();

  const [username, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [userType, setUserType] = useState("");
  const [UserData, setUserData] = useState([]);
  const [option, setOption] = useState([]); // user type options
  const [editUserId, setEditUserId] = useState(null);
  const [loggeduser, setloggeduser] = useState("");

  // ✅ Fetch user types
  useEffect(() => {
    fetch("/api/masterdata?endpoint=getlist")
      .then((res) => res.json())
      .then((json) => {
        const data = Array.isArray(json)
          ? json
          : Array.isArray(json.data)
            ? json.data
            : [];
        setOption(data);
      })
      .catch(() => setOption([]));
  }, []);

  // ✅ Fetch users
  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/masterdata?endpoint=getuserdata");
      const json = await res.json();
      const data = Array.isArray(json)
        ? json
        : Array.isArray(json.data)
          ? json.data
          : [];
      setUserData(data);
    } catch (error) {
      console.error("Error fetching users:", error);
      setUserData([]);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // ✅ session check
  useEffect(() => {
    const storedUser = sessionStorage.getItem("UserName") || "";
    setloggeduser(storedUser);

    if (!storedUser.trim()) {
      router.push("/");
    }
  }, [router]);

  // ✅ reset form
  const resetForm = () => {
    setUserName("");
    setPassword("");
    setUserType("");
    setEditUserId(null);
    //setUserData([]);
    username: "";
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("NewUser");
    if (!modalElement) return;

    const handleModalOpen = () => {
      fetchUsers(); // refresh when modal opens
    };

    const handleModalClose = () => {
      resetForm(); // clear form
      fetchUsers(); // refresh when modal closes
    };

    modalElement.addEventListener("shown.bs.modal", handleModalOpen);
    modalElement.addEventListener("hide.bs.modal", handleModalClose);

    return () => {
      modalElement.removeEventListener("shown.bs.modal", handleModalOpen);
      modalElement.removeEventListener("hide.bs.modal", handleModalClose);
    };
  }, []);

  // ✅ delete user
  const handleDelete = async (id) => {
    if (!confirm("Do you want to delete this user?")) return;

    try {
      const res = await fetch(`/api/masterdata?endpoint=deleteuser&id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        console.error("Delete Error:", data);
        alert("Delete failed");
        return;
      }

      alert("User deleted successfully");
      fetchUsers(); // refresh table
    } catch (error) {
      console.error("Delete Fetch Error:", error);
      alert("Server error");
    }
  };

  // ✅ insert/update user
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      let url = "/api/masterdata?endpoint=insertuser";
      let method = "POST";
      let payload = {
        uname: username,
        pass: password,
        userTypeId: Number(userType),
        createdUser: loggeduser,
      };

      // edit mode → update
      if (editUserId) {
        url = "/api/masterdata?endpoint=updateuser";
        method = "PUT";
        payload = {
          urcode: editUserId,
          uname: username,
          pass: password,
          userTypeId: Number(userType),
          ModifyUser: loggeduser,
        };
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        console.error("API Error:", data);
        alert("Operation failed");
        return;
      }

      alert(
        editUserId
          ? "User updated successfully"
          : "User registered successfully",
      );

      resetForm(); // clear form after submit
      fetchUsers(); // refresh table
    } catch (error) {
      console.error("Fetch Error:", error);
      alert("Server error");
    }
  };

  // ✅ handle edit
  const handleEdit = async (userCode) => {
    try {
      const res = await fetch(
        `/api/masterdata?endpoint=searchuser&id=${userCode}`,
      );

      const json = await res.json();
      console.log(json);
      if (!json.data) {
        alert("User not found");
        return;
      }

      const selectedUser = json.data[0];
      console.log(selectedUser);
      setUserName(selectedUser.UserName || "");
      setPassword(selectedUser.Password || "");
      setUserType(selectedUser.UserTypeId || "");
      setEditUserId(userCode);
    } catch (error) {
      console.error("Edit fetch error:", error);
    }
  };

  return (
    <div className="modal fade" id="NewUser" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">
                {editUserId ? "Edit User" : "New User"}
              </h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
              ></button>
            </div>

            <div className="mb-3">
              <label className="form-label">Username</label>
              <input
                type="text"
                className="form-control"
                value={username}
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

            <div className="mb-3">
              <label className="form-label">User Type</label>
              <select
                className="form-select"
                value={userType}
                onChange={(e) => setUserType(e.target.value)}
                required
              >
                <option value="">--Role--</option>
                {option.map((i) => (
                  <option key={i.UserID} value={i.UserID}>
                    {i.UserType}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary mb-3">
              {editUserId ? "Update User" : "नोंदणी करा"}
            </button>

            <div className="table-responsive">
              <table className="table table-bordered">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border px-1 py-1">Edit</th>
                    {UserData && UserData.length > 0 ? (
                      Object.keys(UserData[0]).map((key) => (
                        <th key={key} className="border px-2 py-1">
                          {key}
                        </th>
                      ))
                    ) : (
                      <th className="border px-2 py-1">No Data</th>
                    )}
                    <th className="border px-2 py-1">Delete</th>
                  </tr>
                </thead>

                <tbody>
                  {UserData && UserData.length > 0 ? (
                    UserData.map((item) => (
                      <tr key={item.UserCode} className="text-center">
                        <td className="border px-2 py-1">
                          <button
                            type="button"
                            className="btn btn-info flex-fill"
                            onClick={() => handleEdit(item.UserCode)}
                          >
                            Edit
                          </button>
                        </td>

                        {Object.keys(UserData[0]).map((key) => (
                          <td key={key} className="border px-2 py-1">
                            {item[key]}
                          </td>
                        ))}

                        <td className="border px-2 py-1">
                          <button
                            type="button"
                            className="btn btn-danger flex-fill"
                            onClick={() => handleDelete(item.UserCode)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="100%" className="text-center py-2">
                        No records found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
