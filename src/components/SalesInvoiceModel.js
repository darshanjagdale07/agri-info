"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function SalesInvoiceModel() {
  const router = useRouter();
  const [optpcode, setoptpcode] = useState([]);
  const [optunit, setOptoptunit] = useState([]);
  const [optquality, setoptquality] = useState([]);
  const [optpartycode, setoptpartycode] = useState([]);
  const [date, setdate] = useState(new Date().toISOString().split("T")[0]);

  const [loggeduser, setloggeduser] = useState("");
  const [UserData, setUserData] = useState([]);
  const [UserData1, setUserData1] = useState([]);
  /////////////////////

  const [lqty, setlqty] = useState("");

  const [trate, settrate] = useState("");
  const [lrate, setlrate] = useState("");
  const [gcode, setgcode] = useState("");
  const [Trader, setTrader] = useState("");
  const [remark, setremark] = useState("");
  const [ammount, setammount] = useState("");

  const [plantationCode, setPlantationCode] = useState("");
  const [qualityCode, setqualityCode] = useState("");
  const [unitCode, setUnitCode] = useState("");
  const [qty, setqty] = useState("");
  const [rate, setrate] = useState("");
  const [editIndex, setEditIndex] = useState(null);
  const totalAmount = UserData1.reduce(
    (total, item) => total + Number(item.Amount || 0),
    0,
  );

  const [additionE, setadditionE] = useState("");
  const [loadingC, setloadingC] = useState("");
  const [transportc, settransportc] = useState("");
  const AmmontRecevied = Math.max(
    0,
    totalAmount - (Number(additionE) + Number(loadingC) + Number(transportc)),
  );
  const [vehicleno, setvehicleno] = useState("");
  /////////////////

  const [siCode, setsiCode] = useState(null);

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
  //trader code
  const loadPartyMasterNameList = () => {
    fetch("/api/soldexpencesdata?endpoint=getPartyMasterNameList")
      .then((res) => res.json())
      .then((json) => {
        const data = Array.isArray(json)
          ? json
          : Array.isArray(json.data)
            ? json.data
            : [];

        console.log(data);
        setoptpartycode(data);
      })
      .catch(() => setoptpartycode([]));
  };

  useEffect(() => {
    loadPartyMasterNameList();
  }, []);
  //get unit code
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
    fetch(`/api/salesInvoicedata?endpoint=getSalesInvoiceQualityList`)
      .then((res) => res.json())
      .then((json) => {
        // const data = json.recordset ?? [];
        setoptquality(json.data ?? []);
      })
      .catch(() => setoptquality([]));
  }, []);
  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/salesInvoicedata?endpoint=getuserdata");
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
    setlrate("");
    settrate("");
    setlqty("");
    // setSurveyNo("");
    setdate("");
    setgcode("");
    setPlantationCode("");
    setremark("");
    setammount("");
    setTrader("");
    setloadingC("");
    setadditionE("");
    setloadingC("");
    settransportc("");
    setUserData1([]);
    setsiCode(null);
    setvehicleno("");
    setUnitCode("");
    setqty("");
    setrate("");
    setqualityCode("");
    //setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("SalesInvoiceModel");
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
  const handleAdd = () => {
    // if (!plantationCode || !unitCode || !qty || !rate) {
    //   alert(" Please fill all fields");
    //   return;
    // }

    const newRow = {
      Plantation: optpcode.find((p) => p.PlantationCode === plantationCode)
        ?.PlantationName,

      Unit: optunit.find((u) => u.UnitCode === unitCode)?.UnitName,

      Quantity: Number(qty),

      Quality: optquality.find((q) => q.QualityCode === qualityCode)?.Quality, // display

      QualityCode: qualityCode, // ✅ DB value

      PlantationCode: plantationCode,
      UnitCode: unitCode,
    };

    if (editIndex !== null) {
      // ✅ UPDATE MODE
      const updatedData = [...UserData1];
      updatedData[editIndex] = newRow;
      setUserData1(updatedData);
      setEditIndex(null);
    } else {
      // ✅ INSERT MODE
      setUserData1([...UserData1, newRow]);
    }

    // Clear fields
    setPlantationCode("");
    setUnitCode("");
    setqty("");
    setrate("");
    setqualityCode("");
  };
  const handleEdit2 = (index) => {
    const selected = UserData1[index];

    // PlantationCode find करून परत set कर
    const plantationObj = optpcode.find(
      (p) => p.PlantationName === selected.Plantation,
    );

    const unitObj = optunit.find((u) => u.UnitName === selected.Unit);

    setPlantationCode(plantationObj?.PlantationCode || "");
    setUnitCode(unitObj?.UnitCode || "");
    setqty(selected.Quantity);
    setqualityCode(selected.QualityCode);

    setEditIndex(index);
  };
  const handleDelete2 = (index) => {
    if (!confirm("Do you want to delete this record?")) return;

    const updatedData = UserData1.filter((_, i) => i !== index);
    setUserData1(updatedData);

    // If deleting currently editing row
    if (editIndex === index) {
      setEditIndex(null);
      setPlantationCode("");
      setUnitCode("");
      setqty("");
      setrate("");
    }
  };

  // ✅ delete user
  const handleDelete = async (id) => {
    if (!confirm("Do you want to delete  expenses?")) return;

    try {
      const res = await fetch(
        `/api/salesInvoicedata?endpoint=deleteuser&id=${id}`,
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
  const additional = Number(additionE || 0);
  const loading = Number(loadingC || 0);
  const transport = Number(transportc || 0);

  const total = additional + loading + transport;
  const receivedAmount = Math.max(0, totalAmount - total);

  // ✅ insert/update user
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!siCode) {
        InsertMaster();
      } else {
        UpdateMatser();
      }
      resetForm();
      setsiCode(null); // ✅ VERY IMPORTANT
      fetchUsers();
    } catch (error) {
      console.error("Fetch Error:", error);
      alert("Server error");
    }
  };

  const InsertMaster = async () => {
    let url = "/api/salesInvoicedata?endpoint=insertmastersalesinvoice";
    let method = "POST";

    let payload = {
      trDate: date,
      partyCode: Number(Trader),
      vehicleNo: vehicleno || "",

      createdUser: loggeduser,
      modifyUser: loggeduser,
    };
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
    } else {
      const insertedSICode = data?.data?.[0]?.SICode;
      if (!insertedSICode) {
        console.error("Insert response missing SICode", data);
        alert("Insert succeeded but could not retrieve the inserted SICode.");
        return;
      }

      await InsertSubMasterSalesInvoices(insertedSICode);
      alert("Insert Successfully " + insertedSICode);
    }
  };

  const UpdateMatser = async () => {
    if (!siCode) {
      alert("Cannot update: missing Sales Invoice code.");
      return;
    }

    if (!date) {
      alert("Please enter a valid date.");
      return;
    }

    if (!Trader) {
      alert("Please select a trader.");
      return;
    }

    if (!vehicleno?.trim()) {
      alert("Please enter a vehicle number.");
      return;
    }

    if (!loggeduser?.trim()) {
      alert("User session is missing. Please log in again.");
      return;
    }

    let url = "/api/salesInvoicedata?endpoint=updatemastersalesinvoice";
    let method = "PUT";

    const payload = {
      siCode: Number(siCode),
      trDate: date,
      partyCode: Number(Trader),
      vehicleNo: vehicleno,
      modifyUser: loggeduser || "",
    };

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
    } else {
      ////console.log("API Sucess:", data);
      await InsertSubMasterSalesInvoices(siCode);
      alert("Updated Sucessfully" + siCode);
    }
  };

  const InsertSubMasterSalesInvoices = async (siCode) => {
    //console.log("check:" + mcode);
    console.clear();
    console.log(UserData1);
    for (let item of UserData1) {
      if (!item.PlantationCode || !item.UnitCode) {
        console.error("Invalid Plantation or Unit:", item);
        continue;
      }

      await fetch(
        "/api/salesInvoicedata?endpoint=insertsubmastersalesinvoice",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            siCode: siCode,
            plantationCode: item.PlantationCode,
            qty: item.Quantity,
            unit: item.UnitCode,
            quality: item.QualityCode,
          }),
        },
      );
    }
  };

  // ✅ handle edit
  const handleEdit = async (id) => {
    try {
      const res = await fetch(
        `/api/salesInvoicedata?endpoint=searchuser&id=${id}`,
      );

      const json = await res.json();
      ////console.log("API Response:", json);

      // ✅ check master instead of data
      if (!json.master || json.master.length === 0) {
        alert("User not found");
        return;
      }

      // ✅ master is array → take first record
      const selectedUser = json.master[0];

      ////console.log("Selected User:", selectedUser);

      // ✅ set sub master list
      setUserData1(json.subMaster || []);

      // ✅ map fields properly
      setdate(
        selectedUser.TrDate
          ? new Date(selectedUser.TrDate).toISOString().split("T")[0]
          : "",
      );

      setTrader(selectedUser.partyCode ?? "");
      setvehicleno(selectedUser.VehicleNo ?? "");
      setadditionE(selectedUser.AdditionalExpenses ?? "");
      setsiCode(selectedUser.SICode ?? null);
    } catch (error) {
      console.error("Edit fetch error:", error);
    }
  };

  const columnsToShow = [0, 1, 2, 3];
  console.log("siCode:", siCode);
  console.log("modifyUser:", loggeduser);
  const ConfirmInvoice = async (invoiceCode) => {
    if (!confirm("Do you want to confirm the invoice and update expenses?"))
      return;
    if (!invoiceCode) {
      console.error("ConfirmInvoice called without SICode", invoiceCode);
      alert("Unable to confirm invoice: missing SICode.");
      return;
    }

    const res = await fetch(
      "/api/salesInvoicedata?endpoint=confirmmastersalesinvoice",
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          siCode: invoiceCode,
          modifyUser: loggeduser,
        }),
      },
    );

    const data = await res.json();

    if (!res.ok) {
      console.error("Confirm invoice failed", data);
      alert("Confirm Failed");
      return;
    }

    alert("Invoice Confirmed Successfully");
    fetchUsers();
  };
  const checkConfirm = async (siCode) => {
    const res = await fetch(
      `/api/salesInvoicedata?endpoint=checksalesinvoiceconfirm&siCode=${siCode}`,
    );

    const data = await res.json();

    if (data.confirm === 1) {
      alert("Invoice Confirmed. Edit not allowed.");
      return false;
    }

    return true;
  };
  return (
    <div className="modal fade" id="SalesInvoiceModel" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{"विक्री चलन"}</h5>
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
                <label className="form-label">व्यापारी</label>
                <select
                  onClick={loadPartyMasterNameList}
                  className="form-select"
                  value={Trader}
                  onChange={(e) => {
                    setTrader(Number(e.target.value));
                  }}
                  required
                >
                  <option>--select--</option>

                  {optpartycode.map((i) => (
                    <option key={i.PartyCode} value={i.PartyCode}>
                      {i.PartyName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label"> वाहन नंबर</label>
                <input
                  type="text"
                  className="form-control"
                  value={vehicleno}
                  onChange={(e) => setvehicleno(e.target.value)}
                  required
                />
              </div>

              <h5>पिक तपशील</h5>
              <div className="row"></div>
              <div className="col-md-2 mb-4">
                <label className="form-label">पिक </label>
                <select
                  onClick={loadPlantation}
                  className="form-select"
                  value={plantationCode}
                  onChange={(e) => {
                    setPlantationCode(Number(e.target.value));
                  }}
                >
                  <option value="">--select--</option>

                  {optpcode.map((i) => (
                    <option key={i.PlantationCode} value={i.PlantationCode}>
                      {i.PlantationName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-2 mb-4">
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
              <div className="col-md-2 mb-4">
                <label className="form-label">संख्या</label>
                <input
                  type="number"
                  className="form-control"
                  value={qty}
                  onChange={(e) => setqty(e.target.value)}
                />
              </div>
              <div className="col-md-2 mb-4">
                <label className="form-label">मालाची प्रत </label>
                <select
                  onClick={loadPlantation}
                  className="form-select"
                  value={qualityCode}
                  onChange={(e) => {
                    setqualityCode(Number(e.target.value));
                  }}
                >
                  <option value="">--select--</option>

                  {optquality.map((i) => (
                    <option key={i.QualityCode} value={i.QualityCode}>
                      {i.Quality}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <button
                  type="button"
                  className="btn btn-success mb-3"
                  onClick={handleAdd}
                  disabled={!plantationCode || !unitCode}
                >
                  {" "}
                  OK
                </button>
              </div>
            </div>
            <div />

            <div className="table-responsive">
              <table className="table table-bordered">
                <thead className="bg-gray-100">
                  <tr>
                    {UserData1 && UserData1.length > 0 ? (
                      columnsToShow.map((colIndex) => (
                        <th key={colIndex} className="border px-2 py-1">
                          {Object.keys(UserData1[0])[colIndex]}
                        </th>
                      ))
                    ) : (
                      <th className="border px-2 py-1">No Data</th>
                    )}
                    <th className="border px-2 py-1">Delete</th>
                  </tr>
                </thead>

                <tbody>
                  {UserData1 && UserData1.length > 0 ? (
                    UserData1.map((item, index) => (
                      <tr key={item.POFCode} className="text-center">
                        {columnsToShow.map((colIndex) => (
                          <td key={colIndex} className="border px-2 py-1">
                            {item[Object.keys(UserData1[0])[colIndex]]}
                          </td>
                        ))}

                        <td className="border px-2 py-1">
                          <button
                            type="button"
                            className="btn btn-danger flex-fill"
                            onClick={() => handleDelete2(index)}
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
            <div className="text-start mt-2"></div>

            <div>
              <button type="submit" className="btn btn-primary mb-3">
                {siCode ? "अपडेट करा" : "नोंदणी करा"}
              </button>
            </div>
            <div className="table-responsive">
              <table className="table table-bordered">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border px-1 py-1">Confirm</th>
                    <th className="border px-2 py-1">Edit</th>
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
                      <tr key={item.SICode} className="text-center">
                        <td className="border px-2 py-1">
                          <button
                            type="button"
                            onClick={() => ConfirmInvoice(item.SICode)}
                            className="btn btn-success"
                            disabled={item.Confirm === 1}
                          >
                            confirm
                          </button>
                        </td>
                        <td className="border px-2 py-1">
                          <button
                            type="button"
                            className="btn btn-info flex-fill"
                            disabled={item.Confirm === 1}
                            onClick={() => handleEdit(item.SICode)}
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
                            disabled={item.Confirm === 1}
                            onClick={() => handleDelete(item.SICode)}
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
