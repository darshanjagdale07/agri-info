"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function FarmModal() {
  const router = useRouter();

  const [optpcode, setoptpcode] = useState([]);
  const [optfarmMarerial, setoptfarmMarerial] = useState([]);
  const [plantationName, setplantationName] = useState("");
  const [date, setdate] = useState(new Date().toISOString().split("T")[0]);
  const [PlantationType, setPlantationType] = useState("");
  const [PECode, setPECode] = useState(null);
  const [loggeduser, setloggeduser] = useState("");
  const [UserData, setUserData] = useState([]);

  const [company, setcompany] = useState("");
  const [shop, setshop] = useState("");
  const [expType, setexpType] = useState("");
  const [qty, setqty] = useState("");
  const [rate, setrate] = useState("");
  const [ammount, setammount] = useState("");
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
  useEffect(() => {
    fetch(`/api/PlantationExpensesdata?endpoint=getplantationType`)
      .then((res) => res.json())
      .then((json) => {
        //const data = json.recordset ?? [];
        setoptfarmMarerial(json.data ?? []);
      })
      .catch(() => setoptfarmMarerial([]));
  }, []); //

  //get farmer list

  // ✅ Fetch user types

  // ✅ Fetch users
  const fetchUsers = async () => {
    try {
      const res = await fetch(
        "/api/PlantationExpensesdata?endpoint=getuserdata",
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
    setplantationName("");
    // setSurveyNo("");
    setPlantationType("");
    setexpType("");
    setdate("");
    setcompany("");
    setshop("");
    setqty("");
    setrate("");
    setammount("");
    setPECode(null);
    //setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("PlantationExpenses");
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
        `/api/PlantationExpensesdata?endpoint=deleteuser&id=${id}`,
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
      let url = "/api/PlantationExpensesdata?endpoint=insertplantationexpense";
      let method = "POST";
      let payload = {
        trDate: date,
        plantationCode: Number(plantationName),
        plantationTypeCode: Number(PlantationType),
        expType: expType,
        qty: Number(qty),
        rate: Number(rate),
        amount: Math.round(qty * rate),
        company: company,
        shop: shop,
        createdUser: loggeduser,
      };

      // ✅ EDIT MODE → UPDATE
      if (PECode) {
        url = "/api/PlantationExpensesdata?endpoint=updateplantationexpense";
        method = "PUT";

        payload = {
          peCode: Number(PECode),
          trDate: date,
          plantationCode: Number(plantationName),
          plantationTypeCode: Number(PlantationType),
          expType: expType,
          qty: Number(qty),
          rate: Number(rate),
          amount: Math.round(qty * rate),
          company: company,
          shop: shop,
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

      alert(PECode ? "Updated successfully" : "Inserted successfully");
      resetForm();
      fetchUsers();
    } catch (error) {
      console.error("Submit Error:", error);
      alert("Server error");
    }
  };

  // ✅ handle edit
  const handleEdit = async (PECode) => {
    try {
      const res = await fetch(
        `/api/PlantationExpensesdata?endpoint=searchuser&id=${PECode}`,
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
      setplantationName(selectedUser.PlantationCode || "");
      //setSurveyNo(selectedUser.SurveyNo || "");

      setPlantationType(selectedUser.PlantationTypeCode);
      setdate(new Date(selectedUser.TrDate).toISOString().split("T")[0]);
      setexpType(selectedUser.ExpType || "");
      setqty(selectedUser.Qty);
      setrate(selectedUser.Rate || "");
      setammount(selectedUser.Amount || "");
      setcompany(selectedUser.Company || "");
      setshop(selectedUser.Shop || "");
      setPECode(PECode);
    } catch (error) {
      console.error("Edit fetch error:", error);
    }
  };

  return (
    <div className="modal fade" id="PlantationExpenses" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{"लागवड खर्च"}</h5>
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
                <label className="form-label">शेती साहित्य</label>
                <select
                  className="form-select"
                  value={PlantationType}
                  onChange={(e) => {
                    setPlantationType(Number(e.target.value));
                  }}
                  required
                >
                  <option>--select--</option>
                  {optfarmMarerial.map((i) => (
                    <option
                      key={i.PlantationTypeCode}
                      value={i.PlantationTypeCode}
                    >
                      {i.PlantationType}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">साहित्याचा तपशील</label>
                <input
                  type="text"
                  className="form-control"
                  value={expType}
                  onChange={(e) => setexpType(e.target.value)}
                  required
                />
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

              <div className="col-md-6 mb-3">
                <label className="form-label">कंपनी</label>
                <input
                  type="text"
                  className="form-control"
                  value={company}
                  onChange={(e) => setcompany(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">दुकान</label>
                <input
                  type="text"
                  className="form-control"
                  value={shop}
                  onChange={(e) => setshop(e.target.value)}
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary mb-3">
              {PECode ? "अपडेट करा" : "नोंदणी करा"}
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
                            onClick={() => handleEdit(item.PECode)}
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
                            onClick={() => handleDelete(item.PECode)}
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
