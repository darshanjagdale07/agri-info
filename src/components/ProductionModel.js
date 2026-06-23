"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function ProductionModel() {
  const router = useRouter();

  const [optpcode, setoptpcode] = useState([]);

  const [plantationName, setplantationName] = useState("");
  const [date, setdate] = useState(new Date().toISOString().split("T")[0]);

  const [PDCode, setPDCode] = useState(null);
  const [loggeduser, setloggeduser] = useState("");
  const [UserData, setUserData] = useState([]);
  const [optunit, setOptoptunit] = useState([]);

  const [qty, setqty] = useState("");
  const [rate, setrate] = useState("");

  const [unitCode, setUnitCode] = useState("");
  /////////////////
  useEffect(() => {
    loadPlantation();
  }, []);
  const loadPlantation = () => {
    fetch("/api/PreprationOfFarmdata?endpoint=getplantationname")
      .then((res) => res.json())
      .then((json) => {
        const data = Array.isArray(json)
          ? json
          : Array.isArray(json.data)
            ? json.data
            : [];

        console.log(data);
        setoptpcode(data);
      })
      .catch(() => setoptpcode([]));
  };
  //preparation list

  //get farmer list

  // ✅ Fetch user types

  // ✅ Fetch users
  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/Productiondata?endpoint=getuserdata");
      const json = await res.json();

      const data = Array.isArray(json?.recordset) ? json.recordset : [];

      setUserData(data);
    } catch (error) {
      console.error("Error fetching users:", error);
      setUserData([]);
    }
  };

  useEffect(() => {
    fetch(`/api/IncomeModeldata?endpoint=getunitlist`)
      .then((res) => res.json())
      .then((json) => {
        // const data = json.recordset ?? [];
        setOptoptunit(json.data ?? []);
      })
      .catch(() => setOptoptunit([]));
  }, []);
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
    setplantationName("");
    // setSurveyNo("");

    setdate("");
    setUnitCode("");
    setqty("");

    setPDCode(null);
    //setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("ProductionModel");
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
    if (!confirm("Do you want to delete this Production?")) return;

    try {
      const res = await fetch(
        `/api/Productiondata?endpoint=deleteuser&id=${id}`,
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

      alert("plantation deleted successfully");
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
      if (!plantationName || !date) {
        alert("Please fill all required fields");
        return;
      }

      // ✅ DEFAULT → INSERT
      let url = "/api/Productiondata?endpoint=insertproduction";
      let method = "POST";
      let payload = {
        trDate: date,
        plantationCode: Number(plantationName),

        qty: Number(qty),
        unit: unitCode,

        creditedUser: loggeduser,
      };

      // ✅ EDIT MODE → UPDATE
      if (PDCode) {
        url = "/api/Productiondata?endpoint=updateproduction";
        method = "PUT";

        payload = {
          pdCode: Number(PDCode),
          trDate: date,
          plantationCode: Number(plantationName),

          qty: Number(qty),
          unit: unitCode,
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
        alert("Operation failed");
        return;
      }

      alert(PDCode ? "Updated successfully" : "Inserted successfully");
      resetForm();
      fetchUsers();
    } catch (error) {
      console.error("Submit Error:", error);
      alert("Server error");
    }
  };

  // ✅ handle edit
  const handleEdit = async (PDCode) => {
    try {
      const res = await fetch(
        `/api/Productiondata?endpoint=searchuser&id=${PDCode}`,
      );

      const json = await res.json();
      console.log(json);
      if (!json.data || json.data.length === 0) {
        alert("User not found");
        return;
      }

      const selectedUser = json.data[0];
      console.log(selectedUser);
      // ✅ EXPECTED MAPPING
      setplantationName(selectedUser.PlanationCode || "");
      //setSurveyNo(selectedUser.SurveyNo || "");

      setdate(new Date(selectedUser.TrDate).toISOString().split("T")[0]);

      setqty(selectedUser.Qty);
      setUnitCode(selectedUser.Unit);

      setPDCode(PDCode);
    } catch (error) {
      console.error("Edit fetch error:", error);
    }
  };

  return (
    <div className="modal fade" id="ProductionModel" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{"उत्पादन"}</h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
              ></button>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">दिनांक</label>

                <input
                  type="date"
                  className="form-control"
                  value={date}
                  onChange={(e) => setdate(e.target.value)}
                  required
                />
              </div>
              {/* plantationName */}
              <div className="col-md-6 mb-3">
                <label className="form-label">पिक</label>
                <select
                  onClick={loadPlantation}
                  className="form-select"
                  value={plantationName}
                  onChange={(e) => {
                    setplantationName(Number(e.target.value));
                  }}
                  required
                >
                  <option>--select--</option>
                  {optpcode.map((i) => (
                    <option key={i.PlantationCode} value={i.PlantationCode}>
                      {i.PlantationName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">संख्या</label>
                <input
                  type="number"
                  className="form-control"
                  value={qty}
                  onChange={(e) => setqty(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">प्रमाण</label>
                <select
                  className="form-select"
                  value={unitCode}
                  onChange={(e) => {
                    setUnitCode(Number(e.target.value));
                  }}
                >
                  <option>--select--</option>

                  {optunit.map((i) => (
                    <option key={i.UnitCode} value={i.UnitCode}>
                      {i.UnitName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary mb-3">
              {PDCode ? "अपडेट करा" : "नोंदणी करा"}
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
                      <tr key={item.PDCode} className="text-center">
                        <td className="border px-2 py-1">
                          <button
                            type="button"
                            className="btn btn-info flex-fill"
                            onClick={() => handleEdit(item.PDCode)}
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
                            onClick={() => handleDelete(item.PDCode)}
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
