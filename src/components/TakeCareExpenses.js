"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function TakeCareExpenses() {
  const router = useRouter();

  const [optmedicentype, setoptmedicentype] = useState([]);
  const [optTcode, setoptTcode] = useState([]);
  const [optmcode, setoptmcode] = useState([]);
  const [optunitcode, setoptunitcode] = useState([]);
  const [optpcode, setoptpcode] = useState([]);
  const [date, setdate] = useState(new Date().toISOString().split("T")[0]);

  const [editUserId, setEditUserId] = useState(null);
  const [loggeduser, setloggeduser] = useState("");
  const [UserData, setUserData] = useState([]);
  /////////////////////
  const [tccode, settccode] = useState("");

  const [mtype, setmtype] = useState("");
  const [unit, setunit] = useState("");
  const [qty, setqty] = useState("");
  const [rate, setrate] = useState("");
  const [ammount, setammount] = useState("");
  const [billno, setbillno] = useState("");
  const [company, setcompany] = useState("");
  const [shop, setshop] = useState("");
  const [mcode, setmcode] = useState("");

  const [plantationCode, setPlantationCode] = useState("");

  /////////////////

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
        setoptmedicentype(data);
      })
      .catch(() => setOption([]));
  }, []);

  useEffect(() => {
    fetch("/api/TakeCareExpensesdata?endpoint=gettakecarelist")
      .then((res) => res.json())
      .then((json) => {
        const data = Array.isArray(json)
          ? json
          : Array.isArray(json.data)
            ? json.data
            : [];
        console.log(data);
        setoptTcode(data);
      })
      .catch(() => setoptTcode([]));
  }, []);
  //preparation list

  //fatch fertlizer list

  useEffect(() => {
    if (!mtype) {
      setoptmcode([]);
      return;
    }

    const fetchMedicineList = async () => {
      try {
        const res = await fetch(
          `/api/TakeCareExpensesdata?endpoint=getmedecinelist&id=${mtype}`,
        );

        const json = await res.json();

        const data = json?.data ?? []; // ✅ FIX HERE
        console.log("medicine", data);

        setoptmcode(data);
      } catch (error) {
        console.error("Error fetching medicine list:", error);
        setoptmcode([]);
      }
    };

    fetchMedicineList();
  }, [mtype]);
  //get list of plantation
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
    fetch(`/api/TakeCareExpensesdata?endpoint=getunitlist`)
      .then((res) => res.json())
      .then((json) => {
        // const data = json.recordset ?? [];
        setoptunitcode(json.data ?? []);
      })
      .catch(() => setoptunitcode([]));
  }, []);
  // ✅ Fetch user types

  // ✅ Fetch users
  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/TakeCareExpensesdata?endpoint=getuserdata");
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
    settccode("");
    // setSurveyNo("");
    setdate("");
    setmcode("");
    setmtype("");
    setqty("");
    setPlantationCode("");
    setunit("");
    setrate("");
    setammount("");
    setcompany("");
    setshop("");
    setbillno("");
    setEditUserId(null);
    //setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("TakeCareExpenses");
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
    if (!confirm("Do you want to delete this take care expenses?")) return;

    try {
      const res = await fetch(
        `/api/TakeCareExpensesdata?endpoint=deleteuser&id=${id}`,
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
      if (!mcode) {
        alert("Please fill all required fields");
        return;
      }

      let url = "/api/TakeCareExpensesdata?endpoint=inserttakecareexpense";
      let method = "POST";

      let payload = {
        trDate: date,

        medicineCode: Number(mcode),
        pcode: Number(plantationCode),
        unitCode: Number(unit),
        qty: Number(qty),
        rate: Number(rate),
        amount: Number(qty * rate),
        billNo: billno,
        company: company,
        shop: shop,
        createdUser: loggeduser,
      };

      // 🔁 EDIT MODE → UPDATE
      if (editUserId) {
        url = "/api/TakeCareExpensesdata?endpoint=updatetakecareexpense";
        method = "PUT";

        payload = {
          tceCode: Number(editUserId), // 🔑 PRIMARY KEY (TCECode)
          trDate: date,

          medicineCode: Number(mcode),
          pcode: Number(plantationCode),
          unitCode: Number(unit),
          qty: Number(qty),
          rate: Number(rate),
          amount: Number(qty * rate),
          billNo: billno,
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
        console.error("API Error:", data);
        alert("Operation failed");
        return;
      }

      alert(
        editUserId
          ? " Expense updated successfully"
          : " Expense inserted successfully",
      );

      resetForm();
      setEditUserId(null); // ✅ VERY IMPORTANT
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
        `/api/TakeCareExpensesdata?endpoint=searchuser&id=${id}`,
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
      settccode(selectedUser.TakeCareCode || "");
      setmcode(selectedUser.MedicineCode);
      setmtype(selectedUser.MedicineTypeCode);
      setqty(selectedUser.Qty || "");
      setunit(selectedUser.UnitCode);
      setPlantationCode(selectedUser.PlantationCode);
      setrate(selectedUser.Rate || "");
      setammount(selectedUser.Amount || "");
      setcompany(selectedUser.company);
      setshop(selectedUser.shop);
      setbillno(selectedUser.BillNumber);
      setEditUserId(selectedUser.TCECode);
      setshop(selectedUser.Shop);
      setcompany(selectedUser.Company);
    } catch (error) {
      console.error("Edit fetch error:", error);
    }
  };

  return (
    <div className="modal fade" id="TakeCareExpenses" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{"जोपासना औषध खर्च"}</h5>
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
                <label className="form-label">बिल नंबर</label>
                <input
                  type="text"
                  className="form-control"
                  value={billno}
                  onChange={(e) => setbillno(e.target.value)}
                  required
                />
              </div>

              {/* <div className="col-md-6 mb-3">
                <label className="form-label">जोपासना</label>
                <select
                  className="form-select"
                  value={tccode}
                  onChange={(e) => {
                    settccode(Number(e.target.value));
                  }}
                  required
                >
                  <option>--select--</option>
                  {optTcode.map((i) => (
                    <option key={i.TakeCareCode} value={i.TakeCareCode}>
                      {i.TakeCareName}
                    </option>
                  ))}
                </select>
              </div> */}

              <div className="col-md-6 mb-3">
                <label className="form-label">औषध प्रकार</label>
                <select
                  className="form-select"
                  value={mtype}
                  onChange={(e) => setmtype(e.target.value)}
                  required
                >
                  <option value="">--select--</option>
                  {optmedicentype.map((i) => (
                    <option key={i.MedicineTypeCode} value={i.MedicineTypeCode}>
                      {i.MedicineType}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">औषध</label>

                <select
                  className="form-select"
                  value={mcode} // ✅ correct state
                  onChange={(e) => {
                    const selectedCode = e.target.value;

                    setmcode(selectedCode);
                  }}
                  required
                >
                  <option value="">--select--</option>

                  {optmcode.map((i) => (
                    <option key={i.MedicineCode} value={i.MedicineCode}>
                      {i.MedicineName}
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
                    setunit(e.target.value);
                  }}
                  required
                >
                  <option>--select--</option>

                  {optunitcode.map((i) => (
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
                      <tr key={item.POFCode} className="text-center">
                        <td className="border px-2 py-1">
                          <button
                            type="button"
                            className="btn btn-info flex-fill"
                            onClick={() => handleEdit(item.TCECode)}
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
                            onClick={() => handleDelete(item.TCECode)}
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
