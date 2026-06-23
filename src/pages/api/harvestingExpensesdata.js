import { queryDatabase_P } from "@/lib/db";

export default async function handler(req, res) {
  const { endpoint } = req.query;

  try {
    //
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
  EXEC [SP_HarvestingExpenses_Get]
`);

        return res.status(200).json(data);
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    if (req.method === "GET" && endpoint === "getharvestinglist") {
      try {
        const data = await queryDatabase_P(`[SP_Harvester_Get]`);

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }

    if (req.method === "GET" && endpoint === "getvehiclerentlist") {
      try {
        const data = await queryDatabase_P(`[SP_VehicleRent_Get]`);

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
        const data = await queryDatabase_P(`SP_UnitList_Get`);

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
      const { id } = req.query; // read from query string

      if (!id) {
        return res.status(400).json({ error: "User ID is required" });
      }

      try {
        const data = await queryDatabase_P(
          "EXEC [SP_HarvestingExpenses_Search] @HECode = @userId",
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
          "EXEC [SP_HarvestingExpenses_Delete] @HECode= @userId",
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
    if (req.method === "POST" && endpoint === "insertharvestingexpense") {
      try {
        const {
          trDate,
          plantationCode,
          vehicleHarvesterCode,
          vehicleRentCode,
          hQty,
          hRate,
          genderCode,
          labourRate,
          labourQty,
          amount,
          createdUser,
        } = req.body;

        // 🔎 Validation
        if (
          !trDate ||
          plantationCode == null ||
          amount == null ||
          !createdUser
        ) {
          return res.status(400).json({
            error: "Required fields are missing",
          });
        }

        await queryDatabase_P(
          `
        EXEC dbo.SP_HarvestingExpenses_Insert
          @TrDate               = @TrDate,
          @PlantationCode       = @PlantationCode,
          @VehicleHarvesterCode = @VehicleHarvesterCode,
          @VehicleRentCode      = @VehicleRentCode,
          @HQty                 = @HQty,
          @HRate                = @HRate,
          @GenderCode           = @GenderCode,
          @LabourRate           = @LabourRate,
          @LabourQty            = @LabourQty,
          @Amount               = @Amount,
          @CreatedUser          = @CreatedUser
      `,
          {
            TrDate: trDate,
            PlantationCode: Number(plantationCode),
            VehicleHarvesterCode: Number(vehicleHarvesterCode),
            VehicleRentCode: Number(vehicleRentCode),
            HQty: Number(hQty),
            HRate: Number(hRate),
            GenderCode: Number(genderCode),
            LabourRate: Number(labourRate),
            LabourQty: Number(labourQty),
            Amount: Number(amount),
            CreatedUser: createdUser,
          },
        );

        return res.status(200).json({
          message: "Harvesting expense inserted successfully",
        });
      } catch (error) {
        console.error("Insert Harvesting Expense Error:", error);
        return res.status(500).json({
          error: "Internal server error",
        });
      }
    }
    //update Api
    if (req.method === "PUT" && endpoint === "updateharvestingexpense") {
      try {
        const {
          heCode,
          trDate,
          plantationCode,
          vehicleHarvesterCode,
          vehicleRentCode,
          hQty,
          hRate,
          genderCode,
          labourRate,
          labourQty,
          amount,
          modifyUser,
        } = req.body;

        if (
          !heCode ||
          !trDate ||
          !plantationCode ||
          !vehicleHarvesterCode ||
          !vehicleRentCode ||
          hQty == null ||
          hRate == null ||
          !genderCode ||
          labourRate == null ||
          labourQty == null ||
          amount == null ||
          !modifyUser
        ) {
          return res.status(400).json({
            error: "Required fields are missing",
          });
        }

        await queryDatabase_P(
          `
      EXEC dbo.SP_HarvestingExpenses_Update
        @HECode               = @HECode,
        @TrDate               = @TrDate,
        @PlantationCode       = @PlantationCode,
        @VehicleHarvesterCode = @VehicleHarvesterCode,
        @VehicleRentCode      = @VehicleRentCode,
        @HQty                 = @HQty,
        @HRate                = @HRate,
        @GenderCode           = @GenderCode,
        @LabourRate           = @LabourRate,
        @LabourQty            = @LabourQty,
        @Amount               = @Amount,
        @ModifyUser           = @ModifyUser
      `,
          {
            HECode: Number(heCode),
            TrDate: trDate,
            PlantationCode: Number(plantationCode),
            VehicleHarvesterCode: Number(vehicleHarvesterCode),
            VehicleRentCode: Number(vehicleRentCode),
            HQty: Number(hQty),
            HRate: Number(hRate),
            GenderCode: Number(genderCode),
            LabourRate: Number(labourRate),
            LabourQty: Number(labourQty),
            Amount: Number(amount),
            ModifyUser: modifyUser,
          },
        );

        return res.status(200).json({
          message: "Harvesting expense updated successfully",
        });
      } catch (error) {
        console.error("Update Harvesting Expense Error:", error);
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
