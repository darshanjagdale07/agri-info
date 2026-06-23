"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function PartyMasterModel() {
  const router = useRouter();

  // ✅ string

  const [PartyCode, setPartyCode] = useState(null);
  const [loggeduser, setloggeduser] = useState("");
  const [UserData, setUserData] = useState([]);
  /////////////////
  /////////////////
  const [Pname, setPname] = useState("");
  const [PAddress, setPAddress] = useState("");
  const [phn, setphn] = useState("");
  const [type, settype] = useState("");
  const [pan, setpan] = useState("");
  const [gst, setgst] = useState("");
  const [bank, setbank] = useState("");
  const [ifsc, setifsc] = useState("");
  const [account, setaccount] = useState("");

  //talukalist

  //vellage dropdown

  // ✅ Fetch user types

  // ✅ Fetch users
  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/PartyMasterdata?endpoint=getuserdata");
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
    setPname("");
    setPAddress("");
    setphn("");
    settype("");
    setpan("");
    setgst("");
    setbank("");
    setifsc("");
    setaccount("");
    setPartyCode(null);
    setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("PartyMasterModel");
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
    if (!confirm("Do you want to delete this user?")) return;

    try {
      const res = await fetch(
        `/api/PartyMasterdata?endpoint=deleteuser&id=${id}`,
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

      alert("User deleted successfully");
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
      let url = "/api/PartyMasterdata?endpoint=insertpartymaster";
      let method = "POST";
      let payload = {
        partyName: Pname,
        address: PAddress,
        phoneNo: phn,
        type: type,
        panCardNo: pan,
        gstNo: gst,
        bank: bank,
        ifscCode: ifsc,
        accountNo: account,
        createdUser: loggeduser,
      };

      // edit mode → update
      if (PartyCode) {
        url = "/api/PartyMasterdata?endpoint=updatepartymaster";
        method = "PUT";
        payload = {
          partyCode: PartyCode,
          partyName: Pname,
          address: PAddress,
          phoneNo: phn,
          type: type,
          panCardNo: pan,
          gstNo: gst,
          bank: bank,
          ifscCode: ifsc,
          accountNo: account,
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
        PartyCode
          ? "User updated successfully"
          : "User registered successfully",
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
        `/api/PartyMasterdata?endpoint=searchuser&id=${id}`,
      );

      const json = await res.json();

      if (!json.data || json.data.length === 0) {
        alert("User not found");
        return;
      }

      const selectedUser = json.data[0];
      console.log(selectedUser);
      // ✅ EXPECTED MAPPING
      setPname(selectedUser.PartyName);
      setPAddress(selectedUser.Address);
      setphn(selectedUser.PhoneNo);
      settype(selectedUser.Type);
      setpan(selectedUser.PanCardNo);
      setgst(selectedUser.GSTNo);
      setbank(selectedUser.Bank);
      setifsc(selectedUser.IFSCCode);
      setaccount(selectedUser.AccountNo);
      setPartyCode(selectedUser.PartyCode);
      //   console.log(dist + "and" + distcode);
    } catch (error) {
      console.error("Edit fetch error:", error);
    }
  };

  return (
    <div className="modal fade" id="PartyMasterModel" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{"व्यापारी नोंद"}</h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
              ></button>
            </div>

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">व्यापाराचे नाव</label>
                <input
                  type="text"
                  className="form-control"
                  value={Pname}
                  onChange={(e) => setPname(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">पत्ता</label>
                <input
                  type="text"
                  className="form-control"
                  value={PAddress}
                  onChange={(e) => setPAddress(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">फोन नंबर</label>
                <input
                  type="text"
                  className="form-control"
                  value={phn}
                  maxLength={10}
                  placeholder="Enter mobile number"
                  onChange={(e) => {
                    const value = e.target.value;

                    // allow only numbers
                    if (/^[0-9]*$/.test(value)) {
                      setphn(value);
                    }
                  }}
                  pattern="[6-9]{1}[0-9]{9}"
                  title="Enter valid 10-digit mobile number"
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">प्रकार</label>
                <input
                  type="text"
                  className="form-control"
                  value={type}
                  onChange={(e) => settype(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">PAN Card</label>
                <input
                  type="text"
                  className="form-control"
                  value={pan}
                  maxLength={10}
                  placeholder="Enter PAN Card number"
                  onChange={(e) => {
                    let value = e.target.value.toUpperCase(); // auto uppercase

                    // allow only letters and numbers
                    if (/^[A-Z0-9]*$/.test(value)) {
                      setpan(value);
                    }
                  }}
                  pattern="^[A-Z]{5}[0-9]{4}[A-Z]{1}$"
                  title="Enter valid PAN (ABCDE1234F)"
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">GST No</label>
                <input
                  type="text"
                  className="form-control"
                  value={gst}
                  maxLength={15}
                  placeholder="Enter GST Number"
                  onChange={(e) => {
                    let value = e.target.value.toUpperCase(); // auto uppercase

                    // allow only letters and numbers
                    if (/^[A-Z0-9]*$/.test(value)) {
                      setgst(value);
                    }
                  }}
                  pattern="^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$"
                  title="Enter valid GST Number (e.g. 27ABCDE1234F1Z5)"
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Bank</label>
                <input
                  type="text"
                  className="form-control"
                  value={bank}
                  placeholder="Enter bank name"
                  onChange={(e) => {
                    let value = e.target.value;

                    // Allow only letters and spaces
                    if (/^[A-Za-z\s]*$/.test(value)) {
                      setbank(value);
                    }
                  }}
                  pattern="^[A-Za-z\s]{3,50}$"
                  title="Bank name should contain only letters and spaces"
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">IFSC Code</label>
                <input
                  type="text"
                  className="form-control"
                  value={ifsc}
                  maxLength={11}
                  placeholder="Enter IFSC Code"
                  onChange={(e) => {
                    let value = e.target.value.toUpperCase(); // auto uppercase

                    // allow only letters and numbers
                    if (/^[A-Z0-9]*$/.test(value)) {
                      setifsc(value);
                    }
                  }}
                  pattern="^[A-Z]{4}0[A-Z0-9]{6}$"
                  title="Enter valid IFSC Code (e.g. SBIN0001234)"
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Account No</label>
                <input
                  type="text"
                  className="form-control"
                  value={account}
                  maxLength={18}
                  placeholder="Enter Account Number"
                  onChange={(e) => {
                    const value = e.target.value;

                    // Allow only digits
                    if (/^[0-9]*$/.test(value)) {
                      setaccount(value);
                    }
                  }}
                  pattern="^[0-9]{9,18}$"
                  title="Account number must be 9 to 18 digits"
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary mb-3">
              {PartyCode ? "अपडेट करा" : "नोंदणी करा"}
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
                      <tr key={item.GrowerCode} className="text-center">
                        <td className="border px-2 py-1">
                          <button
                            type="button"
                            className="btn btn-info flex-fill"
                            onClick={() => handleEdit(item.PartyCode)}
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
                            onClick={() => handleDelete(item.PartyCode)}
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
