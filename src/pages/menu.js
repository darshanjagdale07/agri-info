"use client";

import "bootstrap/dist/css/bootstrap.min.css";
import { useEffect } from "react";

export default function MenuPage() {
  useEffect(() => {
    import("bootstrap/dist/js/bootstrap.bundle.min.js");
  }, []);

  return (
    <div
      className="m-0 p-0"
      style={{
        backgroundImage: "url('/images/BackgroundForHomePage.png')", // your image in public folder
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        minHeight: "100vh",
      }}
    >
      {/* NAVBAR */}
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
              {/* Farmer Registration */}
              <li className="nav-item">
                <button
                  className="nav-link active btn btn-link"
                  data-bs-toggle="modal"
                  data-bs-target="#farmerModal"
                >
                  शेतकरी नोंद
                </button>
              </li>

              {/* Farm Registration */}
              <li className="nav-item">
                <button
                  className="nav-link active btn btn-link"
                  data-bs-toggle="modal"
                  data-bs-target="#farmModal"
                >
                  शेतीची नोंद
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* FARMER MODAL */}
      <div className="modal fade" id="farmerModal" tabIndex="-1">
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content">
            <form className="p-4">
              <div className="modal-header">
                <h5 className="modal-title">शेतकरी नोंदणी</h5>
                <button
                  type="button"
                  className="btn-close"
                  data-bs-dismiss="modal"
                ></button>
              </div>

              <div className="mb-3 text-start">
                <label className="form-label"> नाव</label>
                <input type="text" className="form-control" />
              </div>
              <div className="mb-3 text-start">
                <label className="form-label">गाव</label>
                <input type="text" className="form-control" />
              </div>
              <div className="mb-3 text-start">
                <label className="form-label">पत्ता</label>
                <input type="text" className="form-control" />
              </div>
              <div className="mb-3 text-start">
                <label className="form-label">मोबाईल नंबर</label>
                <input type="text" className="form-control" />
              </div>

              <button type="submit" className="btn btn-primary">
                नोंदणी करा
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* FARM MODAL */}
      <div className="modal fade" id="farmModal" tabIndex="-1">
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content">
            <form className="p-4">
              <div className="modal-header">
                <h5 className="modal-title">शेतीची नोंद</h5>
                <button
                  type="button"
                  className="btn-close"
                  data-bs-dismiss="modal"
                ></button>
              </div>

              <div className="mb-3 text-start">
                <label className="form-label">गाव</label>
                <input type="text" className="form-control" />
              </div>

              <div className="mb-3 text-start">
                <label className="form-label">शेती नाव</label>
                <input type="text" className="form-control" />
              </div>

              <div className="mb-3 text-start">
                <label className="form-label"> सर्वे नंबर (गट नं.)</label>
                <input type="text" className="form-control" />
              </div>
              <div className="mb-3 text-start">
                <label className="form-label"> क्षेत्र</label>
                <input type="text" className="form-control" />
              </div>

              <button type="submit" className="btn btn-primary">
                नोंदणी करा
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* <p className="mt-3 text-center">This is your dashboard.</p> */}
    </div>
  );
}
