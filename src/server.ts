// src/server.ts
import dotenv from "dotenv";
dotenv.config();
import { app } from "./app.js";

const PORT: number = Number(process.env.PORT) || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});
