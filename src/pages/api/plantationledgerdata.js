import { queryDatabase_P } from "@/lib/db";

export default async function handler(req, res) {
  const { endpoint } = req.query;

  try {
    if (req.method === "GET" && endpoint === "getPlantationlegderNames") {
      try {
        const data = await queryDatabase_P(`[SP_PlantationlegderNames_Get]`);

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
    if (req.method === "GET" && endpoint === "getplantationledger") {
      res.setHeader("Cache-Control", "no-store");

      try {
        const { PlantationCode, FromDate, ToDate } = req.query;

        // Validation
        if (!PlantationCode || !FromDate || !ToDate) {
          return res.status(400).json({ error: "Missing required parameters" });
        }

        const data = await queryDatabase_P(
          `
      EXEC SP_PlantationLedger
        @PlantationCode = @PlantationCode,
        @FromDate = @FromDate,
        @ToDate = @ToDate
      `,
          {
            PlantationCode: Number(PlantationCode),
            FromDate: FromDate,
            ToDate: ToDate,
          },
        );

        return res.status(200).json(data);
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
    if (req.method === "GET" && endpoint === "getfirstexpense") {
      const { PlantationCode, plantationcode } = req.query;
      const plantationCodeValue = PlantationCode ?? plantationcode;

      if (!plantationCodeValue) {
        return res.status(400).json({ error: "PlantationCode is required" });
      }

      try {
        const data = await queryDatabase_P(
          `EXEC SP_firstExpenseOfPlantation_Get @PlantationCode = @PlantationCode`,
          { PlantationCode: Number(plantationCodeValue) },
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
