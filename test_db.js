require("dotenv").config();

const { Client } = require("pg");

const client = new Client({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

async function testConnection() {
  try {
    await client.connect();
    console.log("BERHASIL: Terhubung ke PostgreSQL Supabase!");

    const result = await client.query("SELECT NOW()");
    console.log("Waktu database:", result.rows[0].now);
  } catch (error) {
    console.log("GAGAL: Koneksi PostgreSQL belum berhasil.");
    console.log("Kode error:", error.code);
    console.log("Pesan:", error.message);
  } finally {
    await client.end().catch(() => {});
  }
}

testConnection();