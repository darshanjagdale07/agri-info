import { queryDatabase_P } from "@/lib/db";
import { queryDatabase } from "@/lib/db";

export default async function handler(req, res) {
  try {
    const { endpoint } = req.query;

    //
    if (req.method === "GET" && endpoint === "getFertilizerType") {
      res.setHeader("Cache-Control", "no-store");

      try {
        const data = await queryDatabase(`
            EXEC [SP_FertilizerTypeList_Get]
        `);

        return res.status(200).json(data);
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    //get table data
    if (req.method === "GET" && endpoint === "getfertilizerdata") {
      res.setHeader("Cache-Control", "no-store");

      try {
        const data = await queryDatabase(`
            EXEC [SP_fertilizerMaster_Get]
        `);

        return res.status(200).json(data);
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    // 🔹 insert user
    if (req.method === "POST" && endpoint === "insertfertilizer") {
      const { fertilizerName, fertilizerTypeCode, createdUser, modifyUser } =
        req.body;

      if (!fertilizerName?.trim() || !createdUser?.trim()) {
        return res.status(400).json({ error: "Required fields missing" });
      }

      try {
        const data = await queryDatabase_P(
          `EXEC [SP_FertilizerMaster_Insert] 
        @FertilizerName = @fertilizerName,
        @FertilizerTypeCode = @fertilizerTypeCode,
        @CreateUser = @createdUser,
        @ModifyUser = @modifyUser`,
          {
            fertilizerName,
            fertilizerTypeCode,
            createdUser,
            modifyUser: createdUser,
          },
        );

        return res.status(200).json(data?.recordset ?? data);
      } catch (err) {
        console.error("Insert failed:", err);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    // 🔹 update user
    if (req.method === "PUT" && endpoint === "updatefertilizer") {
      const { fertilizerCode, fertilizerName, fertilizerTypeCode, modifyUser } =
        req.body;

      // ✅ Validation
      if (!fertilizerCode || !fertilizerName?.trim() || !modifyUser?.trim()) {
        return res.status(400).json({ error: "Required fields missing" });
      }

      try {
        const data = await queryDatabase_P(
          `EXEC [SP_FertilizerMaster_Update]
        @FertilizerCode = @fertilizerCode,
        @FertilizerName = @fertilizerName,
        @FertilizerTypeCode = @fertilizerTypeCode,
        @ModifyUser = @modifyUser`,
          {
            fertilizerCode: Number(fertilizerCode),
            fertilizerName,
            fertilizerTypeCode,
            modifyUser,
          },
        );

        return res.status(200).json({
          message: "Fertilizer updated successfully",
          data: data?.recordset ?? data,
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
          "EXEC [SP_FertilizerMaster_Search] @FertilizerCode = @FertilizerCode",
          { FertilizerCode: Number(id) }, // ensure numeric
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
    //delete fertilizer
    if (req.method === "DELETE" && endpoint === "deleteuser") {
      const { id } = req.query; // ✅ read from query

      if (!id) {
        return res.status(400).json({ error: "User ID required" });
      }

      try {
        const data = await queryDatabase_P(
          "EXEC [SP_FertilizerMaster_Delete] @FertilizerCode = @FertilizerCode",
          { FertilizerCode: Number(id) },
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
  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({
      error: "Server error",
      details: error.message,
    });
  }
}
