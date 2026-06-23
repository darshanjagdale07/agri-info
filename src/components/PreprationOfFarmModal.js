"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function FarmModal() {
  const router = useRouter();

  const [optpcode, setoptpcode] = useState([]);
  const [optpreparationlist, setoptpreparationlist] = useState([]);
  const [optpreparationtype, setoptpreparationtype] = useState([]);
  const [unitlist, setunitlist] = useState([]);

  const [date, setdate] = useState(new Date().toISOString().split("T")[0]);

  const [POFCode, setPOFCode] = useState(null);
  const [loggeduser, setloggeduser] = useState("");
  const [UserData, setUserData] = useState([]);
  /////////////////////
  const [plantationName, setplantationName] = useState("");
  const [farmpreparation, setfarmpreparation] = useState("");
  const [farmresourcetion, setfarmresourcetion] = useState("");
  const [unit, setunit] = useState("");
  const [qty, setqty] = useState("");
  const [rate, setrate] = useState("");
  const [ammount, setammount] = useState("");
  /////////////////

  useEffect(() => {
    loadPlantation();
  }, []);
  //preparation list
  useEffect(() => {
    fetch(`/api/PreprationOfFarmdata?endpoint=getpreparationlist`)
      .then((res) => res.json())
      .then((json) => {
        //const data = json.recordset ?? [];
        setoptpreparationlist(json.data ?? []);
      })
      .catch(() => setoptpreparationlist([]));
  }, []); //

  useEffect(() => {
    fetch(`/api/PreprationOfFarmdata?endpoint=getfarmresourcelist`)
      .then((res) => res.json())
      .then((json) => {
        // const data = json.recordset ?? [];
        setoptpreparationtype(json.data ?? []);
      })
      .catch(() => setoptpreparationtype([]));
  }, []); //

  useEffect(() => {
    fetch(`/api/PreprationOfFarmdata?endpoint=getunitlist`)
      .then((res) => res.json())
      .then((json) => {
        // const data = json.recordset ?? [];
        setunitlist(json.data ?? []);
      })
      .catch(() => setunitlist([]));
  }, []);
  //get farmer list

  // ✅ Fetch user types

  // ✅ Fetch users
  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/PreprationOfFarmdata?endpoint=getuserdata");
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
    setplantationName("");
    // setSurveyNo("");
    setfarmpreparation("");
    setdate("");
    setfarmresourcetion("");
    setunit("");
    setunit("");
    setqty("");
    setrate("");
    setammount("");
    setPOFCode(null);
    //setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("PreprationOfFarmModal");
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
    if (!confirm("Do you want to delete this pre plantation?")) return;

    try {
      const res = await fetch(
        `/api/PreprationOfFarmdata?endpoint=deleteuser&id=${id}`,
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
      if (!plantationName || !farmpreparation || !date || !farmresourcetion) {
        alert("Please fill all required fields");
        return;
      }
      let url = "/api/PreprationOfFarmdata?endpoint=insertpreparationoffarm";
      let method = "POST";

      let payload = {
        plantationCode: Number(plantationName), //
        fpCode: Number(farmpreparation),
        trDate: date,
        resourceCode: Number(farmresourcetion),
        unitCode: Number(unit),
        qty: Number(qty),
        rate: Number(rate),
        amount: Number(qty * rate),
        createdUser: loggeduser,
      };

      // edit mode → update
      if (POFCode) {
        url = "/api/PreprationOfFarmdata?endpoint=updatepreparationoffarm";
        method = "PUT";

        payload = {
          pofCode: Number(POFCode), // ✅ @POFCode (PK)
          plantationCode: Number(plantationName), // ✅ @PlantationCode
          fpCode: Number(farmpreparation),
          trDate: date, // YYYY-MM-DD
          resourceCode: Number(farmresourcetion),
          unitCode: Number(unit),
          qty: Number(qty),
          rate: Number(rate),
          amount: Number(qty * rate), // ✅ safer
          modifyUser: loggeduser, // ✅ FIXED case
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
        POFCode ? "User updated successfully" : "User registered successfully",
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
      const res = await fetch(
        `/api/PreprationOfFarmdata?endpoint=searchuser&id=${id}`,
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
      setplantationName(selectedUser.PlantationName || "");
      //setSurveyNo(selectedUser.SurveyNo || "");
      setplantationName(selectedUser.PlantationCode || "");
      setfarmpreparation(selectedUser.FPCode);
      setdate(new Date(selectedUser.TrDate).toISOString().split("T")[0]);
      setfarmresourcetion(selectedUser.ResourceCode || "");
      setunit(selectedUser.UnitCode);
      setqty(selectedUser.Quantity || "");
      setrate(selectedUser.Rate || "");
      setammount(selectedUser.Amount || "");
      setPOFCode(selectedUser.POFCode);
    } catch (error) {
      console.error("Edit fetch error:", error);
    }
  };
  const loadPlantation = () => {
    fetch("/api/PreprationOfFarmdata?endpoint=getplantationname")
      .then((res) => res.json())
      .then((json) => {
        const data = Array.isArray(json)
          ? json
          : Array.isArray(json.data)
            ? json.data
            : [];

        setoptpcode(data);
      })
      .catch(() => setoptpcode([]));
  };
  return (
    <div className="modal fade" id="PreprationOfFarmModal" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{"पूर्व लागवड मशागत"}</h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
              ></button>
            </div>

            <div className="row">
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
                <label className="form-label">शेत पूर्वतयारी</label>
                <select
                  className="form-select"
                  value={farmpreparation}
                  onChange={(e) => {
                    setfarmpreparation(Number(e.target.value));
                  }}
                  required
                >
                  <option>--select--</option>
                  {optpreparationlist.map((i) => (
                    <option key={i.FPCode} value={i.FPCode}>
                      {i.FPName}
                    </option>
                  ))}
                </select>
              </div>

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
                <label className="form-label">शेत तयारीचे साधन</label>

                <select
                  className="form-select"
                  value={farmresourcetion} // ✅ correct state
                  onChange={(e) => {
                    const selectedCode = e.target.value;

                    setfarmresourcetion(selectedCode);

                    const selectedVillage = optpreparationtype.find(
                      (i) => i.ResourceCode == selectedCode,
                    );
                  }}
                  required
                >
                  <option value="">--select--</option>

                  {optpreparationtype.map((i) => (
                    <option key={i.ResourceCode} value={i.ResourceCode}>
                      {i.ResourceTypeName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">प्रमाण</label>

                <select
                  className="form-select"
                  value={unit} // ✅ correct state
                  onChange={(e) => {
                    const selectedCode = e.target.value;

                    setunit(selectedCode);

                    const selectedVillage = unitlist.find(
                      (i) => i.UnitCode == selectedCode,
                    );
                  }}
                  required
                >
                  <option>--select--</option>

                  {unitlist.map((i) => (
                    <option key={i.UnitCode} value={i.UnitCode}>
                      {i.UnitName}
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
                <label className="form-label">दर</label>
                <input
                  type="number"
                  className="form-control"
                  value={rate}
                  onChange={(e) => setrate(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">रक्कम</label>
                <input
                  type="number"
                  className="form-control"
                  value={Math.round(qty * rate)}
                  readOnly
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary mb-3">
              {POFCode ? "अपडेट करा" : "नोंदणी करा"}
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
                            onClick={() => handleEdit(item.POFCode)}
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
                            onClick={() => handleDelete(item.POFCode)}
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
