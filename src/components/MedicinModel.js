"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function MedicinModel() {
  const router = useRouter();

  const [MName, setMName] = useState("");
  const [MType, setMType] = useState("");

  const [UserData, setUserData] = useState([]);
  const [option, setOption] = useState([]); // district options

  const [editUserId, setEditUserId] = useState(null);
  const [loggeduser, setloggeduser] = useState("");
  /////////////////////////////////////////////////
  const [village, setvillage] = useState("");
  const [dist, setdist] = useState("");
  // fertilizers
  useEffect(() => {
    fetch("/api/Medicindata?endpoint=getmedicineType")
      .then((res) => res.json())
      .then((json) => {
        const data = Array.isArray(json)
          ? json
          : Array.isArray(json.data)
            ? json.data
            : [];
        console.log(data);
        setOption(data);
      })
      .catch(() => setOption([]));
  }, []);

  // ✅ Fetch users
  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/Medicindata?endpoint=getmedicinedata");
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
    setMName("");
    setMType("");
    setEditUserId(null);
    //setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("MedicinModel");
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
      const res = await fetch(`/api/Medicindata?endpoint=deleteuser&id=${id}`, {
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
      let url = "/api/Medicindata?endpoint=insertmedicine";
      let method = "POST";
      let payload = {
        medicineName: MName,
        medicineTypeCode: MType, // ✅ correct
        createdUser: loggeduser,
      };

      // edit mode → update
      if (editUserId) {
        url = "/api/Medicindata?endpoint=updatemedicine";
        method = "PUT";
        payload = {
          medicineCode: editUserId,
          medicineName: MName,
          medicineTypeCode: MType,
          modifyUser: loggeduser,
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
  const handleEdit = async (id) => {
    try {
      const res = await fetch(`/api/Medicindata?endpoint=searchuser&id=${id}`);

      const json = await res.json();
      {
        console.log(json);
      }
      if (!json.data || json.data.length === 0) {
        alert("User not found");
        return;
      }

      const selectedUser = json.data[0];

      // ✅ VERY IMPORTANT ORDER
      setMName(selectedUser.MedicineName);
      setMType(selectedUser.MedicineTypeCode);

      setEditUserId(selectedUser.MedicineCode);
    } catch (error) {
      console.error("Edit fetch error:", error);
    }
  };

  return (
    <div className="modal fade" id="MedicinModel" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">
                {editUserId ? "बदल करणे" : "  औषध नोंदणी"}
              </h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
              ></button>
            </div>

            <div className="mb-3">
              <label className="form-label">औषधाचे नाव</label>
              <input
                type="text"
                className="form-control"
                value={MName}
                onChange={(e) => setMName(e.target.value)}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">औषधाचे प्रकार</label>
              <select
                className="form-select"
                value={MType}
                onChange={(e) => setMType(e.target.value)}
                required
              >
                <option value="">--select--</option>
                {option.map((i) => (
                  <option key={i.MedicineTypeCode} value={i.MedicineTypeCode}>
                    {i.MedicineType}
                  </option>
                ))}
              </select>
            </div>

            {/* 
            <div className="mb-3">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div> */}

            <button type="submit" className="btn btn-primary mb-3">
              {editUserId ? "अपडेट करा" : "नोंदणी करा"}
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
                            onClick={() => handleEdit(item.MedicineCode)}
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
                            onClick={() => handleDelete(item.MedicineCode)}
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
