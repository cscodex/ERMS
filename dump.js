// dump.js
import fs from "fs";
import { Client } from "pg";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("Set DATABASE_URL env var");

const client = new Client({ connectionString: url });
await client.connect();

const tables = [
  "teachers",
  "students",
  "exams",
  "exam_records",
  "component_weights",
];
for (const t of tables) {
  const res = await client.query(`SELECT * FROM ${t}`);
  fs.writeFileSync(`./dump_${t}.json`, JSON.stringify(res.rows, null, 2));
  console.log("Wrote", `dump_${t}.json`, res.rowCount, "rows");
}

await client.end();
