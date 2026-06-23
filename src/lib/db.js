import sql from "mssql";

const config = {
  user: "Darshan",
  password: "dDd",
  server: "191.161.10.5", // e.g., 'localhost'
  //server: 'localhost',
  port: 6237, // Specify port separately
  database: "Agri",
  options: {
    encrypt: false, // Use true if you're on Azure
    trustServerCertificate: true, // For local dev
  },
};

export async function queryDatabase(query) {
  try {
    const pool = await sql.connect(config);
    console.log("successfully connected");
    const result = await pool.request().query(query);
    return result.recordset;
  } catch (err) {
    console.error("Database query error:", err);
    return [];
  }
}
export async function queryDatabase_P(query, params = {}) {
  const pool = await sql.connect(config);
  const request = pool.request();

  // Bind parameters explicitly
  Object.entries(params).forEach(([key, value]) => {
    request.input(key, value);
  });

  return request.query(query);
}
