"use client";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function PartyLedger() {
  const router = useRouter();

  const [optpartycode, setoptpartycode] = useState([]);

  const [fromdate, setfromdate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 15);
    return d.toISOString().split("T")[0];
  });
  const [todate, settodate] = useState(new Date().toISOString().split("T")[0]);

  const [CashCode, setCashCode] = useState(null);
  const [loggeduser, setloggeduser] = useState("");
  const [UserData, setUserData] = useState([]);
  /////////////////////
  const [tccode, settccode] = useState("");

  const [moneyInBank, setmoneyInBank] = useState("");
  const [moneyInHand, setmoneyInHand] = useState("");

  const [ammount, setammount] = useState("");
  const [partyCode, setpartyCode] = useState("");

  const [reveciedamount, setreveciedamount] = useState("");

  /////////////////

  useEffect(() => {
    fetch("/api/partyledgerdata?endpoint=getIncomePartyName")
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
  }, []);
  //preparation list

  //

  // ✅ Fetch  income data
  const fetchUsers = async () => {
    //     try {
    //       const res = await fetch("/api/moneyIncomedata?endpoint=getuserdata");
    //       const json = await res.json();
    //       const data = Array.isArray(json?.recordset) ? json.recordset : [];
    //       setUserData(data);
    //     } catch (error) {
    //       console.error("Error fetching users:", error);
    //       setUserData([]);
    //     }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (!partyCode) return;

    const fetchFirstDateOfParty = async () => {
      try {
        const response = await fetch(
          `/api/partyledgerdata?endpoint=getfirstdateofparty&PartyCode=${encodeURIComponent(
            partyCode,
          )}`,
        );
        const json = await response.json();
        const data = Array.isArray(json?.data) ? json.data : [];
        if (data.length === 0) return;

        const firstRow = data[0];
        const dateValue =
          firstRow.FirstDate ||
          firstRow.FromDate ||
          firstRow.TrDate ||
          Object.values(firstRow)[0];

        if (!dateValue) return;

        const parsedDate = new Date(dateValue);
        if (!Number.isNaN(parsedDate.getTime())) {
          const normalizedDate = parsedDate.toISOString().split("T")[0];
          setfromdate(normalizedDate);
          if (todate && normalizedDate > todate) {
            settodate(normalizedDate);
          }
        }
      } catch (error) {
        console.error("Failed to load first party date:", error);
      }
    };

    fetchFirstDateOfParty();
  }, [partyCode, todate]);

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

    setpartyCode("");
    setfromdate("");
    settodate("");
    setmoneyInBank("");
    setUserData("");
    setreveciedamount("");
    setmoneyInHand("");
    setammount("");

    setCashCode(null);
    //setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("PartyLedger");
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

  // ✅ insert/update user
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!partyCode || !fromdate || !todate) {
      alert("सर्व माहिती भरा");
      return;
    }

    try {
      const response = await fetch(
        `/api/partyledgerdata?endpoint=getpartyledger&PartyCode=${partyCode}&FromDate=${fromdate}&ToDate=${todate}`,
      );

      const data = await response.json();
      console.log(data);
      setUserData(Array.isArray(data.recordset) ? data.recordset : []);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  // ✅ handle edit
  //   const handleEdit = async (id) => {
  //     try {
  //       const res = await fetch(
  //         `/api/moneyIncomedata?endpoint=searchuser&id=${id}`,
  //       );

  //       //const json = await res.json();
  //       const json = await res.json();
  //       console.log(json);
  //       if (!json.data || json.data.length === 0) {
  //         alert("User not found");
  //         return;
  //       }

  //       const selectedUser = json.data[0];
  //       console.log(selectedUser);
  //       // ✅ EXPECTED MAPPING

  //       //setSurveyNo(selectedUser.SurveyNo || "");
  //       setdate(new Date(selectedUser.TrDate).toISOString().split("T")[0]);
  //       setpartyCode(selectedUser.PartyCode);
  //       setbill(selectedUser.BillNo);
  //       setmiCode(selectedUser.MICode);
  //       setreveciedamount(selectedUser.ReceivedAmount);

  //       setmoneyInBank(selectedUser.CashInBank || "");

  //       setmoneyInHand(selectedUser.CashInHand || "");

  //       setCashCode(selectedUser.CashCode);
  //     } catch (error) {
  //       console.error("Edit fetch error:", error);
  //     }
  //   };

  //   useEffect(() => {
  //     if (bill) {
  //       const selectedItem = optBill.find((item) => item.BillNo === bill);
  //       console.clear();
  //       console.log(selectedItem);

  //       if (selectedItem) {
  //         setmiCode(selectedItem.MICode);
  //       }
  //     }
  //   }, [bill, optBill]); // runs whenever selectedBillNo or optBill changes
  const handlePrint = async () => {
    const header = document.getElementById("ledgerHeader");
    const table = document.getElementById("ledgerTable");

    if (!header || !table) return;

    const headerCanvas = await html2canvas(header);
    const tableCanvas = await html2canvas(table);

    const headerImg = headerCanvas.toDataURL("image/png");
    const tableImg = tableCanvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");

    const pageWidth = pdf.internal.pageSize.getWidth();

    const headerWidth = pageWidth - 20;
    const headerHeight =
      (headerCanvas.height * headerWidth) / headerCanvas.width;

    const tableWidth = pageWidth - 20;
    const tableHeight = (tableCanvas.height * tableWidth) / tableCanvas.width;

    pdf.addImage(headerImg, "PNG", 10, 10, headerWidth, headerHeight);

    pdf.addImage(
      tableImg,
      "PNG",
      10,
      20 + headerHeight,
      tableWidth,
      tableHeight,
    );

    pdf.save("PartyLedger.pdf");
  };
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };
  return (
    <div className="modal fade" id="PartyLedger" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{"व्यापारी लेजर"}</h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
              ></button>
            </div>

            <div className="row">
              {/*  */}

              <div className="col-md-4 mb-3">
                <label className="form-label">दिनांक पासून</label>

                <input
                  type="date"
                  className="form-control"
                  value={fromdate}
                  onChange={(e) => setfromdate(e.target.value)}
                  max={todate}
                  required
                />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">दिनांक पर्यंत</label>

                <input
                  type="date"
                  className="form-control"
                  value={todate}
                  onChange={(e) => settodate(e.target.value)}
                  min={fromdate}
                  required
                />
              </div>
              <div className="col-md-4 mb-3">
                <label className="form-label">व्यापारी</label>
                <select
                  className="form-select"
                  value={partyCode}
                  onChange={(e) => setpartyCode(e.target.value)}
                  required
                >
                  <option value="">--select--</option>

                  {optpartycode.map((i) => (
                    <option key={i.PartyCode} value={i.PartyCode}>
                      {i.PartyName}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="text-end mb-3">
              <button type="submit" className="btn btn-primary mb-3">
                {"show"}
              </button>
            </div>
            <div id="ledgerHeader">
              <div className="text-center">
                <h5>व्यापारी लेजर</h5>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <div>
                  <b>व्यापारी :</b>{" "}
                  {optpartycode.find((p) => String(p.PartyCode) === partyCode)
                    ?.PartyName || ""}
                </div>

                <div>
                  <b>दिनांक पासून :</b> {formatDate(fromdate)}
                </div>

                <div>
                  <b>दिनांक पर्यंत :</b> {formatDate(todate)}
                </div>
              </div>
            </div>

            <div className="table-responsive" id="ledgerTable">
              <table className="table table-bordered">
                <thead className="bg-gray-100">
                  <tr>
                    {UserData && UserData.length > 0 ? (
                      Object.keys(UserData[0]).map((key, index, array) => (
                        <th
                          key={key}
                          className={`border px-2 py-1 ${
                            index >= array.length - 2
                              ? "text-end"
                              : "text-start"
                          }`}
                        >
                          {key}
                        </th>
                      ))
                    ) : (
                      <th className="border px-2 py-1">No Data</th>
                    )}
                  </tr>
                </thead>

                <tbody>
                  {UserData && UserData.length > 0 ? (
                    UserData.map((item, rowIndex) => (
                      <tr
                        key={rowIndex}
                        className={`text-center ${
                          rowIndex >= UserData.length ? "fw-bold" : ""
                        }`}
                      >
                        {Object.keys(UserData[0]).map((key, index, array) => (
                          <td
                            key={key}
                            className={`border px-2 py-1 
    ${index >= array.length - 2 ? "text-end" : ""} 
    ${index === 1 ? "text-start" : ""}
  `}
                          >
                            {item[key]}
                          </td>
                        ))}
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
            <div className="text-end mb-3">
              <button
                type="button"
                className="btn btn-danger"
                onClick={handlePrint}
              >
                Print PDF
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
