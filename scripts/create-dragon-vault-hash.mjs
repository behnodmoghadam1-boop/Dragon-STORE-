import { randomBytes, scryptSync } from "node:crypto";

const input = process.stdin;

if (!input.isTTY || typeof input.setRawMode !== "function") {
  process.stderr.write("Run this script directly in an interactive terminal (Termius/SSH).\n");
  process.exit(1);
}

function readHidden(prompt) {
  return new Promise((resolve, reject) => {
    let value = "";
    process.stdout.write(prompt);
    input.setEncoding("utf8");
    input.setRawMode(true);
    input.resume();

    const cleanup = () => {
      input.off("data", onData);
      input.setRawMode(false);
      input.pause();
      process.stdout.write("\n");
    };

    const onData = (chunk) => {
      for (const character of chunk) {
        if (character === "\u0003") {
          cleanup();
          reject(new Error("Cancelled."));
          return;
        }
        if (character === "\r" || character === "\n") {
          cleanup();
          resolve(value);
          return;
        }
        if (character === "\u007f" || character === "\b") {
          value = value.slice(0, -1);
          continue;
        }
        if (character >= " ") value += character;
      }
    };

    input.on("data", onData);
  });
}

try {
  const first = await readHidden("Create a unique DRAGON VAULT passphrase (20+ characters): ");
  if (first.length < 20) throw new Error("Passphrase must contain at least 20 characters.");
  if (first.length > 200) throw new Error("Passphrase is too long.");

  const second = await readHidden("Enter the same passphrase again: ");
  if (first !== second) throw new Error("Passphrases do not match.");

  const salt = randomBytes(16);
  const derived = scryptSync(first, salt, 64);
  const value = "scrypt$" + salt.toString("hex") + "$" + derived.toString("hex");

  process.stdout.write("\nCopy this single line into /var/www/Dragon-STORE-/.env.production:\n");
  process.stdout.write("DRAGON_VAULT_ACCESS_HASH='" + value + "'\n");
  process.stdout.write("\nThe passphrase itself was not printed. Save it in your password manager.\n");
} catch (error) {
  process.stderr.write((error instanceof Error ? error.message : "Could not create the hash.") + "\n");
  process.exitCode = 1;
}
