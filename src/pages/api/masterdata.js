import { queryDatabase_P } from "@/lib/db";
import { queryDatabase } from "@/lib/db";

export default async function handler(req, res) {
  try {
    const { endpoint } = req.query;

    // 🔹 GET USER TYPE LIST
    if (req.method === "GET" && endpoint === "getlist") {
      res.setHeader("Cache-Control", "no-store");

      try {
        const data = await queryDatabase(`
            EXEC [Get_UserType]
        `);

        return res.status(200).json(data);
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    // 🔹 insert user
    if (req.method === "POST" && endpoint === "insertuser") {
      const { uname, pass, userTypeId, createdUser } = req.body;

      if (
        !uname?.trim() ||
        !pass?.trim() ||
        !userTypeId ||
        !createdUser?.trim()
      ) {
        return res.status(400).json({ error: "Required fields missing" });
      }

      try {
        const data = await queryDatabase_P(
          "EXEC [SP_UserMaster_Insert] @UserName = @uname, @PassWord = @pass, @UserTypeId = @userTypeId, @CreatedUser = @createdUser",
          { uname, pass, userTypeId, createdUser },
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
          "EXEC [SP_UserMaster_Delete] @UserCode = @userId",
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
      const { urcode, uname, pass, userTypeId, ModifyUser } = req.body;

      // Validation
      if (
        !urcode ||
        !uname?.trim() ||
        !pass?.trim() ||
        !userTypeId ||
        !ModifyUser?.trim()
      ) {
        return res.status(400).json({ error: "Required fields missing" });
      }

      const data = await queryDatabase_P(
        `
    EXEC [SP_UserMaster_Update]
      @UserCode = @urcode,
      @UserName = @uname,
      @password = @pass,
      @UserTypeId = @userTypeId,
      @ModifyUser = @ModifyUser
    `,
        { urcode, uname, pass, userTypeId, ModifyUser },
      );

      return res.status(200).json({
        message: "User updated successfully",
        data,
      });
    }
    //search
    if (req.method === "GET" && endpoint === "searchuser") {
      const { id } = req.query; // read from query string

      if (!id) {
        return res.status(400).json({ error: "User ID is required" });
      }

      try {
        const data = await queryDatabase_P(
          "EXEC [SP_UserMaster_Search] @UserCode = @userId",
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
    if (req.method === "GET" && endpoint === "searchuser") {
      const { id } = req.query; // read from query string

      if (!id) {
        return res.status(400).json({ error: "User ID is required" });
      }

      try {
        const data = await queryDatabase_P(
          "EXEC [SP_UserMaster_Search] @UserCode = @userId",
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
  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({
      error: "Server error",
      details: error.message,
    });
  }
}
