"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function Income() {
  const router = useRouter();
  const [optpcode, setoptpcode] = useState([]);
  const [optunit, setOptoptunit] = useState([]);
  const [optpartycode, setoptpartycode] = useState([]);
  const [optvehicleNo, setoptvehicleNo] = useState([]);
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
  const [unitCode, setUnitCode] = useState("");

  const [VehicleNo, setVehicleNo] = useState("");
  const [SICode, setSICode] = useState("");
  const [qty, setqty] = useState("");
  const [quality, setquality] = useState("");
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
  /////////////////

  const [micode, setMicode] = useState(null);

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
  const loadSalesInvoiceConfirmedList = () => {
    fetch("/api/IncomeModeldata?endpoint=getSalesInvoiceConfirmedList")
      .then((res) => res.json())
      .then((json) => {
        const data = Array.isArray(json)
          ? json
          : Array.isArray(json.data)
            ? json.data
            : [];

        console.log(data);
        setoptvehicleNo(data);
      })
      .catch(() => setoptvehicleNo([]));
  };

  useEffect(() => {
    loadSalesInvoiceConfirmedList();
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

  const fetchUsers = async () => {
    try {
      await loadSalesInvoiceConfirmedList();
      const res = await fetch("/api/IncomeModeldata?endpoint=getuserdata");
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
    setMicode(null);
    setVehicleNo("");
    setSICode("");
    setquality("");
    //setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("IncomeModel");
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
      Quality: quality,
      Rate: Number(rate),
      Amount: Number(qty) * Number(rate),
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
    setrate(selected.Rate);
    setquality(selected.Quality);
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
    await loadSalesInvoiceConfirmedList();
    try {
      const res = await fetch(
        `/api/IncomeModeldata?endpoint=deleteuser&id=${id}`,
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
      if (!micode) {
        await InsertMaster();
      } else {
        await UpdateMatser();
      }

      await loadSalesInvoiceConfirmedList();

      resetForm();
      setMicode(null);
      fetchUsers();
    } catch (error) {
      console.error("Fetch Error:", error);
      alert("Server error");
    }
  };
  const InsertMaster = async () => {
    let url = "/api/IncomeModeldata?endpoint=insertmasterincome";
    let method = "POST";

    let payload = {
      trDate: date,
      partyCode: Number(Trader),
      SICode: SICode,
      vehicleNo: VehicleNo || "",
      additionalExpenses: additional,
      loadingCharges: loading,
      transport: transport,
      total: total,
      receivedAmount: AmmontRecevied,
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
      ////console.log("API Sucess:", data);
      //console.log("MICODE New:", data.data[0].MICode);
      //setMicode(data.data[0].MICode);
      await InsertSubIncome(data.data[0].MICode);
      alert("Insert Sucessfully" + data.data[0].MICode);
    }
  };

  const UpdateMatser = async () => {
    let url = "/api/IncomeModeldata?endpoint=updatemasterincome";
    let method = "PUT";

    const payload = {
      miCode: Number(micode),
      trDate: date,
      partyCode: Number(Trader),
      vehicleNo: VehicleNo,
      SICode: SICode,
      additionalExpenses: Number(additional || 0),
      loadingCharges: Number(loading || 0),
      transport: Number(transport || 0),
      total: Number(total || 0),
      receivedAmount: Number(AmmontRecevied || 0),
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
      ////console.log("API Sucess:", data);
      await InsertSubIncome(micode);
      alert("Updated Sucessfully" + micode);
    }
  };

  const InsertSubIncome = async (mcode) => {
    //console.log("MICODE:" + mcode);
    console.clear();
    console.log(UserData1);
    for (let item of UserData1) {
      console.log("Invalid Plantation or Unit:", item.Quality);
      if (
        !item.PlantationCode ||
        !item.UnitCode ||
        !item.Quality ||
        !item.Rate
      ) {
        console.error("Invalid Plantation or Unit:", item);
        continue;
      }

      const res = await fetch(
        "/api/IncomeModeldata?endpoint=insertsubmasterincome",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            miCode: Number(mcode),
            plantationCode: Number(item.PlantationCode || 0),
            qty: Number(item.Quantity || 0),
            unit: Number(item.UnitCode || 0),
            quality: item.Quality || "",
            rate: Number(item.Rate || 0),
            amount: Number(item.Quantity || 0) * Number(item.Rate || 0),
          }),
        },
      );

      const data = await res.json();
      if (!res.ok) {
        console.error("Insert Sub Master Income failed:", data, item);
        throw new Error("Insert Sub Master Income failed");
      }
    }
  };

  // ✅ handle edit
  const handleEdit = async (id) => {
    try {
      const res = await fetch(
        `/api/IncomeModeldata?endpoint=searchuser&id=${id}`,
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
      setdate(
        selectedUser.TrDate
          ? new Date(selectedUser.TrDate).toISOString().split("T")[0]
          : "",
      );
      setTrader(selectedUser.PartyCode || "");
      setVehicleNo(selectedUser.VehicleNo || "");
      setSICode(selectedUser.SICode);
      setadditionE(selectedUser.AdditionalExpenses || 0);
      setloadingC(selectedUser.LoadingCharges || 0);
      settransportc(selectedUser.Transport || 0);
      setMicode(selectedUser.MICode || 0);
    } catch (error) {
      console.error("Edit fetch error:", error);
    }
  };

  const columnsToShow = [0, 1, 2, 3, 4, 5];
  const loadSalesInvoiceRecords = async (SICode) => {
    try {
      const res = await fetch(
        `/api/IncomeModeldata?endpoint=submastersalesinvoiceconfirmedrecords&SICode=${SICode}`,
      );

      const data = await res.json();
      console.log(data);

      setUserData1(Array.isArray(data.data) ? data.data : []);
      if (data.partyCode) {
        setTrader(Number(data.partyCode));
      }
    } catch (error) {
      console.error("Error loading records:", error);
    }
  };
  return (
    <div className="modal fade" id="IncomeModel" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{"उत्पन्न"}</h5>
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
                <input
                  type="text"
                  className="form-control"
                  value={
                    optpartycode.find((p) => p.PartyCode === Number(Trader))
                      ?.PartyName || ""
                  }
                  readOnly
                />
              </div>

              <div className="col-md-4 mb-3">
                <label className="form-label">वाहन नंबर</label>
                <select
                  className="form-select"
                  value={SICode}
                  onChange={(e) => {
                    const selected = optvehicleNo.find(
                      (x) => x.SICode == e.target.value,
                    );

                    setSICode(selected.SICode);
                    setVehicleNo(selected.VehicleNo);
                    loadSalesInvoiceRecords(selected.SICode);
                  }}
                >
                  <option value="">--select--</option>

                  {optvehicleNo.map((i) => (
                    <option key={i.SICode} value={i.SICode}>
                      {i.VehicleNo}
                    </option>
                  ))}
                </select>
              </div>

              <h5>पिक तपशील</h5>
              <div className="row"></div>
              <div className="col-md-2 mb-3">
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
              <div className="col-md-2 mb-3">
                <label className="form-label">प्रमाण</label>
                <select className="form-select" value={unitCode} disabled>
                  {optunit.map((i) => (
                    <option key={i.UnitCode} value={i.UnitCode}>
                      {i.UnitName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-2 mb-3">
                <label className="form-label">संख्या</label>
                <input
                  type="number"
                  className="form-control"
                  value={qty}
                  readOnly
                  onChange={(e) => setqty(e.target.value)}
                />
              </div>
              <div className="col-md-2 mb-3">
                <label className="form-label">दर्जा</label>
                <input
                  type="text"
                  className="form-control"
                  value={quality}
                  readOnly
                />
              </div>
              <div className="col-md-2 mb-3">
                <label className="form-label">दर</label>
                <input
                  type="number"
                  className="form-control"
                  value={rate}
                  onChange={(e) => setrate(e.target.value)}
                />
              </div>

              <div className="col-md-2 mb-3">
                <label className="form-label">रक्कम</label>
                <input
                  type="number"
                  className="form-control"
                  value={Math.round(Number(qty || 0) * Number(rate || 0))}
                  readOnly
                />
              </div>
              <div>
                <button
                  type="button"
                  className="btn btn-success mb-3"
                  onClick={handleAdd}
                  disabled={!plantationCode || !unitCode || !qty || !rate}
                >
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
                    <th className="border px-2 py-1">Edit</th>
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
                            className="btn btn-success"
                            onClick={() => handleEdit2(index)}
                          >
                            Edit
                          </button>
                        </td>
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
            <div className="text-start mt-2">
              <strong>एकूण उत्पन्न : {totalAmount}</strong>
            </div>
            <div className="row">
              <div className="col-md-3 mb-3">
                <label className="form-label">अतिरिक्त खर्च</label>
                <input
                  type="number"
                  className="form-control"
                  value={additionE}
                  onChange={(e) => setadditionE(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-3 mb-3">
                <label className="form-label">हमाली </label>
                <input
                  type="number"
                  className="form-control"
                  value={loadingC}
                  onChange={(e) => setloadingC(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-3 mb-3">
                <label className="form-label">वाहतूक खर्च</label>
                <input
                  type="number"
                  className="form-control"
                  value={transportc}
                  onChange={(e) => settransportc(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-3 mb-3">
                <label className="form-label">एकूण खर्च </label>
                <input
                  type="number"
                  className="form-control"
                  value={
                    Number(additionE) + Number(loadingC) + Number(transportc)
                  }
                  onChange={(e) => setlrate(e.target.value)}
                  required
                />
              </div>
            </div>
            <strong>निव्वळ उत्पन्न:{AmmontRecevied}</strong>
            <div>
              <button
                type="submit"
                className="btn btn-primary mb-3"
                onClick={loadSalesInvoiceConfirmedList}
              >
                {micode ? "अपडेट करा" : "नोंदणी करा"}
              </button>
            </div>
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
                            onClick={() => handleEdit(item.MICode)}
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
                            onClick={() => handleDelete(item.MICode)}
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
