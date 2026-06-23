import { queryDatabase_P, queryDatabase } from "@/lib/db";

export default async function handler(req, res) {
  const { endpoint } = req.query;
  //get data
  try {
    if (req.method === "GET" && endpoint === "getuserdata") {
      res.setHeader("Cache-Control", "no-store");

      try {
        const data = await queryDatabase_P(`
  EXEC [SP_FarmMaster_Get]
`);

        return res.status(200).json(data);
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    //delete user
    if (req.method === "DELETE" && endpoint === "deleteuser") {
      const { id } = req.query; // read from query

      if (!id) {
        return res.status(400).json({
          error: "User ID required",
        });
      }

      try {
        const result = await queryDatabase_P(
          "EXEC [SP_FarmMaster_Delete] @FarmCode = @userId",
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

    //search user
    if (req.method === "GET" && endpoint === "searchuser") {
      const { id } = req.query; // read from query string

      if (!id) {
        return res.status(400).json({ error: "User ID is required" });
      }

      try {
        const data = await queryDatabase_P(
          "EXEC [SP_FarmMaster_Search] @Farmcode = @userId",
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

    // 🔹 INSERT FARM
    if (req.method === "POST" && endpoint === "insertfarm") {
      const { farmN, sno, area, createdUser, villageCode } = req.body;

      // ✅ Validation
      if (
        !farmN ||
        !sno ||
        area === undefined ||
        area === null ||
        !createdUser ||
        !villageCode
      ) {
        return res.status(400).json({
          error: "Required fields missing",
        });
      }

      const result = await queryDatabase_P(
        `EXEC [SP_FarmMaster_Insert]
      @FarmName     = @farmN,
      @SurveyNo     = @sno,
      @Area         = @area,
      @CreatedUser  = @createdUser,
      @VillageCode  = @villageCode`,
        {
          farmN,
          sno, // string, don't convert
          area: Number(area),
          createdUser,
          villageCode: Number(villageCode),
        },
      );

      return res.status(200).json({
        message: "Farm inserted successfully",
        data: result?.recordset ?? result,
      });
    }
    //update farm
    if (req.method === "PUT" && endpoint === "updatefarm") {
      const {
        urcode, // FarmCode
        farmName, // FarmName
        surveyNo, // SurveyNo
        area, // Area

        villageCode,
        ModifyUser,
      } = req.body;

      // ✅ Validation (FIXED)
      if (
        urcode === undefined ||
        urcode === null ||
        !farmName?.trim() ||
        !surveyNo?.trim() ||
        area === undefined ||
        area === null ||
        villageCode === undefined ||
        villageCode === null ||
        !ModifyUser?.trim()
      ) {
        return res.status(400).json({ error: "Required fields missing" });
      }

      // ✅ Safe numeric conversion
      const payload = {
        urcode: Number(urcode),
        area: Number(area),
        villageCode: Number(villageCode),
      };

      if (Object.values(payload).some(Number.isNaN)) {
        return res.status(400).json({ error: "Invalid numeric value" });
      }

      try {
        const result = await queryDatabase_P(
          `
      EXEC SP_FarmMaster_Update
        @FarmCode     = @urcode,
        @FarmName     = @farmName,
        @SurveyNo     = @surveyNo,
        @Area         = @area,
        @ModifyUser   = @ModifyUser,
        @VillageCode  = @villageCode
      `,
          {
            urcode: payload.urcode,
            farmName,
            surveyNo,
            area: payload.area,
            ModifyUser,
            villageCode: payload.villageCode,
          },
        );

        return res.status(200).json({
          message: "Farm updated successfully",
          data: result?.recordset ?? result,
        });
      } catch (error) {
        console.error("Update Farm Error:", error);
        return res.status(500).json({ error: "Server error" });
      }
    }

    // 🔹 INVALID ENDPOINT (KEEP AT END)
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
