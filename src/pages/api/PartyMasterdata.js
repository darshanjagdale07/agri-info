import { queryDatabase_P } from "@/lib/db";

export default async function handler(req, res) {
  const { endpoint } = req.query;

  try {
    //get list of plantation
    if (req.method === "GET" && endpoint === "getplantationname") {
      try {
        const data = await queryDatabase_P(`EXEC SP_PlantationNames_Get`);

        return res.status(200).json({
          data: data.recordset || [],
        });
      } catch (error) {
        console.error("Database query failed:", error);
        return res.status(500).json({ error: "Internal Server Error" });
      }
    }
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

    //get Farmer names
    if (req.method === "GET" && endpoint === "getfarmername") {
      const { villcode } = req.query;

      if (!villcode) {
        return res.status(400).json({ error: "VillageCode is required" });
      }

      try {
        const data = await queryDatabase_P(
          `EXEC SP_Farmername_Get @VillageCode = @villcode`,
          { villcode: Number(villcode) },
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
  EXEC [SP_PartyMaster_Get]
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
        return res.status(400).json({ error: "User ID is required" });
      }

      try {
        const data = await queryDatabase_P(
          "EXEC [SP_PartyMaster_Search] @PartyCode = @userId",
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
          "EXEC [SP_PartyMaster_Delete] @PartyCode= @userId",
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
    // INSERT PARTY MASTER
    if (req.method === "POST" && endpoint === "insertpartymaster") {
      try {
        const {
          partyName,
          address,
          phoneNo,
          type,
          panCardNo,
          gstNo,
          bank,
          ifscCode,
          accountNo,
          createdUser,
        } = req.body;

        // ✅ Trim values
        const name = partyName?.trim();
        const addr = address?.trim();
        const phone = phoneNo?.trim();
        const partyType = type?.trim();
        const pan = panCardNo?.trim();
        const gst = gstNo?.trim();
        const bankName = bank?.trim();
        const ifsc = ifscCode?.trim();
        const acc = accountNo?.trim();
        const user = createdUser?.trim();

        // ✅ Required Validation
        if (!name || !addr || !phone || !partyType || !user) {
          return res.status(400).json({
            error: "Required fields are missing",
          });
        }

        // ✅ Execute Stored Procedure
        await queryDatabase_P(
          `
      EXEC dbo.SP_PartyMaster_Insert
        @PartyName   = @PartyName,
        @Address     = @Address,
        @PhoneNo     = @PhoneNo,
        @Type        = @Type,
        @PanCardNo   = @PanCardNo,
        @GSTNo       = @GSTNo,
        @Bank        = @Bank,
        @IFSCCode    = @IFSCCode,
        @AccountNo   = @AccountNo,
        @CreatedUser = @CreatedUser
      `,
          {
            PartyName: name,
            Address: addr,
            PhoneNo: phone,
            Type: partyType,
            PanCardNo: pan || "",
            GSTNo: gst || "",
            Bank: bankName || "",
            IFSCCode: ifsc || "",
            AccountNo: acc || "",
            CreatedUser: user,
          },
        );

        return res.status(200).json({
          message: "Party inserted successfully",
        });
      } catch (error) {
        console.error("Insert Party Error:", error);
        return res.status(500).json({
          error: "Internal server error",
        });
      }
    }

    //update Api
    // 🔹 UPDATE PREPARATION OF FARM
    // UPDATE PARTY MASTER
    if (req.method === "PUT" && endpoint === "updatepartymaster") {
      try {
        const {
          partyCode,
          partyName,
          address,
          phoneNo,
          type,
          panCardNo,
          gstNo,
          bank,
          ifscCode,
          accountNo,
          modifyUser,
        } = req.body;

        // ✅ Convert + Trim
        const code = Number(partyCode);
        const name = partyName?.trim();
        const addr = address?.trim();
        const phone = phoneNo?.trim();
        const partyType = type?.trim();
        const pan = panCardNo?.trim();
        const gst = gstNo?.trim();
        const bankName = bank?.trim();
        const ifsc = ifscCode?.trim();
        const acc = accountNo?.trim();
        const user = modifyUser?.trim();

        // ✅ Execute Stored Procedure
        await queryDatabase_P(
          `
      EXEC dbo.SP_PartyMaster_Update
        @PartyCode = @PartyCode,
        @PartyName = @PartyName,
        @Address = @Address,
        @PhoneNo = @PhoneNo,
        @Type = @Type,
        @PanCardNo = @PanCardNo,
        @GSTNo = @GSTNo,
        @Bank = @Bank,
        @IFSCCode = @IFSCCode,
        @AccountNo = @AccountNo,
        @ModifyUser = @ModifyUser
      `,
          {
            PartyCode: code,
            PartyName: name,
            Address: addr,
            PhoneNo: phone,
            Type: partyType,
            PanCardNo: pan || "",
            GSTNo: gst || "",
            Bank: bankName || "",
            IFSCCode: ifsc || "",
            AccountNo: acc || "",
            ModifyUser: user,
          },
        );

        return res.status(200).json({
          message: "Party updated successfully",
        });
      } catch (error) {
        console.error("Update Party Error:", error);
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
