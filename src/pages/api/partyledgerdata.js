import { queryDatabase_P } from "@/lib/db";

export default async function handler(req, res) {
  const { endpoint } = req.query;

  try {
    if (req.method === "GET" && endpoint === "getIncomePartyName") {
      try {
        const data = await queryDatabase_P(
          `[SP_IncomePartyNamePartyLedger_Get]`,
        );

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
    //get party ledger
    if (req.method === "GET" && endpoint === "getpartyledger") {
      res.setHeader("Cache-Control", "no-store");

      try {
        const { PartyCode, FromDate, ToDate } = req.query;

        if (!PartyCode || !FromDate || !ToDate) {
          return res.status(400).json({ error: "Missing required parameters" });
        }

        const data = await queryDatabase_P(
          `
      EXEC SP_PartyLedger_Get 
        @PartyCode = @PartyCode,
        @FromDate = @FromDate,
        @ToDate = @ToDate
      `,
          {
            PartyCode: Number(PartyCode),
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
    if (req.method === "GET" && endpoint === "getfirstdateofparty") {
      const { PartyCode, partycode } = req.query;
      const partyCodeValue = PartyCode ?? partycode;

      // Validation
      if (!partyCodeValue) {
        return res.status(400).json({ error: "PartyCode is required" });
      }

      try {
        const data = await queryDatabase_P(
          `EXEC FirstDateOfPartyCode @partyCode = @partyCode`,
          { partyCode: Number(partyCodeValue) },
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
