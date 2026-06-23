import { queryDatabase_P } from "@/lib/db";

export default async function handler(req, res) {
  const { endpoint } = req.query;

  try {
    if (req.method === "GET" && endpoint === "getfertilizerlist") {
      const { fertilizerTypeCode } = req.query;

      try {
        const data = await queryDatabase_P(
          `EXEC [SP_FertilizerList_Get] @FertilizerTypeCode = @fertilizerTypeCode`,
          { fertilizerTypeCode: Number(fertilizerTypeCode) },
        );

        return res.status(200).json(data);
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
          `[SP_UnitListPlantationFertilizerExpense_Get]`,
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
  EXEC [SP_PlantationExpenseFertilizer_Get]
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
          "EXEC [SP_PlantationExpenseFertilizer_Search] @PEFCode = @userId",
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
          "EXEC [SP_PlantationExpenseFertilizer_Delete] @PEFCode = @userId",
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
    if (
      req.method === "POST" &&
      endpoint === "insertplantationexpensefertilizer"
    ) {
      try {
        const {
          trDate,
          plantationCode,
          fertilizerCode,
          unitCode,
          qty,
          rate,
          amount,
          company,
          shop,
          billNo,
          createdUser,
        } = req.body;

        // 🔎 Validation
        if (
          !trDate ||
          !plantationCode ||
          !fertilizerCode ||
          !unitCode ||
          qty == null ||
          rate == null ||
          amount == null ||
          !createdUser
        ) {
          return res.status(400).json({
            error: "Required fields are missing",
          });
        }

        // ✅ Execute Stored Procedure
        await queryDatabase_P(
          `
      EXEC SP_PlantationExpenseFertilizer_Insert
        @TrDate = @TrDate,
        @PlantationCode = @PlantationCode,
        @FertilizerCode = @FertilizerCode,
        @UnitCode = @UnitCode,
        @Qty = @Qty,
        @Rate = @Rate,
        @Amount = @Amount,
        @Company = @Company,
        @Shop = @Shop,
        @BillNo = @BillNo,
        @CreatedUser = @CreatedUser
      `,
          {
            TrDate: trDate,
            PlantationCode: Number(plantationCode),
            FertilizerCode: Number(fertilizerCode),
            UnitCode: Number(unitCode),
            Qty: Number(qty),
            Rate: Number(rate),
            Amount: Number(amount),
            Company: company || null,
            Shop: shop || null,
            BillNo: billNo || null,
            CreatedUser: createdUser,
          },
        );

        return res.status(200).json({
          message: "Fertilizer expense inserted successfully",
        });
      } catch (error) {
        console.error("Insert Fertilizer Expense Error:", error);
        return res.status(500).json({
          error: "Internal server error",
        });
      }
    }

    //update Api
    if (
      req.method === "PUT" &&
      endpoint === "updateplantationexpensefertilizer"
    ) {
      try {
        const {
          pefCode,
          trDate,
          plantationCode,
          fertilizerCode,
          unitCode,
          qty,
          rate,
          amount,
          company,
          shop,
          billNo,
          modifyUser,
        } = req.body;

        // 🔎 Validation
        if (
          !pefCode ||
          !trDate ||
          !plantationCode ||
          !fertilizerCode ||
          !unitCode ||
          qty == null ||
          rate == null ||
          amount == null ||
          !modifyUser
        ) {
          return res.status(400).json({
            error: "Required fields are missing",
          });
        }

        // ✅ Execute Stored Procedure
        await queryDatabase_P(
          `
      EXEC SP_PlantationExpenseFertilizer_Update
        @PEFCode = @PEFCode,
        @TrDate = @TrDate,
        @PlantationCode = @PlantationCode,
        @FertilizerCode = @FertilizerCode,
        @UnitCode = @UnitCode,
        @Qty = @Qty,
        @Rate = @Rate,
        @Amount = @Amount,
        @Company = @Company,
        @Shop = @Shop,
        @BillNo = @BillNo,
        @ModifyUser = @ModifyUser
      `,
          {
            PEFCode: Number(pefCode),
            TrDate: trDate,
            PlantationCode: Number(plantationCode),
            FertilizerCode: Number(fertilizerCode),
            UnitCode: Number(unitCode),
            Qty: Number(qty),
            Rate: Number(rate),
            Amount: Number(amount),
            Company: company || null,
            Shop: shop || null,
            BillNo: billNo || null,
            ModifyUser: modifyUser,
          },
        );

        return res.status(200).json({
          message: "Fertilizer expense updated successfully",
        });
      } catch (error) {
        console.error("Update Fertilizer Expense Error:", error);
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
