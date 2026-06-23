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
  EXEC [SP_TakeCareOtherExpense_Get]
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
          "EXEC [SP_TakeCareOtherExpense_Search] @TCOECode = @userId",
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
          "EXEC [SP_TakeCareOtherExpense_Delete] @TCOECode = @userId",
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
    if (req.method === "POST" && endpoint === "inserttakecareotherexpense") {
      try {
        const { trDate, pcode, takeCareCode, amount, createdUser } = req.body;

        // 🔎 Validation
        if (
          !trDate ||
          !pcode ||
          !takeCareCode ||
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
      EXEC dbo.SP_TakeCareOtherExpense_Insert
        @TrDate          = @TrDate,
        @PCode  = @PlantationCode,
       @TakeCareCode    = @TakeCareCode,
        @Amount          = @Amount,
         @CreatedUser     = @CreatedUser
      `,
          {
            TrDate: trDate,
            PlantationCode: Number(pcode),
            TakeCareCode: Number(takeCareCode),
            Amount: Number(amount),
            CreatedUser: createdUser,
          },
        );

        return res.status(200).json({
          message: "Take care other expense inserted successfully",
        });
      } catch (error) {
        console.error("Insert TakeCare Other Expense Error:", error);
        return res.status(500).json({
          error: "Internal server error",
        });
      }
    }

    //update Api
    if (req.method === "PUT" && endpoint === "updatetakecareotherexpense") {
      try {
        const { toeCode, trDate, pcode, takeCareCode, amount, modifyUser } =
          req.body;

        // 🔎 Validation
        if (
          !toeCode ||
          !trDate ||
          !pcode ||
          !takeCareCode ||
          amount == null ||
          !modifyUser
        ) {
          return res.status(400).json({
            error: "Required fields are missing",
          });
        }

        await queryDatabase_P(
          `
      EXEC [SP_TakeCareOtherExpense_Update]
       @TCOECode       = @TOECode,
        @TrDate         = @TrDate,
        @PCode = @PlantationCode,
        @TakeCareCode   = @TakeCareCode,
        @Amount         = @Amount,
        @ModifyUser     = @ModifyUser
      `,
          {
            TOECode: Number(toeCode),
            TrDate: trDate,
            PlantationCode: Number(pcode),
            TakeCareCode: Number(takeCareCode),
            Amount: Number(amount),
            ModifyUser: modifyUser,
          },
        );

        return res.status(200).json({
          message: "Take care other expense updated successfully",
        });
      } catch (error) {
        console.error("Update Other Expense Error:", error);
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
