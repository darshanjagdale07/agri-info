"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function MoneyIncomeModel() {
  const router = useRouter();

  const [optpartycode, setoptpartycode] = useState([]);
  const [optBill, setoptBill] = useState([]);

  const [date, setdate] = useState(new Date().toISOString().split("T")[0]);

  const [CashCode, setCashCode] = useState(null);
  const [loggeduser, setloggeduser] = useState("");
  const [UserData, setUserData] = useState([]);
  /////////////////////
  const [tccode, settccode] = useState("");

  const [moneyInBank, setmoneyInBank] = useState("");
  const [moneyInHand, setmoneyInHand] = useState("");

  const [ammount, setammount] = useState("");
  const [partyCode, setpartyCode] = useState("");
  const [bill, setbill] = useState("");
  const [reveciedamount, setreveciedamount] = useState("");
  const [miCode, setmiCode] = useState("");
  /////////////////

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
  //preparation list

  useEffect(() => {
    if (!partyCode) {
      setoptBill([]);
      return;
    }

    setoptBill([]); // clear old data while loading

    fetch(`/api/moneyIncomedata?endpoint=getbillist&id=${partyCode}`)
      .then((res) => res.json())
      .then((json) => {
        const data = Array.isArray(json)
          ? json
          : Array.isArray(json.data)
            ? json.data
            : [];

        setoptBill(data);
      })
      .catch(() => setoptBill([]));
  }, [partyCode]);
  //
  useEffect(() => {
    if (!miCode) {
      setreveciedamount("");
      return;
    }

    setreveciedamount(""); // clear while loading

    fetch(`/api/moneyIncomedata?endpoint=getReceviedAmount&miCode=${miCode}`)
      .then((res) => res.json())
      .then((json) => {
        const data = json?.data ?? [];

        if (data.length > 0) {
          setreveciedamount(data[0].ReceivedAmount);
          console.log(reveciedamount);
        } else {
          setreveciedamount("");
        }
      })
      .catch(() => {
        setreveciedamount(0);
      });
  }, [miCode]);
  // ✅ Fetch  income data
  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/moneyIncomedata?endpoint=getuserdata");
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

    setpartyCode("");

    setmoneyInBank("");

    setreveciedamount("");
    setmoneyInHand("");
    setammount("");

    setCashCode(null);
    //setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("MoneyIncomeModel");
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
        `/api/moneyIncomedata?endpoint=deleteuser&id=${id}`,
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
      if (!moneyInHand) {
        alert("Please fill all required fields");
        return;
      }

      let url = "/api/moneyIncomedata?endpoint=insertmoneyincome";
      let method = "POST";

      let payload = {
        miCode: miCode,
        trDate: new Date().toISOString(),
        cashInBank: Number(moneyInBank),
        cashInHand: Number(moneyInHand),
        totalCash: (Number(moneyInBank) || 0) + (Number(moneyInHand) || 0),
        createdUser: loggeduser,
        modifyUser: loggeduser,
      };

      // 🔁 EDIT MODE → UPDATE
      if (CashCode) {
        url = "/api/moneyIncomedata?endpoint=updatemoneyincome";
        method = "PUT";

        payload = {
          cashCode: Number(CashCode), // ✅ correct PK
          trDate: date,
          miCode: miCode,
          trDate: new Date().toISOString(),
          cashInBank: Number(moneyInBank),
          cashInHand: Number(moneyInHand),
          totalCash: (Number(moneyInBank) || 0) + (Number(moneyInHand) || 0),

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
        CashCode
          ? " Expense updated successfully"
          : " Expense inserted successfully",
      );

      resetForm();
      setCashCode(null); // ✅ VERY IMPORTANT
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
        `/api/moneyIncomedata?endpoint=searchuser&id=${id}`,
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
      setpartyCode(selectedUser.PartyCode);
      setbill(selectedUser.BillNo);
      setmiCode(selectedUser.MICode);
      setreveciedamount(selectedUser.ReceivedAmount);

      setmoneyInBank(selectedUser.CashInBank || "");

      setmoneyInHand(selectedUser.CashInHand || "");

      setCashCode(selectedUser.CashCode);
    } catch (error) {
      console.error("Edit fetch error:", error);
    }
  };

  useEffect(() => {
    if (bill) {
      const selectedItem = optBill.find((item) => item.BillNo === bill);
      console.clear();
      console.log(selectedItem);

      if (selectedItem) {
        setmiCode(selectedItem.MICode);
      }
    }
  }, [bill, optBill]); // runs whenever selectedBillNo or optBill changes

  return (
    <div className="modal fade" id="MoneyIncomeModel" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{"पैशाची आवक"}</h5>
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
                <label className="form-label">व्यापारी</label>
                <select
                  onClick={loadPartyMasterNameList}
                  className="form-select"
                  value={partyCode}
                  onChange={(e) => {
                    setpartyCode(Number(e.target.value));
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
              <div className="col-md-6 mb-3">
                <label className="form-label">बिल</label>

                <select
                  className="form-select"
                  value={bill || ""}
                  onChange={(e) => {
                    const selectedBillNo = e.target.value;

                    setbill(selectedBillNo);

                    // const selectedItem = optBill.find(
                    //   (item) => item.BillNo === selectedBillNo,
                    // );
                    // console.clear();
                    // console.log(selectedItem);
                    // if (selectedItem) {
                    //   setmiCode(selectedItem.MICode);
                    // }
                    // console.log("MICODE Selected:" + miCode);
                  }}
                  required
                >
                  <option value="">--select--</option>

                  {optBill.map((i) => (
                    <option key={i.MICode} value={i.BillNo}>
                      {i.BillNo}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">रक्कम</label>
                <input
                  type="number"
                  className="form-control"
                  value={reveciedamount}
                  onChange={(e) => setreveciedamount(e.target.value)}
                  readOnly
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">बँक मध्ये</label>
                <input
                  type="number"
                  className="form-control"
                  value={moneyInBank}
                  onChange={(e) => setmoneyInBank(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">हातामध्ये रोख</label>
                <input
                  type="number"
                  className="form-control"
                  value={moneyInHand}
                  onChange={(e) => setmoneyInHand(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">एकूण रक्कम</label>
                <input
                  type="number"
                  className="form-control"
                  value={Math.round(
                    (Number(moneyInHand) || 0) + (Number(moneyInBank) || 0),
                  )}
                  readOnly
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary mb-3">
              {CashCode ? "अपडेट करा" : "नोंदणी करा"}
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
                      <tr key={item.CashCode} className="text-center">
                        <td className="border px-2 py-1">
                          <button
                            type="button"
                            className="btn btn-info flex-fill"
                            onClick={() => handleEdit(item.CashCode)}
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
                            onClick={() => handleDelete(item.CashCode)}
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
