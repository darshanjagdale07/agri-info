"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function PostHarvestingExpensesModel() {
  const router = useRouter();

  const [optpcode, setoptpcode] = useState([]);
  const [optgcode, setoptgcode] = useState([]);
  const [date, setdate] = useState(new Date().toISOString().split("T")[0]);

  const [PHECode, setPHECode] = useState(null);
  const [loggeduser, setloggeduser] = useState("");
  const [UserData, setUserData] = useState([]);
  /////////////////////
  const [tccode, settccode] = useState("");

  const [lqty, setlqty] = useState("");
  const [lrate, setlrate] = useState("");
  const [remark, setremark] = useState("");

  const [gcode, setgcode] = useState("");
  const [ammount, setammount] = useState("");
  const [plantationCode, setPlantationCode] = useState("");
  /////////////////

  //preparation list

  //plantationcode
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

  useEffect(() => {
    loadPlantation();
  }, []);
  //get unit code
  useEffect(() => {
    fetch(`/api/TakeCareLabourExpensesdata?endpoint=getgender`)
      .then((res) => res.json())
      .then((json) => {
        // const data = json.recordset ?? [];
        setoptgcode(json.data ?? []);
      })
      .catch(() => setoptgcode([]));
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch(
        "/api/PostHarvestingExpensesdata?endpoint=getuserdata",
      );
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
    // setSurveyNo("");
    setdate("");
    // settccode(selectedUser.TakeCareCode || "");

    setremark("");
    setlqty("");

    setPlantationCode("");

    setlrate("");
    setammount("");

    setgcode("");

    setPHECode(null);
    //setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("PostHarvestingExpensesModel");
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
    if (!confirm("Do you want to delete  expenses?")) return;

    try {
      const res = await fetch(
        `/api/PostHarvestingExpensesdata?endpoint=deleteuser&id=${id}`,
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

      alert(" deleted successfully");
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
      if (!plantationCode) {
        alert("Please fill all required fields");
        return;
      }

      let url =
        "/api/PostHarvestingExpensesdata?endpoint=insertpostharvestingexpense";
      let method = "POST";

      // ✅ use let so we can reassign later
      let payload = {
        TrDate: date,
        PlantationCode: Number(plantationCode),
        LabourQty: Number(lqty),
        Gender: Number(gcode),
        LabourRate: Number(lrate),
        Amount: Number(lqty) * Number(lrate),
        Remark: remark || "",
        CreatedUser: loggeduser,
      };

      // 🔁 EDIT MODE → UPDATE
      if (PHECode) {
        url =
          "/api/PostHarvestingExpensesdata?endpoint=updatepostharvestingexpense";
        method = "PUT";

        payload = {
          pheCode: Number(PHECode),
          trDate: date,
          plantationCode: Number(plantationCode || 0),
          labourQty: Number(lqty || 0),
          gender: Number(gcode || 0),
          labourRate: Number(lrate || 0),
          amount: Number(lqty || 0) * Number(lrate || 0),
          remark: remark || "",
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
        PHECode
          ? "Expense updated successfully"
          : "Expense inserted successfully",
      );

      resetForm();
      setPHECode(null); // ✅ VERY IMPORTANT
      fetchUsers();
    } catch (error) {
      console.error("Fetch Error:", error);
      alert("Server error");
    }
  };
  // ✅ handle edit
  const handleEdit = async (id) => {
    try {
      const res = await fetch(
        `/api/PostHarvestingExpensesdata?endpoint=searchuser&id=${id}`,
      );

      //const json = await res.json();
      const json = await res.json();
      console.log(json);
      if (!json.data || json.data.length === 0) {
        alert("User not found");
        return;
      }

      const selectedUser = json.data[0];
      console.log(selectedUser);
      // ✅ EXPECTED MAPPING

      //setSurveyNo(selectedUser.SurveyNo || "");
      setdate(new Date(selectedUser.TrDate).toISOString().split("T")[0]);
      // settccode(selectedUser.TakeCareCode || "");

      setremark(selectedUser.Remark);
      setlqty(selectedUser.LabourQty || "");

      setPlantationCode(selectedUser.PlantationCode);

      setlrate(selectedUser.LabourRate || "");
      setammount(selectedUser.Amount || "");

      setgcode(selectedUser.Gender);
      setPHECode(selectedUser.PHECode);
    } catch (error) {
      console.error("Edit fetch error:", error);
    }
  };

  return (
    <div className="modal fade" id="PostHarvestingExpensesModel" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{"तोडणी पश्चात खर्च"}</h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
              ></button>
            </div>

            <div className="row">
              {/*  */}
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
              <div className="col-md-6 mb-3">
                <label className="form-label">पिक</label>
                <select
                  onClick={loadPlantation}
                  className="form-select"
                  value={plantationCode}
                  onChange={(e) => {
                    setPlantationCode(Number(e.target.value));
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
                <label className="form-label"> मजूर</label>
                <input
                  type="number"
                  className="form-control"
                  value={lqty}
                  onChange={(e) => setlqty(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Gender</label>

                <select
                  className="form-select"
                  value={gcode} // ✅ correct state
                  onChange={(e) => {
                    setgcode(e.target.value);
                  }}
                  required
                >
                  <option>--select--</option>

                  {optgcode.map((i) => (
                    <option key={i.GenderCode} value={i.GenderCode}>
                      {i.GenderName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">दर</label>
                <input
                  type="number"
                  className="form-control"
                  value={lrate}
                  onChange={(e) => setlrate(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">रक्कम</label>
                <input
                  type="number"
                  className="form-control"
                  value={Math.round(lqty * lrate)}
                  readOnly
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Remark</label>
                <input
                  type="text"
                  className="form-control"
                  value={remark}
                  onChange={(e) => setremark(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary mb-3">
              {PHECode ? "अपडेट करा" : "नोंदणी करा"}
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
                      <tr key={item.POFCode} className="text-center">
                        <td className="border px-2 py-1">
                          <button
                            type="button"
                            className="btn btn-info flex-fill"
                            onClick={() => handleEdit(item.PHECode)}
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
                            onClick={() => handleDelete(item.PHECode)}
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
