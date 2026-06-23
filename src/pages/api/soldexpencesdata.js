import { queryDatabase_P } from "@/lib/db";

export default async function handler(req, res) {
  const { endpoint } = req.query;

  try {
    //
    if (req.method === "GET" && endpoint === "getPartyMasterNameList") {
      try {
        const data = await queryDatabase_P(`EXEC [SP_PartyMasterNameList_Get]`);

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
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
  EXEC [SP_SoldingExpenses_Get]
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
          "EXEC [SP_SoldingExpenses_Search] @SECode= @userId",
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
          "EXEC [dbo].[SP_SoldingExpenses_Delete] @SECode = @userId",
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
    if (req.method === "POST" && endpoint === "insertsoldingexpense") {
      try {
        const {
          trDate,
          plantationCode,
          labourQty,
          gender,
          transportRate,
          labourRate,
          amount,
          remark,
          createdUser,
          pcode,
        } = req.body;

        // ✅ Validation
        if (
          !trDate ||
          Number(plantationCode) <= 0 ||
          Number(labourQty) < 0 ||
          Number(gender) <= 0 ||
          transportRate == null ||
          labourRate == null ||
          amount == null ||
          !createdUser
        ) {
          return res.status(400).json({
            error: "Required fields are missing or invalid",
          });
        }

        // ✅ Execute Stored Procedure
        await queryDatabase_P(
          `
        EXEC dbo.SP_SoldingExpenses_Insert
          @TrDate          = @TrDate,
          @PlantationCode  = @PlantationCode,
          @LabourQty       = @LabourQty,
          @Gender          = @Gender,
          @TransportRate   = @TransportRate,
          @LabourRate      = @LabourRate,
          @Amount          = @Amount,
          @Remark          = @Remark,
          @CreatedUser     = @CreatedUser,
          @PartyCode=@PartyCode
        `,
          {
            TrDate: new Date(trDate),
            PlantationCode: Number(plantationCode),
            LabourQty: Number(labourQty || 0),
            Gender: Number(gender),
            TransportRate: Number(transportRate || 0),
            LabourRate: Number(labourRate || 0),
            Amount: isNaN(Number(amount)) ? 0 : Number(amount),
            Remark: remark || "",
            CreatedUser: createdUser,
            PartyCode: pcode,
          },
        );

        return res.status(200).json({
          message: "Solding expense inserted successfully",
        });
      } catch (error) {
        console.error("Insert Solding Expense Error:", error);
        return res.status(500).json({
          error: "Internal server error",
        });
      }
    }

    //update Api
    if (req.method === "PUT" && endpoint === "updatesoldingexpense") {
      try {
        const {
          seCode,
          trDate,
          plantationCode,
          labourQty,
          gender,
          transportRate,
          labourRate,
          amount,
          remark,
          modifyUser,
          pcode,
        } = req.body;

        // ✅ Validation
        if (
          Number(seCode) <= 0 ||
          !trDate ||
          Number(plantationCode) <= 0 ||
          labourQty == null ||
          gender == null ||
          transportRate == null ||
          labourRate == null ||
          amount == null ||
          !modifyUser
        ) {
          return res.status(400).json({
            error: "Required fields are missing or invalid",
          });
        }

        // ✅ Execute Stored Procedure
        await queryDatabase_P(
          `
        EXEC dbo.SP_SoldingExpenses_Update
            @SECode        = @SECode,
            @TrDate        = @TrDate,
            @PlantationCode= @PlantationCode,
            @LabourQty     = @LabourQty,
            @Gender        = @Gender,
            @TransportRate = @TransportRate,
            @LabourRate    = @LabourRate,
            @Amount        = @Amount,
            @Remark        = @Remark,
             @PartyCode= @PartyCode,
            @ModifyUser    = @ModifyUser
        `,
          {
            SECode: Number(seCode),
            TrDate: new Date(trDate),
            PlantationCode: Number(plantationCode),
            LabourQty: Number(labourQty || 0),
            Gender: Number(gender || 0),
            TransportRate: Number(transportRate || 0),
            LabourRate: Number(labourRate || 0),
            Amount: Number(amount || 0),
            Remark: remark || "",
            ModifyUser: modifyUser,
            PartyCode: pcode,
          },
        );

        return res.status(200).json({
          message: "Solding expense updated successfully",
        });
      } catch (error) {
        console.error("Update Solding Expense Error:", error);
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
