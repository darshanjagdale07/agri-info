import { queryDatabase_P } from "@/lib/db";
import { queryDatabase } from "@/lib/db";

export default async function handler(req, res) {
  try {
    const { endpoint } = req.query;

    // 🔹 GET district list
    if (req.method === "GET" && endpoint === "getdistrict") {
      res.setHeader("Cache-Control", "no-store");

      try {
        const data = await queryDatabase(`
            EXEC [SP_DistrictMaster_Get]
        `);

        return res.status(200).json(data);
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
    // 🔹 GET taluka list
    if (req.method === "GET" && endpoint === "gettaluka") {
      const { distcode } = req.query;
      console.log("distcode:", req.query.distcode);

      try {
        const data = await queryDatabase_P(
          `EXEC SP_TalukaMaster_Get @distCode = @distCode`,
          { distCode: Number(distcode) },
        );

        return res.status(200).json(data);
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    //get table data
    if (req.method === "GET" && endpoint === "getvillagedata") {
      res.setHeader("Cache-Control", "no-store");

      try {
        const data = await queryDatabase(`
            EXEC [SP_VillageMaster_Get]
        `);

        return res.status(200).json(data);
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    // 🔹 insert user
    if (req.method === "POST" && endpoint === "insertuser") {
      const { villagename, talukacode, createdUser } = req.body;

      if (!villagename?.trim() || !createdUser?.trim()) {
        return res.status(400).json({ error: "Required fields missing" });
      }

      try {
        const data = await queryDatabase_P(
          "EXEC [SP_VillageMaster_Insert] @VillageName = @villagename, @TalukaCode = @talukacode, @CreatedUser = @createdUser",
          { villagename, talukacode, createdUser },
        );
        return res.status(200).json(data?.recordset ?? data);
      } catch (err) {
        console.error("Insert failed:", err);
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
          "EXEC [SP_VillageMaster_Delete] @VillageCode = @VillageCode",
          { VillageCode: Number(id) },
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

    if (req.method === "GET" && endpoint === "getuserdata") {
      res.setHeader("Cache-Control", "no-store");

      try {
        const data = await queryDatabase(`
            EXEC [SP_UserMaster_Get]
        `);

        return res.status(200).json(data);
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
    // 🔹 update user
    if (req.method === "PUT" && endpoint === "updateuser") {
      const { urcode, talukacode, villagename, ModifyUser } = req.body;

      if (
        !urcode ||
        !talukacode ||
        !villagename?.trim() ||
        !ModifyUser?.trim()
      ) {
        return res.status(400).json({ error: "Required fields missing" });
      }

      try {
        const data = await queryDatabase_P(
          `
      EXEC [SP_VillageMaster_Update]
        @VillageCode = @urcode,
        @TalukaCode = @talukacode,
        @VillageName = @villagename,
        @ModifyUser = @ModifyUser
      `,
          {
            urcode: Number(urcode),
            talukacode: Number(talukacode),
            villagename,
            ModifyUser,
          },
        );

        return res.status(200).json({
          message: "Village updated successfully",
          data,
        });
      } catch (err) {
        console.error("Update failed:", err);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    //search
    if (req.method === "GET" && endpoint === "searchuser") {
      const { id } = req.query; // read from query string

      if (!id) {
        return res.status(400).json({ error: "User ID is required" });
      }

      try {
        const data = await queryDatabase_P(
          "EXEC [SP_VillageMaster_Search]  @VillageCode = @VillageCode",
          { VillageCode: Number(id) }, // ensure numeric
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
  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({
      error: "Server error",
      details: error.message,
    });
  }
}
