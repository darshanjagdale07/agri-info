"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

export default function Navbar() {
  const router = useRouter(); // ✅ correct place
  const [loggeduser, setloggeduser] = useState("");

  // ✅ session check
  useEffect(() => {
    const storedUser = sessionStorage.getItem("UserName") || "";
    setloggeduser(storedUser);

    if (!storedUser.trim()) {
      router.push("/");
    }
  }, [router]);
  const handleLogout = () => {
    sessionStorage.clear();
    router.push("/");
  };
  return (
    <nav className="navbar navbar-expand-lg bg-body-tertiary px-4">
      <div className="container-fluid">
        <span className="navbar-brand">Support Technologies</span>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav">
            {/* USER */}
            <li className="nav-item dropdown">
              <button
                className="nav-link dropdown-toggle btn btn-link"
                data-bs-toggle="dropdown"
              >
                User
              </button>
              <ul className="dropdown-menu">
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#NewUser"
                  >
                    New
                  </button>
                </li>
              </ul>
            </li>

            {/* MASTER */}
            <li className="nav-item dropdown">
              <button
                className="nav-link dropdown-toggle btn btn-link"
                data-bs-toggle="dropdown"
              >
                Master
              </button>
              <ul className="dropdown-menu">
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#villageModel"
                  >
                    गाव नोंदणी
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#farmerModal"
                  >
                    शेतकरी नोंद
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#farmModal"
                  >
                    शेतीची नोंद
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#CropsRegestrationModal"
                  >
                    पिक नोंद
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#FertilizerModel"
                  >
                    खते
                  </button>
                </li>

                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#MedicinModel"
                  >
                    औषधे
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#PartyMasterModel"
                  >
                    व्यापारी
                  </button>
                </li>
              </ul>
            </li>

            {/* TRANSACTION */}
            <li className="nav-item dropdown">
              <button
                className="nav-link dropdown-toggle btn btn-link"
                data-bs-toggle="dropdown"
              >
                Transaction
              </button>
              <ul className="dropdown-menu">
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#PreprationOfFarmModal"
                  >
                    पूर्व लागवड मशागत
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#PlantationExpenses"
                  >
                    लागवड खर्च
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#PlantationExpensesFertilizerModel"
                  >
                    लागवड खत खर्च
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#TakeCareExpenses"
                  >
                    जोपासना औषध खर्च
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#TakeCareLabourExpensesModel"
                  >
                    जोपासना मजूर खर्च
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#TakeCareOtherExpenses"
                  >
                    जोपासना खर्च
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#HarvestingExpenses"
                  >
                    तोडणी खर्च
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#ProductionModel"
                  >
                    उत्पादन
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#SoldExpencesModel"
                  >
                    विक्री खर्च
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#PostHarvestingExpensesModel"
                  >
                    तोडणी पश्चात खर्च
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#SalesInvoiceModel"
                  >
                    विक्री चलन
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#IncomeModel"
                  >
                    उत्पन्न
                  </button>
                </li>
              </ul>
            </li>

            {/* REPORT */}
            <li className="nav-item dropdown">
              <button
                className="nav-link dropdown-toggle btn btn-link"
                data-bs-toggle="dropdown"
              >
                Report
              </button>
              <ul className="dropdown-menu">
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#StockLedger"
                  >
                    स्टॉक लेजर
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#PlantationLedger"
                  >
                    पिक लेजर
                  </button>
                </li>
                <li>
                  <button
                    className="dropdown-item"
                    data-bs-toggle="modal"
                    data-bs-target="#PartyLedger"
                  >
                    व्यापारी लेजर
                  </button>
                </li>
              </ul>
            </li>
          </ul>
        </div>
        <div className="d-flex align-items-center gap-3">
          <h6 className="text-dark mb-0">
            Logged in user:{" "}
            <span className="fw-semibold text-primary">{loggeduser}</span>
          </h6>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              handleLogout();
            }}
          >
            Log Out
          </button>
        </div>
      </div>
    </nav>
  );
}
