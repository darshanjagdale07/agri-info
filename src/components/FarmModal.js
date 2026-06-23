"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function FarmModal() {
  const router = useRouter();

  const [distcode, setdistcode] = useState("");
  const [tal, settal] = useState("");
  const [vill, setvill] = useState("");
  const [option, setOption] = useState([]); // district options
  const [option2, setOption2] = useState([]); // taluka options
  const [option3, setOption3] = useState([]); // village options
  const [talcode, settalcode] = useState("");
  const [villcode, setvillcode] = useState("");

  const [village, setvillage] = useState("");
  const [farmName, setfarmName] = useState("");
  const [surveyNo, setSurveyNo] = useState(""); // ✅ string
  const [area, setArea] = useState("");
  const [editUserId, setEditUserId] = useState(null);
  const [loggeduser, setloggeduser] = useState("");
  const [UserData, setUserData] = useState([]);

  /////////////////

  useEffect(() => {
    fetch("/api/villagedata?endpoint=getdistrict")
      .then((res) => res.json())
      .then((json) => {
        const data = Array.isArray(json)
          ? json
          : Array.isArray(json.data)
            ? json.data
            : [];
        console.log(data);
        setOption(data);
      })
      .catch(() => setOption([]));
  }, []);
  //talukalist
  useEffect(() => {
    if (!distcode) {
      setOption2([]);
      return;
    }

    fetch(`/api/villagedata?endpoint=gettaluka&distcode=${distcode}`)
      .then((res) => res.json())
      .then((json) => {
        const data = json.recordset ?? [];
        console.log("Taluka:", data);
        setOption2(data);
      })
      .catch(() => setOption2([]));
  }, [distcode]); // ✅ dist change झाला की call होईल

  //vellage dropdown
  useEffect(() => {
    if (!talcode) {
      setOption3([]);
      return;
    }

    fetch(`/api/farmerrdata?endpoint=getvill&talCode=${talcode}`)
      .then((res) => res.json())
      .then((json) => {
        const data = json.data || [];
        console.log("Village:", data);
        setOption3(data);
      })
      .catch((err) => {
        console.error("Village fetch failed", err);
        setOption3([]);
      });
  }, [talcode]);

  // ✅ Fetch user types

  // ✅ Fetch users
  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/farmrdata?endpoint=getuserdata");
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
    setfarmName("");
    setSurveyNo("");
    setArea("");

    setvillcode("");
    settalcode("");
    //setdist("");
    setdistcode("");
    setEditUserId(null);
    //setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("farmModal");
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
      const res = await fetch(`/api/farmrdata?endpoint=deleteuser&id=${id}`, {
        method: "DELETE",
      });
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
      if (!farmName || !surveyNo || !area || !villcode) {
        alert("Please fill all required fields");
        return;
      }
      let url = "/api/farmrdata?endpoint=insertfarm";
      let method = "POST";

      let payload = {
        farmN: farmName, // ✅ match backend
        sno: surveyNo, // ✅ match backend
        area: area ? Number(area) : 0,
        villageCode: Number(villcode),

        createdUser: loggeduser,
      };

      // edit mode → update
      if (editUserId) {
        url = "/api/farmrdata?endpoint=updatefarm";
        method = "PUT";

        payload = {
          urcode: Number(editUserId), // FarmCode
          farmName: farmName.trim(), // FarmName
          surveyNo: surveyNo.trim(), // SurveyNo
          area: Number(area), // Area
          villageCode: Number(villcode),

          ModifyUser: loggeduser,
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
  const handleEdit = async (FarmCode) => {
    try {
      const res = await fetch(
        `/api/farmrdata?endpoint=searchuser&id=${FarmCode}`,
      );

      const json = await res.json();

      if (!json.data || json.data.length === 0) {
        alert("User not found");
        return;
      }

      const selectedUser = json.data[0];
      console.log(selectedUser);
      // ✅ EXPECTED MAPPING
      setfarmName(selectedUser.FarmName || "");
      setSurveyNo(selectedUser.SurveyNo || "");
      setArea(selectedUser.Area || "");
      setvillcode(selectedUser.VillageCode || "");
      settalcode(selectedUser.TalukaCode);
      setdistcode(selectedUser.DistrictCode || "");
      setEditUserId(FarmCode);
      // console.log( distcode);
    } catch (error) {
      console.error("Edit fetch error:", error);
    }
  };

  return (
    <div className="modal fade" id="farmModal" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">{"शेती नोंद "}</h5>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="modal"
              ></button>
            </div>

            <div className="row">
              {/* जिल्हा */}
              <div className="col-md-6 mb-3">
                <label className="form-label">जिल्हा</label>
                <select
                  className="form-select"
                  value={distcode}
                  onChange={(e) => {
                    setdistcode(Number(e.target.value));

                    settalcode(""); // reset taluka
                    setvillcode(""); // reset village
                  }}
                  required
                >
                  <option>--select--</option>
                  {option.map((i) => (
                    <option key={i.DistrictCode} value={i.DistrictCode}>
                      {i.DistrictName}
                    </option>
                  ))}
                </select>
              </div>
              {/* तालुका */}
              <div className="col-md-6 mb-3">
                <label className="form-label">तालुका</label>
                <select
                  className="form-select"
                  value={talcode}
                  onChange={(e) => {
                    const selectedCode = e.target.value;
                    {
                      console.log(selectedCode);
                    }
                    settalcode(selectedCode);
                    const selectedTaluka = option2.find(
                      (i) => i.TalukaCode == selectedCode,
                    );
                    settal(selectedTaluka?.TalukaName || "");
                    setvillcode(""); // reset village
                  }}
                  required
                  // disabled={!dist} // ✅ district select नसेल तर disable
                >
                  <option>--select--</option>
                  {option2.map((i) => (
                    <option key={i.TalukaCode} value={i.TalukaCode}>
                      {i.TalukaName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label">गाव</label>

                <select
                  className="form-select"
                  value={villcode} // ✅ correct state
                  onChange={(e) => {
                    const selectedCode = e.target.value;

                    setvillcode(selectedCode);

                    const selectedVillage = option3.find(
                      (i) => i.VillageCode == selectedCode,
                    );

                    setvill(selectedVillage?.VillageName || "");
                  }}
                  required
                >
                  <option value="">--select--</option>

                  {option3.map((i) => (
                    <option key={i.VillageCode} value={i.VillageCode}>
                      {i.VillageName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">शेताचे नाव</label>
              <input
                type="text"
                className="form-control"
                value={farmName}
                onChange={(e) => setfarmName(e.target.value)}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">सर्वे नंबर</label>
              <input
                type="text"
                className="form-control"
                value={surveyNo}
                onChange={(e) => setSurveyNo(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">क्षेत्र</label>
              <input
                type="text"
                className="form-control"
                value={area}
                placeholder="Enter area (e.g. 2.50)"
                onChange={(e) => {
                  const value = e.target.value;

                  // allow numbers with up to 2 decimals
                  if (/^\d*\.?\d{0,2}$/.test(value)) {
                    setArea(value);
                  }
                }}
                pattern="^\d+(\.\d{1,2})?$"
                title="Enter valid area (up to 2 decimal places)"
                required
              />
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
                      <tr key={item.FarmCode} className="text-center">
                        <td className="border px-2 py-1">
                          <button
                            type="button"
                            className="btn btn-info flex-fill"
                            onClick={() => handleEdit(item.Farmcode)}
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
                            onClick={() => handleDelete(item.Farmcode)}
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
