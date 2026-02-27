import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Check the env
const NODE_ENV = process.env.NODE_ENV ?? "development";

const envPath = path.join(__dirname, `../../../envs/.env.${NODE_ENV}`);
// Configure "dotenv"
const result2 = dotenv.config({
  path: envPath,
});

if (result2.error) {
  throw result2.error;
}
