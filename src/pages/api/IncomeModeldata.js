import { queryDatabase_P } from "@/lib/db";

export default async function handler(req, res) {
  const { endpoint } = req.query;

  try {
    //
    if (req.method === "GET" && endpoint === "getPartyMasterNameList") {
      try {
        const data = await queryDatabase_P(`EXEC [SP_PartyMasterNameList_Get]`);

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
    if (req.method === "GET" && endpoint === "getSalesInvoiceConfirmedList") {
      try {
        const data = await queryDatabase_P(
          `EXEC [SP_SalesInvoiceConfirmedList_Get]`,
        );

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
    if (req.method === "GET" && endpoint === "getgender") {
      try {
        const data = await queryDatabase_P(`EXEC [SP_GenderList_Get]`);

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
  EXEC [SP_MasterIncome_Get]
`);

        return res.status(200).json(data);
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    if (req.method === "GET" && endpoint === "gettakecarelist") {
      try {
        const data = await queryDatabase_P(`[SP_TakeCareTypelist_Get]`);

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
    if (req.method === "GET" && endpoint === "getmedecinelist") {
      const { id } = req.query;

      if (!id) {
        return res.status(400).json({ error: "medicine code is required" });
      }

      try {
        const data = await queryDatabase_P(
          `EXEC [SP_MedicineNamelist_Get] @MedicineTypeCode = @id`,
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
    //get list of plantation type

    //get farm pre preparation list
    if (req.method === "GET" && endpoint === "getpreparationlist") {
      try {
        const data = await queryDatabase_P(`SP_FarmPreparationList_Get`);

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    if (req.method === "GET" && endpoint === "getfarmresourcelist") {
      try {
        const data = await queryDatabase_P(`SP_FarmResourceList_Get`);

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    if (req.method === "GET" && endpoint === "getunitlist") {
      try {
        const data = await queryDatabase_P(`SP_UnitList_Get1`);

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    //search data
    if (req.method === "GET" && endpoint === "searchuser") {
      const { id } = req.query;

      if (!id) {
        return res.status(400).json({ error: "User ID is required" });
      }

      try {
        const data = await queryDatabase_P(
          "EXEC SP_MasterIncome_Search @MICode",
          { MICode: Number(id) },
        );

        return res.status(200).json({
          master: data.recordsets[0],
          subMaster: data.recordsets[1],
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
          "EXEC [dbo].[SP_MasterIncome_Delete]  @MICode = @userId",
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
    if (req.method === "POST" && endpoint === "insertmasterincome") {
      try {
        const {
          trDate,
          partyCode,
          SICode,
          vehicleNo,
          additionalExpenses,
          loadingCharges,
          transport,
          total,
          receivedAmount,
          createdUser,
          modifyUser,
        } = req.body;

        if (!trDate || !partyCode || !createdUser) {
          return res.status(400).json({
            error: "TrDate, PartyCode, and CreatedUser are required",
          });
        }

        const parsedDate = new Date(trDate);
        if (Number.isNaN(parsedDate.valueOf())) {
          return res.status(400).json({
            error: "Invalid TrDate format",
          });
        }

        const data = await queryDatabase_P(
          `
EXEC dbo.SP_MasterIncome_Insert
  @TrDate              = @TrDate,
  @PartyCode           = @PartyCode,
  @AdditionalExpenses  = @AdditionalExpenses,
  @LoadingCharges      = @LoadingCharges,
  @Transport           = @Transport,
  @Total               = @Total,
  @ReceivedAmount      = @ReceivedAmount,
  @SICode              = @SICode,
  @VehicleNo           = @VehicleNo,
  @CreatedUser         = @CreatedUser,
  @ModifyUser          = @ModifyUser
`,
          {
            TrDate: parsedDate,
            PartyCode: Number(partyCode),
            AdditionalExpenses: Number(additionalExpenses || 0),
            LoadingCharges: Number(loadingCharges || 0),
            Transport: Number(transport || 0),
            Total: Number(total || 0),
            ReceivedAmount: Number(receivedAmount || 0),
            SICode: Number(SICode || 0),
            VehicleNo: vehicleNo || "",
            CreatedUser: String(createdUser),
            ModifyUser: String(modifyUser || createdUser),
          },
        );

        const recordset = data.recordset || [];
        const inserted = recordset[0] || null;

        return res.status(200).json({
          data: recordset,
          inserted,
          MICode: inserted?.MICode ?? null,
        });
      } catch (error) {
        console.error("Insert Master Income Error:", error);
        return res.status(500).json({
          error: "Internal server error",
        });
      }
    }
    //insert sub master income data
    if (req.method === "POST" && endpoint === "insertsubmasterincome") {
      try {
        const { miCode, plantationCode, qty, unit, rate, amount, quality } =
          req.body;

        const MICode = Number(miCode);
        const PlantationCode = Number(plantationCode);
        const Qty = Number(qty || 0);
        const Unit = Number(unit || 0);
        const Rate = Number(rate || 0);
        const Amount = Number(amount || 0);
        const Quality = String(quality || ""); // ✅ was Number(quality)

        if (MICode <= 0 || PlantationCode <= 0) {
          return res.status(400).json({
            error: "MICode and PlantationCode are required",
          });
        }

        await queryDatabase_P(
          `
      EXEC dbo.[SP_SubMasterIncome_Insert]
        @MICode         = @MICode,
        @PlantationCode = @PlantationCode,
        @Qty            = @Qty,
        @Quality        = @Quality,
        @Unit           = @Unit,
        @Rate           = @Rate,
        @Amount         = @Amount
      `,
          {
            MICode,
            PlantationCode,
            Qty,
            Quality,
            Unit,
            Rate,
            Amount,
          },
        );

        return res.status(200).json({
          message: "Sub Master Income inserted successfully",
        });
      } catch (error) {
        console.error("Insert Sub Master Income Error:", error);
        return res.status(500).json({
          error: "Internal server error",
        });
      }
    }

    //update Api
    if (req.method === "PUT" && endpoint === "updatemasterincome") {
      try {
        const {
          miCode,
          trDate,
          partyCode,
          vehicleNo,
          SICode,
          additionalExpenses,
          loadingCharges,
          transport,
          total,
          receivedAmount,
          modifyUser,
        } = req.body;

        // ✅ Validation

        if (
          Number(miCode) <= 0 ||
          !trDate ||
          Number(partyCode) <= 0 ||
          !vehicleNo ||
          additionalExpenses == null ||
          loadingCharges == null ||
          transport == null ||
          total == null ||
          receivedAmount == null ||
          !modifyUser
        ) {
          return res.status(400).json({
            error: "Required fields are missing or invalid",
          });
        }

        // ✅ Execute Stored Procedure
        await queryDatabase_P(
          `
EXEC dbo.SP_MasterIncome_Update
    @MICode = @MICode,
    @TrDate = @TrDate,
    @PartyCode = @PartyCode,
    @SICode = @SICode,
    @VehicleNo = @VehicleNo,
    @AdditionalExpenses = @AdditionalExpenses,
    @LoadingCharges = @LoadingCharges,
    @Transport = @Transport,
    @Total = @Total,
    @ReceivedAmount = @ReceivedAmount,
    @ModifyUser = @ModifyUser
`,
          {
            MICode: Number(miCode),
            TrDate: new Date(trDate),
            PartyCode: Number(partyCode),
            SICode: Number(SICode || 0),
            VehicleNo: vehicleNo || "",
            AdditionalExpenses: Number(additionalExpenses || 0),
            LoadingCharges: Number(loadingCharges || 0),
            Transport: Number(transport || 0),
            Total: Number(total || 0),
            ReceivedAmount: Number(receivedAmount || 0),
            ModifyUser: modifyUser,
          },
        );

        return res.status(200).json({
          message: "Master Income updated successfully",
        });
      } catch (error) {
        console.error("Update Master Income Error:", error);
        return res.status(500).json({
          error: "Internal server error",
        });
      }
    }
    if (req.method === "GET" && endpoint === "getunitlist") {
      try {
        const data = await queryDatabase_P(`[SP_UnitList_Get1]`);

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
    if (
      req.method === "GET" &&
      endpoint === "submastersalesinvoiceconfirmedrecords"
    ) {
      try {
        const { SICode } = req.query;

        // ✅ Validation
        if (!SICode || Number(SICode) <= 0) {
          return res.status(400).json({
            error: "Invalid SICode",
          });
        }

        // ✅ Execute Stored Procedure
        const data = await queryDatabase_P(
          `
      EXEC dbo.SP_SubMasterSalesInvoiceConfirmedRecords_Search
        @SICode = @SICode
      `,
          {
            SICode: Number(SICode),
          },
        );

        const subMasterRecords = data.recordsets?.[0] || data.recordset || [];
        const partyInfo = data.recordsets?.[1] || [];
        const partyCode = partyInfo[0]?.partyCode ?? null;

        return res.status(200).json({
          data: subMasterRecords,
          partyCode,
          partyInfo,
        });
      } catch (error) {
        console.error("Search Sales Invoice Records Error:", error);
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
