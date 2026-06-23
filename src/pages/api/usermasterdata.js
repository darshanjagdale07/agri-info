import { queryDatabase_P } from "@/lib/db";

export default async function handler(req, res) {
  try {
    const { endpoint } = req.query;

    // ✅ USER LOGIN
    if (req.method === "POST" && endpoint === "user") {
      const { uname, pass } = req.body; // ✅ FIX HERE

      if (!uname || !pass) {
        return res.status(400).json({
          error: "Required fields missing",
        });
      }

      const data = await queryDatabase_P(
        "EXEC dbo.[SP_UserMaster_Valid] @UserName = @uname, @PassWord = @pass",
        { uname, pass },
      );

      return res.status(200).json(data?.recordset ?? data);
    }

    return res.status(404).json({
      error: "Invalid endpoint or method",
    });
  } catch (error) {
    console.error("API Error:", error);
    return res.status(500).json({
      error: "Server error",
      details: error.message,
    });
  }
}
