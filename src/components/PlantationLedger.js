"use client";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
const formatDate = (date) => {
  if (!date) return ""; // ✅ prevent invalid date

  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};
export default function PlantationLedger() {
  const router = useRouter();

  const [optplantationCode, setoptplantationCode] = useState([]);

  // const [fromdate, setfromdate] = useState(() => {
  //   const d = new Date();
  //   d.setDate(d.getDate() - 15);
  //   return d.toISOString().split("T")[0];
  // });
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
  const [plantationCode, setplantationCode] = useState("");

  const [reveciedamount, setreveciedamount] = useState("");

  /////////////////

  useEffect(() => {
    fetch("/api/plantationledgerdata?endpoint=getPlantationlegderNames")
      .then((res) => res.json())
      .then((json) => {
        const data = Array.isArray(json)
          ? json
          : Array.isArray(json.data)
            ? json.data
            : [];
        //  console.log(data);
        setoptplantationCode(data);
      })
      .catch(() => setoptplantationCode([]));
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

    setplantationCode("");
    setfromdate("");
    settodate("");
    setmoneyInBank("");
    setUserData([]);
    setreveciedamount("");
    setmoneyInHand("");
    setammount("");

    setCashCode(null);
    //setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("PlantationLedger");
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

    if (!plantationCode || !fromdate || !todate) {
      alert("सर्व माहिती भरा");
      return;
    }

    try {
      const response = await fetch(
        `/api/plantationledgerdata?endpoint=getplantationledger&PlantationCode=${plantationCode}&FromDate=${fromdate}&ToDate=${todate}`,
      );

      const data = await response.json();
      //console.log(data);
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
    const header = document.getElementById("ledgerHeader1");
    const table = document.getElementById("ledgerTable1");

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

    pdf.save("plantationLedger.pdf");
  };
  useEffect(() => {
    if (plantationCode) {
      fetchFirstExpenseDate(plantationCode);
    }
  }, [plantationCode]);

  const fetchFirstExpenseDate = async (plantationCode) => {
    const url = `/api/plantationledgerdata?endpoint=getfirstexpense&PlantationCode=${plantationCode}`;

    try {
      const res = await fetch(url);
      const data = await res.json();

      if (data?.data?.length > 0) {
        const d = new Date(data.data[0].FirstExpenseDate)
          .toISOString()
          .split("T")[0];

        setfromdate(d);
      }
    } catch (error) {
      console.error("Error fetching first expense date:", error);
    }
  };

  return (
    <div className="modal fade" id="PlantationLedger" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{"पिक लेजर"}</h5>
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
                <label className="form-label">पिक</label>
                <select
                  className="form-select"
                  value={plantationCode}
                  onChange={(e) => {
                    const code = Number(e.target.value);
                    setplantationCode(code);
                  }}
                  required
                >
                  <option>--select--</option>

                  {optplantationCode.map((i) => (
                    <option key={i.PlantationCode} value={i.PlantationCode}>
                      {i.PlantationName}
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

            <div id="ledgerHeader1">
              <div className="text-center">
                <h5>पिक लेजर</h5>
              </div>

              <div className="d-flex justify-content-between mb-3">
                <div>
                  <b>पिक :</b>{" "}
                  {optplantationCode.find(
                    (p) => p.PlantationCode === plantationCode,
                  )?.PlantationName || ""}
                </div>

                <div>
                  <b>दिनांक पासून :</b> {formatDate(fromdate)}
                </div>

                <div>
                  <b>दिनांक पर्यंत :</b> {formatDate(todate)}
                </div>
              </div>
            </div>

            <div className="table-responsive" id="ledgerTable1">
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
                          rowIndex >= UserData.length - 2 ? "fw-bold" : ""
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
