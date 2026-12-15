import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const configPath = path.resolve(process.cwd(), "src/config/christmasFeature.js");
const action = (process.argv[2] || "status").toLowerCase();

if (!fs.existsSync(configPath)) {
  console.error(`Config file not found: ${configPath}`);
  process.exit(1);
}

const content = fs.readFileSync(configPath, "utf8");
const match = content.match(
  /(export\s+const\s+CHRISTMAS_FEATURE\s*=\s*["'])(on|off)(["']\s*;)/i,
);

if (!match) {
  console.error(
    "Could not find `export const CHRISTMAS_FEATURE = \"on\" | \"off\";` in src/config/christmasFeature.js",
  );
  process.exit(1);
}

const currentValue = match[2].toLowerCase();

if (action === "status") {
  console.log(`Christmas feature is currently: ${currentValue.toUpperCase()}`);
  process.exit(0);
}

if (action !== "on" && action !== "off") {
  console.error('Invalid argument. Use "on", "off", or "status".');
  process.exit(1);
}

const updated = content.replace(
  /(export\s+const\s+CHRISTMAS_FEATURE\s*=\s*["'])(on|off)(["']\s*;)/i,
  `$1${action}$3`,
);

fs.writeFileSync(configPath, updated, "utf8");
console.log(
  `Christmas feature is now: ${action.toUpperCase()} (${path.relative(process.cwd(), configPath)})`,
);
