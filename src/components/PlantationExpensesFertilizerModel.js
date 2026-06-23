"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function PlantationExpensesFertilizerModel() {
  const router = useRouter();

  const [optpcode, setoptpcode] = useState([]);
  const [optftCode, setoptftCode] = useState([]);
  const [optfcode, setoptfcode] = useState([]);
  const [optunitcode, setoptunitcode] = useState([]);

  const [date, setdate] = useState(new Date().toISOString().split("T")[0]);

  const [TCECode, setTCECode] = useState(null);
  const [loggeduser, setloggeduser] = useState("");
  const [UserData, setUserData] = useState([]);
  /////////////////////
  const [plantationName, setplantationName] = useState("");

  const [ftype, setftype] = useState("");
  const [unit, setunit] = useState("");
  const [qty, setqty] = useState("");
  const [rate, setrate] = useState("");
  const [ammount, setammount] = useState("");
  const [company, setcompany] = useState("");
  const [shop, setshop] = useState("");
  const [fcode, setfcode] = useState("");
  const [billno, setbillno] = useState("");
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
    fetch("/api/Fertilizerdata?endpoint=getFertilizerType")
      .then((res) => res.json())
      .then((json) => {
        const data = Array.isArray(json)
          ? json
          : Array.isArray(json.data)
            ? json.data
            : [];
        console.log(data);
        setoptftCode(data);
      })
      .catch(() => setoptftCode([]));
  }, []);

  //fatch fertlizer list

  useEffect(() => {
    if (!ftype) {
      setoptfcode([]);
      return;
    }

    fetch(
      `/api/PlantationExpensesFertilizerdata?endpoint=getfertilizerlist&fertilizerTypeCode=${ftype}`,
    )
      .then((res) => res.json())
      .then((json) => {
        const data = json?.recordset || [];
        console.log("fertilizer:", data);
        setoptfcode(data);
      })
      .catch((error) => {
        console.error("Error fetching fertilizer list:", error);
        setoptfcode([]);
      });
  }, [ftype]);
  //get unit code
  useEffect(() => {
    fetch(`/api/PlantationExpensesFertilizerdata?endpoint=getunitlist`)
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
      const res = await fetch(
        "/api/PlantationExpensesFertilizerdata?endpoint=getuserdata",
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
    setdate(new Date().toISOString().split("T")[0]);
    setfcode("");
    setftype("");
    setqty("");
    setunit("");
    setrate("");
    setammount("");
    setcompany("");
    setshop("");
    setbillno("");
    setTCECode(null);
    //setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById(
      "PlantationExpensesFertilizerModel",
    );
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
    if (!confirm("Do you want to delete this plantaion fertilizer expenses?"))
      return;

    try {
      const res = await fetch(
        `/api/PlantationExpensesFertilizerdata?endpoint=deleteuser&id=${id}`,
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
      if (!plantationName || !fcode || !unit) {
        alert("Please fill all required fields");
        return;
      }

      let url =
        "/api/PlantationExpensesFertilizerdata?endpoint=insertplantationexpensefertilizer";
      let method = "POST";

      let payload = {
        trDate: date,
        plantationCode: Number(plantationName),
        fertilizerCode: Number(fcode),
        unitCode: Number(unit),
        qty: Number(qty),
        rate: Number(rate),
        amount: Number(qty) * Number(rate),
        company: company || null,
        shop: shop || null,
        billNo: billno,
        createdUser: loggeduser,
      };

      // 🔁 EDIT MODE → UPDATE
      if (TCECode) {
        url =
          "/api/PlantationExpensesFertilizerdata?endpoint=updateplantationexpensefertilizer";
        method = "PUT";

        payload = {
          pefCode: Number(TCECode), // 🔑 PRIMARY KEY
          trDate: date,
          plantationCode: Number(plantationName),
          fertilizerCode: Number(fcode),
          unitCode: Number(unit),
          qty: Number(qty),
          rate: Number(rate),
          amount: Number(qty) * Number(rate),
          company: company || null,
          shop: shop || null,
          billNo: billno,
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
        TCECode
          ? "Fertilizer expense updated successfully"
          : "Fertilizer expense inserted successfully",
      );

      resetForm();
      setTCECode(null); // ✅ VERY IMPORTANT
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
        `/api/PlantationExpensesFertilizerdata?endpoint=searchuser&id=${id}`,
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
      setplantationName(selectedUser.PlantationCode || "");
      setfcode(selectedUser.FertilizerCode);
      setftype(selectedUser.FertilizerTypeCode);
      setqty(selectedUser.Qty || "");
      //setunit(selectedUser.UnitCode);
      setunit(selectedUser.UnitCode || "");
      //setbillno(selectedUser.BillNo);
      setbillno(selectedUser.BillNo || "");
      setrate(selectedUser.Rate || "");
      setammount(selectedUser.Amount || "");
      setcompany(selectedUser.Company);
      setshop(selectedUser.Shop);
      setTCECode(selectedUser.PEFCode);
    } catch (error) {
      console.error("Edit fetch error:", error);
    }
  };

  return (
    <div
      className="modal fade"
      id="PlantationExpensesFertilizerModel"
      tabIndex="-1"
    >
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{"लागवड खत खर्च"}</h5>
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
                <label className="form-label">बिल नंबर</label>
                <input
                  type="text"
                  className="form-control"
                  value={billno}
                  onChange={(e) => setbillno(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">खताचा प्रकार</label>
                <select
                  className="form-select"
                  value={ftype}
                  onChange={(e) => setftype(e.target.value)}
                  required
                >
                  <option value="">--select--</option>
                  {optftCode.map((i) => (
                    <option
                      key={i.FertilizerTypeCode}
                      value={i.FertilizerTypeCode}
                    >
                      {i.FertilizerType}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">खत</label>

                <select
                  className="form-select"
                  value={fcode} // ✅ correct state
                  onChange={(e) => {
                    const selectedCode = e.target.value;

                    setfcode(selectedCode);
                  }}
                  required
                >
                  <option value="">--select--</option>

                  {optfcode.map((i) => (
                    <option key={i.FertilizerCode} value={i.FertilizerCode}>
                      {i.FertilizerName}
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
              {TCECode ? "अपडेट करा" : "नोंदणी करा"}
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
                            onClick={() => handleEdit(item.PEFCode)}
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
                            onClick={() => handleDelete(item.PEFCode)}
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
