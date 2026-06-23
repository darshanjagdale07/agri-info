"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function FarmModal() {
  const router = useRouter();

  const [dist, setdist] = useState("");
  const [tal, settal] = useState("");
  const [talcode, settalcode] = useState("");
  const [UserData, setUserData] = useState([]);
  const [optdist, setOptdist] = useState([]); // district options
  const [opttal, setOpttal] = useState([]); // taluka options
  const [editUserId, setEditUserId] = useState(null);
  const [loggeduser, setloggeduser] = useState("");
  const [village, setvillage] = useState("");
  // ✅ district list
  useEffect(() => {
    fetch("/api/villagedata?endpoint=getdistrict")
      .then((res) => res.json())
      .then((json) => {
        const data = Array.isArray(json)
          ? json
          : Array.isArray(json.data)
            ? json.data
            : [];
        console.log(data);
        setOptdist(data);
      })
      .catch(() => setOptdist([]));
  }, []);
  //talukalist
  useEffect(() => {
    if (!dist) {
      setOpttal([]);
      return;
    }

    fetch(`/api/villagedata?endpoint=gettaluka&distcode=${dist}`)
      .then((res) => res.json())
      .then((json) => {
        const data = json.recordset ?? [];
        console.log("Taluka:", data);
        setOpttal(data);
      })
      .catch(() => setOpttal([]));
  }, [dist]); // ✅ dist change झाला की call होईल

  // ✅ Fetch users
  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/villagedata?endpoint=getvillagedata");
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
    setvillage("");
    settal("");
    setdist("");
    setEditUserId(null);
    //setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("villageModel");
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
  const handleDelete = async (villageCode) => {
    if (!confirm("Do you want to delete this user?")) return;

    try {
      const res = await fetch(
        `/api/villagedata?endpoint=deleteuser&id=${villageCode}`,
        {
          method: "DELETE",
        },
      );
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
    {
      console.log(village);
      console.log(talcode);
      console.log(loggeduser);
    }
    try {
      let url = "/api/villagedata?endpoint=insertuser";
      let method = "POST";
      let payload = {
        villagename: village,
        talukacode: talcode,
        createdUser: loggeduser,
      };

      // edit mode → update
      if (editUserId) {
        url = "/api/villagedata?endpoint=updateuser";
        method = "PUT";
        payload = {
          urcode: editUserId,
          talukacode: talcode,
          villagename: village,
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
  const handleEdit = async (villageCode) => {
    try {
      const res = await fetch(
        `/api/villagedata?endpoint=searchuser&id=${villageCode}`,
      );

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
      setdist(selectedUser.DistrictCode); // triggers taluka fetch
      settalcode(selectedUser.TalukaCode); // sets dropdown value
      settal(selectedUser.TalukaName); // optional (for payload)
      setvillage(selectedUser.VillageName);

      setEditUserId(villageCode);
    } catch (error) {
      console.error("Edit fetch error:", error);
    }
  };

  return (
    <div className="modal fade" id="villageModel" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{"गाव नोंदणी"}</h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
              ></button>
            </div>
            <div className="mb-3">
              <label className="form-label">जिल्हा</label>
              <select
                className="form-select"
                value={dist}
                onChange={(e) => setdist(e.target.value)}
                required
              >
                <option value="">--select--</option>
                {optdist.map((i) => (
                  <option key={i.DistrictCode} value={i.DistrictCode}>
                    {i.DistrictName}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label">तालुका</label>
              <select
                className="form-select"
                value={talcode}
                onChange={(e) => {
                  const selectedCode = e.target.value;

                  settalcode(selectedCode);

                  const selectedTaluka = opttal.find(
                    (i) => i.TalukaCode == selectedCode,
                  );

                  settal(selectedTaluka?.TalukaName || "");
                }}
                required
              >
                <option value="">--select--</option>

                {opttal.map((i) => (
                  <option key={i.TalukaCode} value={i.TalukaCode}>
                    {i.TalukaName}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label">गाव</label>
              <input
                type="text"
                className="form-control"
                value={village}
                onChange={(e) => setvillage(e.target.value)}
                required
              />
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
              {editUserId ? "Update Village" : "नोंदणी करा"}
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
                            onClick={() => handleEdit(item.VillageCode)}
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
                            onClick={() => handleDelete(item.VillageCode)}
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
