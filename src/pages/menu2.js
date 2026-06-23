"use client";

import "bootstrap/dist/css/bootstrap.min.css";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Navbar from "../components/Navbar";
import FarmerModal from "../components/FarmerModal";
import FarmModal from "../components/FarmModal";
import NewUser from "../components/NewUser";
import VillageModel from "../components/VillageModel";
import CropsRegestration from "../components/CropsRegestrationModal";
import PreprationOfFarmModal from "../components/PreprationOfFarmModal";
import PlantationExpenses from "../components/PlantationExpenses";
import FertilizerModel from "../components/FertilizerModel";
import MedicinModel from "../components/MedicinModel";
import PlantationExpensesFertilizerModel from "../components/PlantationExpensesFertilizerModel";
import TakeCareExpenses from "../components/TakeCareExpenses";
import TakeCareLabourExpensesModel from "../components/TakeCareLabourExpensesModel";
import HarvestingExpenses from "../components/HarvestingExpenses";
import SoldExpencesModel from "../components/SoldExpencesModel";
import PostHarvestingExpensesModel from "../components/PostHarvestingExpensesModel";
import PartyMasterModel from "../components/PartyMasterModel";
import IncomeModel from "../components/IncomeModel";
import MoneyIncomeModel from "../components/MoneyIncomeModel";
import PartyLedger from "../components/PartyLedger";
import PlantationLedger from "../components/PlantationLedger";
import ProductionModel from "../components/ProductionModel";
import SalesInvoiceModel from "../components/SalesInvoiceModel";
import StockLedger from "../components/StockLedger";
import TakeCareOtherExpenses from "../components/TakeCareOtherExpenses";
export default function MenuPage() {
  const router = useRouter();

  useEffect(() => {
    const storedUser = sessionStorage.getItem("UserName") || "";
    if (!storedUser.trim()) {
      router.push("/");
      return;
    }
  }, [router]);

  useEffect(() => {
    import("bootstrap/dist/js/bootstrap.bundle.min.js");
  }, []);

  return (
    <div
      style={{
        backgroundImage: "url('/images/BackgroundForHomePage.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        minHeight: "100vh",
      }}
    >
      <Navbar />

      <FarmerModal />
      <FarmModal />
      <NewUser />
      <CropsRegestration />
      <VillageModel />
      <PreprationOfFarmModal />
      <PlantationExpenses />
      <FertilizerModel />
      <MedicinModel />
      <PlantationExpensesFertilizerModel />
      <TakeCareExpenses />
      <TakeCareLabourExpensesModel />
      <HarvestingExpenses />
      <SoldExpencesModel />
      <PostHarvestingExpensesModel />
      <PartyMasterModel />
      <IncomeModel />
      <MoneyIncomeModel />
      <PartyLedger />
      <PlantationLedger />
      <SalesInvoiceModel />
      <ProductionModel />
      <StockLedger />
      <TakeCareOtherExpenses />
    </div>
  );
}
