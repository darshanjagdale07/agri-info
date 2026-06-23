import { queryDatabase_P } from "@/lib/db";

export default async function handler(req, res) {
  const { endpoint } = req.query;

  try {
    // 🔹 INSERT FARMER
    if (req.method === "POST" && endpoint === "insertfarmer") {
      const { farmer, villageCode, address, phno, createdUser } = req.body;

      if (!farmer || !villageCode || !address || !phno || !createdUser) {
        return res.status(400).json({ error: "Required fields missing" });
      }

      const result = await queryDatabase_P(
        `EXEC SP_GrowerMaster_Insert
      @GrowerName = @farmer,
      @VillageCode = @villageCode,
      @Address = @address,
      @PhoneNo = @phno,
      @CreatedUser = @createdUser
    `,
        {
          farmer,
          villageCode: Number(villageCode),
          address,
          phno,
          createdUser,
        },
      );

      return res.status(200).json({
        message: "Farmer inserted successfully",
      });
    }

    if (req.method === "PUT" && endpoint === "updatefarmer") {
      const {
        urcode,
        farmer,
        villageCode,

        address,
        phno,
        ModifyUser,
      } = req.body;

      // ✅ Validation
      if (
        !urcode ||
        !farmer ||
        !villageCode ||
        !address ||
        !phno ||
        !ModifyUser?.trim()
      ) {
        return res.status(400).json({ error: "Required fields missing" });
      }

      const data = await queryDatabase_P(
        `
    EXEC SP_GrowerMaster_Update
      @GrowerCode   = @urcode,
      @GrowerName   = @farmer,
      @VillageCode  = @villageCode,
      
      @Address      = @address,
      @PhoneNo      = @phno,
      @ModifyUser   = @ModifyUser
    `,
        {
          urcode: Number(urcode),
          farmer,
          villageCode: Number(villageCode),

          address,
          phno,
          ModifyUser,
        },
      );

      return res.status(200).json({
        message: "User updated successfully",
        data,
      });
    }

    //get table data
    if (req.method === "GET" && endpoint === "getuserdata") {
      res.setHeader("Cache-Control", "no-store");

      try {
        const data = await queryDatabase_P(`
  EXEC [SP_GrowerMaster_Get]
`);

        return res.status(200).json(data);
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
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
          "EXEC [SP_GrowerMaster_Search] @GrowerCode = @userId",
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
    //delete user
    if (req.method === "DELETE" && endpoint === "deleteuser") {
      const { id } = req.query; // ✅ read from query

      if (!id) {
        return res.status(400).json({ error: "User ID required" });
      }

      try {
        const data = await queryDatabase_P(
          "EXEC [SP_GrowerMaster_Delete]@GrowerCode = @userId",
          { userId: id },
        );

        return res.status(200).json({
          message: "User deleted successfully",
          data,
        });
      } catch (err) {
        console.error("Delete failed:", err);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    // 🔹 GET gav list
    if (req.method === "GET" && endpoint === "getvill") {
      const { talCode } = req.query;
      console.log("talCode:", talCode);

      if (!talCode) {
        return res.status(400).json({ error: "TalukaCode is required" });
      }

      try {
        const data = await queryDatabase_P(
          `EXEC SP_VillageMasterNameList_Get @TalCode = @TalCode`,
          { TalCode: Number(talCode) },
        );

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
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
