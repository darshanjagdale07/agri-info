import { queryDatabase } from "@/lib/db";

export default async function handler(req, res) {
  try {
    const { endpoint } = req.query;

    // 🔹 GET COMPANY DATA
    if (req.method === "GET" && endpoint === "getdata") {
      res.setHeader("Cache-Control", "no-store");
      const data = await queryDatabase("SP_CompanyName_Get");
      return res.status(200).json(data);
    }

    // 🔹 INVALID ENDPOINT OR METHOD
    return res.status(400).json({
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
