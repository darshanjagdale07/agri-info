import { queryDatabase_P } from "@/lib/db";

export default async function handler(req, res) {
  const { endpoint } = req.query;

  try {
    //
    if (req.method === "GET" && endpoint === "getIncomePartyName") {
      try {
        const data = await queryDatabase_P(`[SP_IncomePartyName_Get]`);

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
    if (req.method === "GET" && endpoint === "getbillist") {
      const { id } = req.query;

      if (!id) {
        return res.status(400).json({ error: "code is required" });
      }

      try {
        const data = await queryDatabase_P(
          `EXEC [SP_IncomePartyBill_Get]  @PartyCode = @id`,
          { id: Number(id) },
        );

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    //get ReceviedAmount
    if (req.method === "GET" && endpoint === "getReceviedAmount") {
      const { miCode } = req.query;

      if (miCode === undefined || miCode === null || miCode === "") {
        return res.status(400).json({ error: "bill no is required" });
      }

      try {
        const data = await queryDatabase_P(
          `EXEC SP_ReceviedIncomeMoney_Get @miCode = @micode`,
          { micode: Number(miCode) },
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
  EXEC [SP_MoneyIncome_Get]
`);

        return res.status(200).json(data);
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    //search data
    if (req.method === "GET" && endpoint === "searchuser") {
      const { id } = req.query; // read from query string

      if (!id) {
        return res.status(400).json({ error: "Cash Code is required" });
      }

      try {
        const data = await queryDatabase_P(
          "EXEC [SP_MoneyIncome_Search] @CashCode = @userId",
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

    if (req.method === "DELETE" && endpoint === "deleteuser") {
      const { id } = req.query; // read from query

      if (!id) {
        return res.status(400).json({
          error: "User ID required",
        });
      }

      try {
        const result = await queryDatabase_P(
          "EXEC [SP_MoneyIncome_Delete] @CashCode = @userId",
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
    //insert data
    if (req.method === "POST" && endpoint === "insertmoneyincome") {
      try {
        const {
          miCode,
          trDate, // 🔥 Add this
          cashInBank,
          cashInHand,
          totalCash,
          createdUser,
          modifyUser,
        } = req.body;

        // Validation
        if (
          !miCode ||
          !trDate || // 🔥 Validate
          cashInBank == null ||
          cashInHand == null ||
          totalCash == null ||
          !createdUser ||
          !modifyUser
        ) {
          return res.status(400).json({
            error: "Required fields are missing",
          });
        }

        await queryDatabase_P(
          `
      EXEC dbo.SP_MoneyIncome_Insert
        @MICode      = @MICode,
        @TrDate      = @TrDate,      -- 🔥 Add this
        @CashInBank  = @CashInBank,
        @CashInHand  = @CashInHand,
        @TotalCash   = @TotalCash,
        @CreatedUser = @CreatedUser,
        @ModifyUser  = @ModifyUser
      `,
          {
            MICode: Number(miCode),
            TrDate: trDate,
            CashInBank: Number(cashInBank),
            CashInHand: Number(cashInHand),
            TotalCash: Number(totalCash),
            CreatedUser: createdUser,
            ModifyUser: modifyUser,
          },
        );

        return res.status(200).json({
          message: "Money Income inserted successfully",
        });
      } catch (error) {
        console.error("Insert Money Income Error:", error);
        return res.status(500).json({
          error: "Internal server error",
        });
      }
    }

    //update Api
    if (req.method === "PUT" && endpoint === "updatemoneyincome") {
      try {
        const {
          cashCode,
          miCode,
          trDate,
          cashInBank,
          cashInHand,
          totalCash,
          modifyUser,
        } = req.body;

        // ✅ Validation
        if (
          !cashCode ||
          !miCode ||
          !trDate ||
          cashInBank == null ||
          cashInHand == null ||
          totalCash == null ||
          !modifyUser
        ) {
          return res.status(400).json({
            error: "Required fields are missing",
          });
        }

        // ✅ Execute Stored Procedure
        await queryDatabase_P(
          `
      EXEC dbo.SP_MoneyIncome_Update
        @CashCode   = @CashCode,
        @MICode     = @MICode,
        @CashInBank = @CashInBank,
        @CashInHand = @CashInHand,
        @TotalCash  = @TotalCash,
        @ModifyUser = @ModifyUser,
        @TrDate     = @TrDate
      `,
          {
            CashCode: Number(cashCode),
            MICode: Number(miCode),
            CashInBank: Number(cashInBank),
            CashInHand: Number(cashInHand),
            TotalCash: Number(totalCash),
            ModifyUser: modifyUser,
            TrDate: trDate,
          },
        );

        return res.status(200).json({
          message: "Money Income updated successfully",
        });
      } catch (error) {
        console.error("Update Money Income Error:", error);

        return res.status(500).json({
          error: "Internal server error",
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
