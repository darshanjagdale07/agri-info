import { queryDatabase_P } from "@/lib/db";

export default async function handler(req, res) {
  const { endpoint } = req.query;

  try {
    //
    if (req.method === "GET" && endpoint === "getgender") {
      try {
        const data = await queryDatabase_P(`EXEC [SP_GenderList_Get]`);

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
  EXEC [SP_PostHarvestingExpenses_Get]
`);

        return res.status(200).json(data);
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    if (req.method === "GET" && endpoint === "gettakecarelist") {
      try {
        const data = await queryDatabase_P(`[SP_TakeCareTypelist_Get]`);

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
        const data = await queryDatabase_P(`SP_UnitList_Get`);

        return res.status(200).json({
          data: data.recordset || [],
        });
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
          "EXEC [SP_PostHarvestingExpenses_Search] @PHECode = @userId",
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
          "EXEC [SP_PostHarvestingExpenses_Delete] @PHECode = @userId",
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
    if (req.method === "POST" && endpoint === "insertpostharvestingexpense") {
      try {
        const {
          TrDate,
          PlantationCode,
          LabourQty,
          Gender,
          LabourRate,
          Amount,
          Remark,
          CreatedUser,
        } = req.body;

        // ✅ Convert to numbers first
        const plantation = Number(PlantationCode);
        const qty = Number(LabourQty);
        const gender = Number(Gender);
        const rate = Number(LabourRate);
        const amount = Number(Amount);

        // ✅ Validation
        if (
          !TrDate ||
          !CreatedUser ||
          plantation <= 0 ||
          gender <= 0 ||
          isNaN(qty) ||
          qty < 0 ||
          isNaN(rate) ||
          rate < 0 ||
          isNaN(amount) ||
          amount < 0
        ) {
          return res.status(400).json({
            error: "Required fields are missing or invalid",
          });
        }

        // ✅ Execute Stored Procedure
        await queryDatabase_P(
          `
      EXEC dbo.SP_PostHarvestingExpenses_Insert
          @TrDate         = @TrDate,
          @PlantationCode = @PlantationCode,
          @LabourQty      = @LabourQty,
          @Gender         = @Gender,
          @LabourRate     = @LabourRate,
          @Amount         = @Amount,
          @Remark         = @Remark,
          @CreatedUser    = @CreatedUser
      `,
          {
            TrDate: new Date(TrDate),
            PlantationCode: plantation,
            LabourQty: qty,
            Gender: gender,
            LabourRate: rate,
            Amount: amount,
            Remark: Remark || "",
            CreatedUser: CreatedUser,
          },
        );

        return res.status(200).json({
          message: "Post harvesting expense inserted successfully",
        });
      } catch (error) {
        console.error("Insert PostHarvesting Expense Error:", error);
        return res.status(500).json({
          error: "Internal server error",
        });
      }
    }

    //update Api
    if (req.method === "PUT" && endpoint === "updatepostharvestingexpense") {
      try {
        const {
          pheCode,
          trDate,
          plantationCode,
          labourQty,
          gender,
          labourRate,
          amount,
          remark,
          modifyUser,
        } = req.body;

        // ✅ Validation
        if (
          !pheCode ||
          !trDate ||
          Number(plantationCode) <= 0 ||
          Number(labourQty) < 0 ||
          Number(gender) <= 0 ||
          Number(labourRate) < 0 ||
          Number(amount) < 0 ||
          !modifyUser
        ) {
          return res.status(400).json({
            error: "Required fields are missing or invalid",
          });
        }

        // ✅ Execute Stored Procedure
        await queryDatabase_P(
          `
        EXEC dbo.SP_PostHarvestingExpenses_Update
          @PHECode        = @PHECode,
          @TrDate         = @TrDate,
          @PlantationCode = @PlantationCode,
          @LabourQty      = @LabourQty,
          @Gender         = @Gender,
          @LabourRate     = @LabourRate,
          @Amount         = @Amount,
          @Remark         = @Remark,
          @ModifyUser     = @ModifyUser
        `,
          {
            PHECode: Number(pheCode),
            TrDate: new Date(trDate),
            PlantationCode: Number(plantationCode),
            LabourQty: Number(labourQty || 0),
            Gender: Number(gender),
            LabourRate: Number(labourRate || 0),
            Amount: Number(amount || 0),
            Remark: remark || "",
            ModifyUser: modifyUser,
          },
        );

        return res.status(200).json({
          message: "Post Harvesting expense updated successfully",
        });
      } catch (error) {
        console.error("Update Post Harvesting Expense Error:", error);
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
