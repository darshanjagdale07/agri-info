"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function HarvestingExpenses() {
  const router = useRouter();

  const [opthvcode, setopthvcode] = useState([]);
  const [optpcode, setoptpcode] = useState([]);
  const [optvrcode, setoptvrcode] = useState([]);
  const [optgcode, setoptgcode] = useState([]);
  const [date, setdate] = useState(new Date().toISOString().split("T")[0]);

  const [HECode, setHECode] = useState(null);
  const [loggeduser, setloggeduser] = useState("");
  const [UserData, setUserData] = useState([]);
  /////////////////////
  const [tccode, settccode] = useState("");

  const [qty, setqty] = useState("");
  const [rate, setrate] = useState("");
  const [gcode, setgcode] = useState("");
  const [ammount, setammount] = useState("");
  const [plantationCode, setPlantationCode] = useState("");
  const [hcode, sethcode] = useState("");
  const isVehicleDisabled = Number(hcode) === 2;
  const [vrcode, setvrcode] = useState("");
  const [cvqty, setcvqty] = useState("");
  const [vcrate, setvcrate] = useState("");

  const [labourqty, setlabourqty] = useState("");
  const [labourate, setlabourate] = useState("");
  /////////////////

  useEffect(() => {
    fetch("/api/harvestingExpensesdata?endpoint=getharvestinglist")
      .then((res) => res.json())
      .then((json) => {
        const data = Array.isArray(json)
          ? json
          : Array.isArray(json.data)
            ? json.data
            : [];
        console.log(data);
        setopthvcode(data);
      })
      .catch(() => setopthvcode([]));
  }, []);
  useEffect(() => {
    fetch("/api/harvestingExpensesdata?endpoint=getvehiclerentlist")
      .then((res) => res.json())
      .then((json) => {
        const data = Array.isArray(json)
          ? json
          : Array.isArray(json.data)
            ? json.data
            : [];
        console.log(data);
        setoptvrcode(data);
      })
      .catch(() => setoptvrcode([]));
  }, []);
  //preparation list

  //plantationcode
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
  // ✅ Fetch user types

  // ✅ Fetch users
  const fetchUsers = async () => {
    try {
      const res = await fetch(
        "/api/harvestingExpensesdata?endpoint=getuserdata",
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
    setdate("");
    setPlantationCode("");
    sethcode("");
    setvcrate("");
    setcvqty("");
    setlabourqty("");
    setgcode("");
    setlabourate("");
    setammount("");
    setvrcode("");

    setHECode(null);
    //setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("HarvestingExpenses");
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
  useEffect(() => {
    if (hcode === 2) {
      setvrcode(4);
      setcvqty(0);
      setvcrate(0);
    }
  }, [hcode]);

  // ✅ delete user
  const handleDelete = async (id) => {
    if (!confirm("Do you want to delete  expenses?")) return;

    try {
      const res = await fetch(
        `/api/harvestingExpensesdata?endpoint=deleteuser&id=${id}`,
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
      if (!hcode) {
        alert("Please fill all required fields");
        return;
      }

      let url = "/api/harvestingExpensesdata?endpoint=insertharvestingexpense";
      let method = "POST";

      let payload = {
        trDate: date,
        plantationCode: Number(plantationCode),
        vehicleHarvesterCode: Number(hcode),
        vehicleRentCode: Number(vrcode ?? 0),
        hQty: Number(cvqty ?? 0),
        hRate: Number(vcrate ?? 0),
        genderCode: Number(gcode ?? 0),
        labourRate: Number(labourate ?? 0),
        labourQty: Number(labourqty ?? 0),
        amount: cvqty * vcrate + labourate * labourqty, // auto calculation
        createdUser: loggeduser,
      };

      // 🔁 EDIT MODE → UPDATE
      if (HECode) {
        url = "/api/harvestingExpensesdata?endpoint=updateharvestingexpense";
        method = "PUT";

        payload = {
          heCode: Number(HECode), // ✅ correct PK
          trDate: date,
          plantationCode: Number(plantationCode), // ✅ correct name
          vehicleHarvesterCode: Number(hcode),
          vehicleRentCode: Number(vrcode),
          hQty: Number(cvqty),
          hRate: Number(vcrate),
          genderCode: Number(gcode),
          labourRate: Number(labourate),
          labourQty: Number(labourqty),
          amount: cvqty * vcrate + labourate * labourqty,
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
        HECode
          ? " Expense updated successfully"
          : " Expense inserted successfully",
      );

      resetForm();
      setHECode(null); // ✅ VERY IMPORTANT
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
        `/api/harvestingExpensesdata?endpoint=searchuser&id=${id}`,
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
      setPlantationCode(selectedUser.PlantationCode || "");

      sethcode(selectedUser.VehicleHarvesterCode);
      setvcrate(selectedUser.HRate || "");
      setcvqty(selectedUser.HQty);
      setlabourqty(selectedUser.LabourQty);

      setgcode(selectedUser.GenderCode || "");
      setlabourate(selectedUser.LabourRate || "");

      setammount(selectedUser.GenderCode);
      setvrcode(selectedUser.VehicleRentCode);
      setHECode(selectedUser.HECode);
    } catch (error) {
      console.error("Edit fetch error:", error);
    }
  };

  return (
    <div className="modal fade" id="HarvestingExpenses" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{"तोडणी खर्च"}</h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
              ></button>
            </div>

            <div className="row">
              {/*  */}
              <div className="col-md-4 mb-3">
                <label className="form-label">दिनांक</label>

                <input
                  type="date"
                  className="form-control"
                  value={date}
                  onChange={(e) => setdate(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-4 mb-3">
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
              <div className="col-md-4 mb-3">
                <label className="form-label">हार्वेस्टर वाहन</label>
                <select
                  className="form-select"
                  value={hcode}
                  onChange={(e) => {
                    sethcode(Number(e.target.value));
                  }}
                  required
                >
                  <option>--select--</option>
                  {opthvcode.map((i) => (
                    <option
                      key={i.VehicleHarvesterCode}
                      value={i.VehicleHarvesterCode}
                    >
                      {i.VehicleHarvesterName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">वाहन भाडे</label>
                <select
                  className="form-select"
                  value={vrcode}
                  onChange={(e) => {
                    setvrcode(Number(e.target.value));
                  }}
                  disabled={hcode === 2}
                  // ✅ condition here
                  required
                >
                  <option>--select--</option>
                  {optvrcode.map((i) => (
                    <option key={i.VehicleRentCode} value={i.VehicleRentCode}>
                      {i.VehicleRent}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">वाहन संख्या</label>
                <input
                  type="number"
                  className="form-control"
                  value={cvqty}
                  onChange={(e) => setcvqty(e.target.value)}
                  disabled={hcode === 2} // ✅ condition here
                  required
                />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">वाहन दर</label>
                <input
                  type="number"
                  className="form-control"
                  value={vcrate}
                  onChange={(e) => setvcrate(e.target.value)}
                  disabled={hcode === 2} // ✅ condition here
                  required
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">मजुर संख्या</label>
                <input
                  type="number"
                  className="form-control"
                  value={labourqty}
                  onChange={(e) => setlabourqty(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-4 mb-3">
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

              <div className="col-md-4 mb-3">
                <label className="form-label">मजुर दर</label>
                <input
                  type="number"
                  className="form-control"
                  value={labourate}
                  onChange={(e) => setlabourate(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">रक्कम</label>
                <input
                  type="number"
                  className="form-control"
                  value={Math.round(cvqty * vcrate + labourate * labourqty)}
                  readOnly
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary mb-3">
              {HECode ? "अपडेट करा" : "नोंदणी करा"}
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
                            onClick={() => handleEdit(item.HECode)}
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
                            onClick={() => handleDelete(item.HECode)}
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
