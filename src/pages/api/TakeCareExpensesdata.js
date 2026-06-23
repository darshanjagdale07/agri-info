import { queryDatabase_P } from "@/lib/db";

export default async function handler(req, res) {
  const { endpoint } = req.query;

  try {
    //
    if (req.method === "GET" && endpoint === "gettakecarelist") {
      try {
        const data = await queryDatabase_P(`[SP_TakeCareTypeMedicenelist_Get]`);

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
    if (req.method === "GET" && endpoint === "getmedecinelist") {
      const { id } = req.query;

      if (!id) {
        return res.status(400).json({ error: "medicine code is required" });
      }

      try {
        const data = await queryDatabase_P(
          `EXEC [SP_MedicineNamelist_Get] @MedicineTypeCode = @id`,
          { id: Number(id) },
        );

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
    //get list of plantation type
    if (req.method === "GET" && endpoint === "getplantationType") {
      try {
        const data = await queryDatabase_P(`EXEC [SP_PlantationTypeNames_Get]`);

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
    //get farm pre preparation list
    if (req.method === "GET" && endpoint === "getpreparationlist") {
      try {
        const data = await queryDatabase_P(`SP_FarmPreparationList_Get`);

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    if (req.method === "GET" && endpoint === "getfarmresourcelist") {
      try {
        const data = await queryDatabase_P(`SP_FarmResourceList_Get`);

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    if (req.method === "GET" && endpoint === "getunitlist") {
      try {
        const data = await queryDatabase_P(
          `[SP_UnitListPlantationMedicineExpense_Get]`,
        );

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    //get Farmer names
    if (req.method === "GET" && endpoint === "getfarmername") {
      const { villcode } = req.query;

      if (!villcode) {
        return res.status(400).json({ error: "VillageCode is required" });
      }

      try {
        const data = await queryDatabase_P(
          `EXEC SP_Farmername_Get @VillageCode = @villcode`,
          { villcode: Number(villcode) },
        );

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
    //get userdata
    if (req.method === "GET" && endpoint === "getuserdata") {
      res.setHeader("Cache-Control", "no-store");

      try {
        const data = await queryDatabase_P(`
  EXEC [SP_TakeCareExpense_Get]
`);

        return res.status(200).json(data);
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    //search data
    if (req.method === "GET" && endpoint === "searchuser") {
      const { id } = req.query; // read from query string

      if (!id) {
        return res.status(400).json({ error: "User ID is required" });
      }

      try {
        const data = await queryDatabase_P(
          "EXEC [SP_TakeCareExpense_Search] @TCECode = @userId",
          { userId: Number(id) }, // ensure numeric
        );

        return res.status(200).json({
          message: "User fetched successfully",
          data: data.recordset, // ✅ IMPORTANT
        });
      } catch (err) {
        console.error("Fetch failed:", err);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    if (req.method === "DELETE" && endpoint === "deleteuser") {
      const { id } = req.query; // read from query

      if (!id) {
        return res.status(400).json({
          error: "User ID required",
        });
      }

      try {
        const result = await queryDatabase_P(
          "EXEC [SP_TakeCareExpense_Delete] @TCECode = @userId",
          { userId: id },
        );

        return res.status(200).json({
          message: "User deleted successfully",
          result,
        });
      } catch (error) {
        console.error("Delete failed:", error);

        return res.status(500).json({
          error: "Internal Server Error",
        });
      }
    }
    //insert data
    if (req.method === "POST" && endpoint === "inserttakecareexpense") {
      try {
        const {
          trDate,

          medicineCode,
          unitCode,
          pcode,
          qty,
          rate,
          amount,
          billNo,
          company,
          shop,
          createdUser,
        } = req.body;

        // 🔎 Validation
        if (
          !trDate ||
          !medicineCode ||
          !unitCode ||
          !pcode ||
          qty == null ||
          rate == null ||
          amount == null ||
          !billNo ||
          !company ||
          !shop ||
          !createdUser
        ) {
          return res.status(400).json({
            error: "Required fields are missing",
          });
        }

        // ✅ Execute Stored Procedure
        await queryDatabase_P(
          `
      EXEC dbo.SP_TakeCareExpense_Insert
        @TrDate = @TrDate,
       
        @MedicineCode = @MedicineCode,
        @UnitCode = @UnitCode,
        @Qty = @Qty,
        @Rate = @Rate,
        @Amount = @Amount,
        @PlantationCode = @PlantationCode,
        @BillNumber = @BillNo,
        @Company  = @Company,
        @Shop = @Shop,
        @CreatedUser = @CreatedUser
      `,
          {
            TrDate: trDate,

            MedicineCode: Number(medicineCode),
            UnitCode: Number(unitCode),
            Qty: Number(qty),
            Rate: Number(rate),
            Amount: Number(amount),
            PlantationCode: Number(pcode),
            BillNo: billNo,
            Company: company,
            Shop: shop,
            CreatedUser: createdUser,
          },
        );

        return res.status(200).json({
          message: "Take care expense inserted successfully",
        });
      } catch (error) {
        console.error("Insert TakeCare Expense Error:", error);
        return res.status(500).json({
          error: "Internal server error",
        });
      }
    }
    //update Api
    if (req.method === "PUT" && endpoint === "updatetakecareexpense") {
      try {
        const {
          tceCode,
          trDate,
          pcode,
          medicineCode,
          unitCode,
          qty,
          rate,
          amount,
          billNo,
          company,
          shop,
          modifyUser,
        } = req.body;

        // 🔎 Validation
        if (
          !tceCode ||
          !trDate ||
          !pcode ||
          !medicineCode ||
          !unitCode ||
          qty == null ||
          rate == null ||
          amount == null ||
          !billNo ||
          !company ||
          !shop ||
          !modifyUser
        ) {
          return res.status(400).json({
            error: "Required fields are missing",
          });
        }

        // ✅ Execute Stored Procedure
        await queryDatabase_P(
          `
      EXEC dbo.SP_TakeCareExpense_Update
        @TCECode = @TCECode,
        @TrDate = @TrDate,
        @MedicineCode = @MedicineCode,
        @UnitCode = @UnitCode,
        @Qty = @Qty,
        @Rate = @Rate,
        @Amount = @Amount,
        @PlantationCode = @PlantationCode,
        @BillNumber = @BillNo,
        @Company = @Company,
        @Shop = @Shop,
        @ModifyUser = @ModifyUser
      `,
          {
            TCECode: Number(tceCode),
            TrDate: trDate,
            MedicineCode: Number(medicineCode),
            UnitCode: Number(unitCode),
            Qty: Number(qty),
            Rate: Number(rate),
            Amount: Number(amount),
            PlantationCode: Number(pcode),
            BillNo: billNo,
            Company: company,
            Shop: shop,
            ModifyUser: modifyUser,
          },
        );

        return res.status(200).json({
          message: "Take care expense updated successfully",
        });
      } catch (error) {
        console.error("Update TakeCare Expense Error:", error);
        return res.status(500).json({
          error: "Internal server error",
        });
      }
    }
    // ❌ Invalid endpoint or method
    return res.status(404).json({
      error: "Invalid API endpoint or method",
    });
  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({
      error: "Internal Server Error",
      details: error.message,
    });
  }
}
