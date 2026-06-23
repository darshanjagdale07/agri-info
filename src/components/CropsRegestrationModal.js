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
  const [option4, setOption4] = useState([]); //farm names
  const [option5, setOption5] = useState([]); //farmer names
  const [talcode, settalcode] = useState("");
  const [villcode, setvillcode] = useState("");
  const [farmcode, setfarmcode] = useState("");
  const [growercode, setgrowercode] = useState("");
  const [plantationName, setplantationName] = useState("");
  const [date, setdate] = useState(new Date().toISOString().split("T")[0]);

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

  //village dropdown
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

  //farm dropdown

  useEffect(() => {
    if (!villcode) {
      setOption4([]);
      return;
    }

    fetch(
      `/api/CropsRegestrationdata?endpoint=getfarmname&villcode=${villcode}`,
    )
      .then((res) => res.json())
      .then((json) => {
        const data = json.data || [];
        console.log("Village:", data);
        setOption4(data);
      })
      .catch((err) => {
        console.error("Village fetch failed", err);
        setOption4([]);
      });
  }, [villcode]);

  //get farmer list
  useEffect(() => {
    if (!villcode) {
      setOption5([]);
      return;
    }

    fetch(
      `/api/CropsRegestrationdata?endpoint=getfarmername&villcode=${villcode}`,
    )
      .then((res) => res.json())
      .then((json) => {
        const data = json.data || [];
        console.log("Village:", data);
        setOption5(data);
      })
      .catch((err) => {
        console.error("Village fetch failed", err);
        setOption5([]);
      });
  }, [villcode]);

  // ✅ Fetch user types

  // ✅ Fetch users
  const fetchUsers = async () => {
    try {
      const res = await fetch(
        "/api/CropsRegestrationdata?endpoint=getuserdata",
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
    setArea("");
    setdate("");
    setvillcode("");
    settalcode("");
    setgrowercode("");
    //setdist("");
    setdistcode("");
    setEditUserId(null);
    //setUserData([]);
  };

  // ✅ reset form on modal close
  useEffect(() => {
    const modalElement = document.getElementById("CropsRegestrationModal");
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
    if (!confirm("Do you want to delete this plantation?")) return;

    try {
      const res = await fetch(
        `/api/CropsRegestrationdata?endpoint=deleteuser&id=${id}`,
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
      if (!plantationName || !area || !farmcode || !villcode) {
        alert("Please fill all required fields");
        return;
      }
      let url = "/api/CropsRegestrationdata?endpoint=insertplantation";
      let method = "POST";

      let payload = {
        villageCode: Number(villcode), // ✅ SP param
        farmCode: Number(farmcode), // ✅ selected farm
        trDate: date,
        growerCode: Number(growercode),
        plantationName: plantationName, // ✅ shetache / plantation name
        plantArea: area ? Number(area) : 0,
        createdUser: loggeduser,
      };

      // edit mode → update
      if (editUserId) {
        url = "/api/CropsRegestrationdata?endpoint=updateplantationdata";
        method = "PUT";

        payload = {
          plantationCode: Number(editUserId), // must match API
          villageCode: Number(villcode),
          farmCode: Number(farmcode),
          trDate: date,
          growerCode: Number(growercode),
          plantationName: plantationName.trim(),
          plantArea: Number(area),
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
  const handleEdit = async (PlantationCode) => {
    try {
      const res = await fetch(
        `/api/CropsRegestrationdata?endpoint=searchuser&id=${PlantationCode}`,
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
      setplantationName(selectedUser.PlantationName || "");
      //setSurveyNo(selectedUser.SurveyNo || "");
      setArea(selectedUser.PlantArea || "");
      setdate(selectedUser.TrDate || "");
      setfarmcode(selectedUser.FarmCode);
      setgrowercode(selectedUser.GrowerCode);
      setdate(new Date(selectedUser.TrDate).toISOString().split("T")[0]);
      setvillcode(selectedUser.VillageCode || "");
      settalcode(selectedUser.TalukaCode);
      setdistcode(selectedUser.DistrictCode || "");
      setEditUserId(PlantationCode);
      // console.log( distcode);
    } catch (error) {
      console.error("Edit fetch error:", error);
    }
  };

  return (
    <div className="modal fade" id="CropsRegestrationModal" tabIndex="-1">
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content">
          <form className="p-4" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h5 className="modal-title">
                {editUserId ? "बदल करणे" : "पिक नोंद "}
              </h5>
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

              <div className="col-md-6 mb-3">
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
              <div className="col-md-6 mb-3">
                <label className="form-label">शेताचे नाव</label>

                <select
                  className="form-select"
                  value={farmcode} // ✅ correct state
                  onChange={(e) => {
                    const selectedCode = e.target.value;

                    setfarmcode(selectedCode);

                    const selectedVillage = option4.find(
                      (i) => i.FarmCode == selectedCode,
                    );

                    // setvill(selectedVillage?.VillageName || "");
                  }}
                  required
                >
                  <option value="">--select--</option>

                  {option4.map((i) => (
                    <option key={i.FarmCode} value={i.FarmCode}>
                      {i.FarmName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">शेतकरी</label>

                <select
                  className="form-select"
                  value={growercode} // ✅ correct state
                  onChange={(e) => {
                    const selectedCode = e.target.value;

                    setgrowercode(selectedCode);

                    const selectedfarmer = option5.find(
                      (i) => i.FarmCode == selectedCode,
                    );

                    // setvill(selectedVillage?.VillageName || "");
                  }}
                  required
                >
                  <option value="">--select--</option>

                  {option5.map((i) => (
                    <option key={i.GrowerCode} value={i.GrowerCode}>
                      {i.GrowerName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">लागवडीचे नाव</label>
                <input
                  type="text"
                  className="form-control"
                  value={plantationName}
                  onChange={(e) => setplantationName(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-6 mb-3">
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
                            onClick={() => handleEdit(item.PlantationCode)}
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
                            onClick={() => handleDelete(item.PlantationCode)}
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
