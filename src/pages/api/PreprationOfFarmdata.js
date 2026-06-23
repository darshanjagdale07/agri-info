import { queryDatabase_P } from "@/lib/db";

export default async function handler(req, res) {
  const { endpoint } = req.query;

  try {
    //get list of plantation
    if (req.method === "GET" && endpoint === "getplantationname") {
      try {
        const data = await queryDatabase_P(`EXEC SP_PlantationNames_Get`);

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
        const data = await queryDatabase_P(`[SP_UnitListPrePlantation_Get]`);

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
  EXEC [SP_PreparationOfFarm_Get]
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
          "EXEC [SP_PreparationOfFarm_Search] @POFCode = @userId",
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
          "EXEC [SP_PreparationOfFarm_Delete] @POFCode = @userId",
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
    if (req.method === "POST" && endpoint === "insertpreparationoffarm") {
      const {
        plantationCode,
        fpCode,
        trDate,
        resourceCode,
        unitCode,
        qty,
        rate,
        amount,
        createdUser,
      } = req.body;

      // ✅ Validation
      if (
        !plantationCode ||
        !fpCode ||
        !trDate ||
        !resourceCode ||
        !unitCode ||
        qty === undefined ||
        rate === undefined ||
        amount === undefined ||
        !createdUser
      ) {
        return res.status(400).json({ error: "Required fields missing" });
      }

      try {
        await queryDatabase_P(
          `EXEC [SP_PreparationOfFarm_Insert]
        @PlantationCode = @plantationCode,
        @FPCode = @fpCode,
        @TrDate = @trDate,
        @ResourceCode = @resourceCode,
        @UnitCode = @unitCode,
        @Qty = @qty,
        @Rate = @rate,
        @Amount = @amount,
        @CreatedUser = @createdUser
      `,
          {
            plantationCode: Number(plantationCode),
            fpCode: Number(fpCode),
            trDate, // YYYY-MM-DD or full datetime
            resourceCode: Number(resourceCode),
            unitCode: Number(unitCode),
            qty: Number(qty),
            rate: Number(rate),
            amount: Number(amount),
            createdUser,
          },
        );

        return res.status(200).json({
          message: "Preparation of farm inserted successfully",
        });
      } catch (error) {
        console.error("Insert Preparation Of Farm Error:", error);
        return res.status(500).json({ error: "Internal server error" });
      }
    }
    //update Api
    // 🔹 UPDATE PREPARATION OF FARM
    if (req.method === "PUT" && endpoint === "updatepreparationoffarm") {
      const {
        pofCode,
        plantationCode,
        fpCode,
        trDate,
        resourceCode,
        unitCode,
        qty,
        rate,
        amount,
        modifyUser,
      } = req.body;

      // ✅ Validation
      if (
        !pofCode ||
        !plantationCode ||
        !fpCode ||
        !trDate ||
        !resourceCode ||
        !unitCode ||
        qty === undefined ||
        rate === undefined ||
        amount === undefined ||
        !modifyUser
      ) {
        return res.status(400).json({ error: "Required fields missing" });
      }

      try {
        await queryDatabase_P(
          `EXEC [SP_PreparationOfFarm_Update]
        @POFCode = @pofCode,
        @PlantationCode = @plantationCode,
        @FPCode = @fpCode,
        @TrDate = @trDate,
        @ResourceCode = @resourceCode,
        @UnitCode = @unitCode,
        @Amount = @amount,
        @Qty = @qty,
        @Rate = @rate,
        @ModifyUser = @modifyUser
      `,
          {
            pofCode: Number(pofCode),
            plantationCode: Number(plantationCode),
            fpCode: Number(fpCode),
            trDate, // YYYY-MM-DD or full datetime
            resourceCode: Number(resourceCode),
            unitCode: Number(unitCode),
            qty: Number(qty),
            rate: Number(rate),
            amount: Number(amount),
            modifyUser,
          },
        );

        return res.status(200).json({
          message: "Preparation of farm updated successfully",
        });
      } catch (error) {
        console.error("Update Preparation Of Farm Error:", error);
        return res.status(500).json({ error: "Internal server error" });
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
