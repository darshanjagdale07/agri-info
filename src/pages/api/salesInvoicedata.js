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
    if (req.method === "GET" && endpoint === "getSalesInvoiceQualityList") {
      try {
        const data = await queryDatabase_P(
          `EXEC [SP_SalesInvoiceQualityList_Get]`,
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
  EXEC [SP_MasterSaleInvoice_Get]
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
          "[SP_MasterSaleInvoice_Search] @SICode = @SICode",
          { SICode: Number(id) },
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
          "EXEC [dbo].[SP_MasterSalesInvoice_Delete]   @SICode = @userId",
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
    if (req.method === "POST" && endpoint === "insertmastersalesinvoice") {
      try {
        const { trDate, partyCode, vehicleNo, createdUser, modifyUser } =
          req.body;

        // ✅ Validation
        if (!trDate || !partyCode || !createdUser) {
          return res.status(400).json({
            error: "Required fields are missing",
          });
        }

        // ✅ Execute Stored Procedure
        await queryDatabase_P(
          `
      EXEC [SP_MasterSaleInvoice_Insert]
        @TrDate      = @TrDate,
        @PartyCode   = @PartyCode,
        @VehicleNo   = @VehicleNo,
        @CreatedUser = @CreatedUser,
        @ModifyUser  = @ModifyUser
      `,
          {
            TrDate: new Date(trDate),
            PartyCode: Number(partyCode),
            VehicleNo: vehicleNo || "",
            CreatedUser: createdUser,
            ModifyUser: modifyUser || createdUser,
          },
        );

        const inserted = await queryDatabase_P(
          `
      SELECT TOP 1 SICode
      FROM MasterSaleInvoice
      WHERE PartyCode = @PartyCode
        AND VehicleNo = @VehicleNo
        AND TrDate = @TrDate
      ORDER BY SICode DESC
      `,
          {
            PartyCode: Number(partyCode),
            VehicleNo: vehicleNo || "",
            TrDate: new Date(trDate),
          },
        );

        return res.status(200).json({
          data: inserted.recordset ?? [],
        });
      } catch (error) {
        console.error("Insert Master Sales Invoice Error:", error);

        return res.status(500).json({
          error: "Internal server error",
        });
      }
    }
    //insert sub master income data
    if (req.method === "POST" && endpoint === "insertsubmastersalesinvoice") {
      try {
        const { siCode, plantationCode, qty, unit, quality } = req.body;

        // ✅ Validation
        if (!siCode || !plantationCode) {
          return res.status(400).json({
            error: "Required fields are missing or invalid",
          });
        }

        // ✅ Execute Stored Procedure
        await queryDatabase_P(
          `
      EXEC [SP_SubMasterSaleInvoice_Insert]
        @SICode         = @SICode,
        @PCode  = @PlantationCode,
        @Qty            = @Qty,
        @UnitCode           = @Unit,
        @QualityCode        = @Quality
      `,
          {
            SICode: Number(siCode),
            PlantationCode: Number(plantationCode),
            Qty: Number(qty || 0),
            Unit: Number(unit || 0),
            Quality: Number(quality || 0),
          },
        );

        return res.status(200).json({
          message: "Sub Master Sales Invoice inserted successfully",
        });
      } catch (error) {
        console.error("Insert Sub Master Sales Invoice Error:", error);

        return res.status(500).json({
          error: "Internal server error",
        });
      }
    }

    //update Api
    if (req.method === "PUT" && endpoint === "updatemastersalesinvoice") {
      try {
        const { siCode, trDate, partyCode, vehicleNo, modifyUser } = req.body;

        const parsedSICode = Number(siCode);
        const parsedPartyCode = Number(partyCode);
        const trimmedVehicleNo =
          typeof vehicleNo === "string" ? vehicleNo.trim() : vehicleNo;
        const trimmedModifyUser =
          typeof modifyUser === "string" ? modifyUser.trim() : modifyUser;

        const invalidFields = [];
        if (!parsedSICode || parsedSICode <= 0) invalidFields.push("siCode");
        if (!trDate) invalidFields.push("trDate");
        if (!parsedPartyCode || parsedPartyCode <= 0)
          invalidFields.push("partyCode");
        if (!trimmedVehicleNo) invalidFields.push("vehicleNo");
        if (!trimmedModifyUser) invalidFields.push("modifyUser");

        if (invalidFields.length) {
          return res.status(400).json({
            error: "Required fields are missing or invalid",
            invalidFields,
          });
        }

        // ✅ Execute Stored Procedure
        await queryDatabase_P(
          `
      EXEC dbo.SP_MasterSaleInvoice_UpDate
          @SICode = @SICode,
          @TrDate  = @TrDate,
          @PartyCode = @PartyCode,
          @VehicleNo = @VehicleNo,
          @ModifyUser = @ModifyUser
      `,
          {
            SICode: parsedSICode,
            TrDate: new Date(trDate),
            PartyCode: parsedPartyCode,
            VehicleNo: trimmedVehicleNo,
            ModifyUser: trimmedModifyUser,
          },
        );

        return res.status(200).json({
          message: "Master Sales Invoice updated successfully",
        });
      } catch (error) {
        console.error("Update Master Sales Invoice Error:", error);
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

    if (req.method === "PUT" && endpoint === "confirmmastersalesinvoice") {
      try {
        const { siCode, modifyUser } = req.body;

        if (!siCode || !modifyUser) {
          return res.status(400).json({
            error: "Required fields missing",
          });
        }

        await queryDatabase_P(
          `
      EXEC dbo.SP_MasterSalesInvoice_Confirm
        @SICode = @SICode,
        @ModifyUser = @ModifyUser
      `,
          {
            SICode: Number(siCode),
            ModifyUser: modifyUser,
          },
        );

        return res.status(200).json({
          message: "Sales Invoice Confirmed Successfully",
        });
      } catch (error) {
        console.error("Confirm Invoice Error:", error);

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
