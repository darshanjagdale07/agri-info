"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function FarmModal() {
  const router = useRouter();
  const [dist, setdist] = useState("");
  const [distcode, setdistcode] = useState("");
  const [tal, settal] = useState("");
  const [vill, setvill] = useState("");
  const [optdist, setOptdist] = useState([]); // district options
  const [opttal, setOpttal] = useState([]); // taluka options
  const [optvill, setOptvill] = useState([]); // village options
  const [talcode, settalcode] = useState("");
  const [villcode, setvillcode] = useState("");
  const [farmer, setfarmer] = useState("");
  const [village, setvillage] = useState("");
  const [address, setaddress] = useState(""); // ✅ string
  const [phn, setphn] = useState("");
  const [editUserId, setEditUserId] = useState(null);
  const [loggeduser, setloggeduser] = useState("");
  const [UserData, setUserData] = useState([]);

  /////////////////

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

  //vellage dropdown
  useEffect(() => {
    if (!talcode) {
      setOptvill([]);
      return;
    }

    fetch(`/api/farmerrdata?endpoint=getvill&talCode=${talcode}`)
      .then((res) => res.json())
      .then((json) => {
        const data = json.data || [];
        console.log("Village:", data);
        setOptvill(data);
      })
      .catch((err) => {
        console.error("Village fetch failed", err);
        setOptvill([]);
      });
  }, [talcode]);

  // ✅ Fetch user types

  // ✅ Fetch users
  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/farmerrdata?endpoint=getuserdata");
      const json = await res.json();

      const data = Array.isArray(json?.recordset) ? json.recordset : [];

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
    setfarmer("");
    setvillage("");
    setaddress("");
    setphn("");
    setvillcode("");
    settalcode("");
    setdist("");
    setdistcode("");
    setEditUserId(null);
    //setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("farmerModal");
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
      const res = await fetch(`/api/farmerrdata?endpoint=deleteuser&id=${id}`, {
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
      let url = "/api/farmerrdata?endpoint=insertfarmer";
      let method = "POST";
      let payload = {
        farmer: farmer,
        villageCode: villcode,
        address: address,
        phno: phn,
        createdUser: loggeduser,
      };

      // edit mode → update
      if (editUserId) {
        url = "/api/farmerrdata?endpoint=updatefarmer";
        method = "PUT";
        payload = {
          urcode: editUserId,
          farmer: farmer,
          villageCode: villcode, // ✅ code

          address: address,
          phno: phn,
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
  const handleEdit = async (GrowerCode) => {
    try {
      const res = await fetch(
        `/api/farmerrdata?endpoint=searchuser&id=${GrowerCode}`,
      );

      const json = await res.json();

      if (!json.data || json.data.length === 0) {
        alert("User not found");
        return;
      }

      const selectedUser = json.data[0];
      console.log(selectedUser);
      // ✅ EXPECTED MAPPING
      setfarmer(selectedUser.GrowerName || "");

      setaddress(selectedUser.Address || "");
      setphn(selectedUser.PhoneNo || "");
      setvillcode(selectedUser.VillageCode || "");
      settalcode(selectedUser.TalukaCode || "");
      setdist(selectedUser.DistrictCode || "");
      setEditUserId(GrowerCode);
      console.log(dist + "and" + distcode);
    } catch (error) {
      console.error("Edit fetch error:", error);
    }
  };

  return (
    <div className="modal fade" id="farmerModal" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{"शेतकरी नोंद"}</h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
              ></button>
            </div>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">नाव</label>
                <input
                  type="text"
                  className="form-control"
                  value={farmer}
                  onChange={(e) => setfarmer(e.target.value)}
                  required
                />
              </div>
              {/* जिल्हा */}
              <div className="col-md-6 mb-3">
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
              {/* तालुका */}
              <div className="col-md-6 mb-3">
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
                    setvillcode(""); // reset village
                  }}
                  required
                  // disabled={!dist} // ✅ district select नसेल तर disable
                >
                  <option value="">--select--</option>
                  {opttal.map((i) => (
                    <option key={i.TalukaCode} value={i.TalukaCode}>
                      {i.TalukaName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">गाव</label>

                <select
                  className="form-select"
                  value={villcode} // ✅ correct state
                  onChange={(e) => {
                    const selectedCode = e.target.value;

                    setvillcode(selectedCode);

                    const selectedVillage = optvill.find(
                      (i) => i.VillageCode == selectedCode,
                    );

                    setvill(selectedVillage?.VillageName || "");
                  }}
                  required
                >
                  <option value="">--select--</option>

                  {optvill.map((i) => (
                    <option key={i.VillageCode} value={i.VillageCode}>
                      {i.VillageName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">पत्ता</label>
                <input
                  type="text"
                  className="form-control"
                  value={address}
                  onChange={(e) => setaddress(e.target.value)}
                  required
                />
              </div>{" "}
              <div className="col-md-6 mb-3">
                <label className="form-label">फोन नंबर</label>
                <input
                  type="text"
                  className="form-control"
                  value={phn}
                  maxLength={10}
                  placeholder="Enter mobile number"
                  onChange={(e) => {
                    const value = e.target.value;

                    // allow only numbers
                    if (/^[0-9]*$/.test(value)) {
                      setphn(value);
                    }
                  }}
                  pattern="[6-9]{1}[0-9]{9}"
                  title="Enter valid 10-digit mobile number"
                  required
                />
              </div>
            </div>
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
                      <tr key={item.GrowerCode} className="text-center">
                        <td className="border px-2 py-1">
                          <button
                            type="button"
                            className="btn btn-info flex-fill"
                            onClick={() => handleEdit(item.GrowerCode)}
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
                            onClick={() => handleDelete(item.GrowerCode)}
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
