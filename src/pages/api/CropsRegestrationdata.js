import { queryDatabase_P } from "@/lib/db";

export default async function handler(req, res) {
  const { endpoint } = req.query;
  //get list of farms
  try {
    if (req.method === "GET" && endpoint === "getfarmname") {
      const { villcode } = req.query;

      if (!villcode) {
        return res.status(400).json({ error: "VillageCode is required" });
      }

      try {
        const data = await queryDatabase_P(
          `EXEC SP_FarmName_Get @VillageCode = @villcode`,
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
  EXEC [SP_PlantationData_Get]
`);

        return res.status(200).json(data);
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
    // 🔹 INSERT FARM
    if (req.method === "POST" && endpoint === "insertplantation") {
      const {
        villageCode,
        trDate,
        farmCode,
        growerCode,
        plantationName,
        plantArea,
        createdUser,
      } = req.body;

      // ✅ Validation
      if (
        !villageCode ||
        !farmCode ||
        !trDate ||
        !growerCode ||
        !plantationName ||
        plantArea === undefined ||
        plantArea === null ||
        !createdUser
      ) {
        return res.status(400).json({
          error: "Required fields missing",
        });
      }

      const result = await queryDatabase_P(
        `EXEC [dbo].[SP_PlantationData_Insert]
      @VillageCode     = @VillageCode,
      @FarmCode        = @FarmCode,
       @GrowerCode       = @GrowerCode,
      @PlantationName  = @PlantationName,
      @PlantArea       = @PlantArea,
      @TrDate       = @TrDate,
      @CreatedUser     = @CreatedUser`,
        {
          VillageCode: Number(villageCode),
          FarmCode: Number(farmCode),
          GrowerCode: Number(growerCode),
          PlantationName: plantationName,
          PlantArea: Number(plantArea),
          CreatedUser: createdUser,
          TrDate: trDate,
        },
      );

      return res.status(200).json({
        message: "Plantation inserted successfully",
        data: result?.recordset ?? result,
      });
    }
    //search data
    if (req.method === "GET" && endpoint === "searchuser") {
      const { id } = req.query; // read from query string

      if (!id) {
        return res.status(400).json({ error: "User ID is required" });
      }

      try {
        const data = await queryDatabase_P(
          "EXEC [SP_Plantationdata_Search] @PlantationCode = @userId",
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
    if (req.method === "PUT" && endpoint === "updateplantationdata") {
      const {
        plantationCode,
        trDate,
        villageCode,
        farmCode,
        growerCode,
        plantationName,
        plantArea,
        modifyUser,
      } = req.body;

      // ✅ Validation
      if (
        !plantationCode ||
        !trDate ||
        !villageCode ||
        !farmCode ||
        !growerCode ||
        !plantationName ||
        plantArea === undefined ||
        !modifyUser
      ) {
        return res.status(400).json({ error: "Required fields missing" });
      }

      try {
        await queryDatabase_P(
          `
      EXEC [SP_PlantationData_Update]
        @PlantationCode = @plantationCode,
        @TrDate = @trDate,
        @VillageCode = @villageCode,
        @FarmCode = @farmCode,
        @GrowerCode = @growerCode,
        @PlantationName = @plantationName,
        @PlantArea = @plantArea,
        @ModifyUser = @modifyUser
      `,
          {
            plantationCode: Number(plantationCode),
            trDate, // YYYY-MM-DD or full datetime
            villageCode: Number(villageCode),
            farmCode: Number(farmCode),
            growerCode: Number(growerCode),
            plantationName,
            plantArea: Number(plantArea),
            modifyUser,
          },
        );

        return res.status(200).json({
          message: "Plantation data updated successfully",
        });
      } catch (error) {
        console.error("Update Plantation Data Error:", error);
        return res.status(500).json({ error: "Internal server error" });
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
          "EXEC [SP_PlantationData_Delete] @PlantationCode = @userId",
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
