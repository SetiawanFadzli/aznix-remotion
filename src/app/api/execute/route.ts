import { NextRequest, NextResponse } from "next/server";
import { exec } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";

export async function POST(req: NextRequest) {
  try {
    const { code, language = "javascript" } = await req.json();

    if (!code || typeof code !== "string" || code.trim().length === 0) {
      return NextResponse.json({ error: "No code provided" }, { status: 400 });
    }

    const tempDir = os.tmpdir();
    const timestamp = Date.now();
    let ext = ".js";
    let command = "";
    let terminalPrompt = "$ node index.js";

    const lang = language.toLowerCase();

    if (lang === "python" || lang === "py") {
      ext = ".py";
      terminalPrompt = "$ python script.py";
    } else if (lang === "typescript" || lang === "ts") {
      ext = ".ts";
      terminalPrompt = "$ npx tsx index.ts";
    } else if (lang === "javascript" || lang === "js") {
      ext = ".js";
      terminalPrompt = "$ node index.js";
    } else {
      // Default to JS
      ext = ".js";
      terminalPrompt = "$ node index.js";
    }

    const tempFilePath = path.join(tempDir, `aznix_run_${timestamp}${ext}`);

    // If typescript, we can strip simple type annotations or run via node with ts-node/tsx if available,
    // or run node directly if node 24 supports typescript --strip-types!
    // Node v24.14 has experimental / native typescript stripping: node --experimental-strip-types
    if (ext === ".py") {
      fs.writeFileSync(tempFilePath, code, "utf-8");
      command = `python "${tempFilePath}"`;
    } else if (ext === ".ts") {
      fs.writeFileSync(tempFilePath, code, "utf-8");
      // Node 24 supports native TS execution with --experimental-strip-types
      command = `node --experimental-strip-types "${tempFilePath}"`;
    } else {
      fs.writeFileSync(tempFilePath, code, "utf-8");
      command = `node "${tempFilePath}"`;
    }

    const startTime = Date.now();

    const output = await new Promise<string>((resolve) => {
      exec(
        command,
        {
          timeout: 6000, // 6s max execution safety limit
          maxBuffer: 1024 * 512,
        },
        (error, stdout, stderr) => {
          // Clean up temp file
          try {
            if (fs.existsSync(tempFilePath)) {
              fs.unlinkSync(tempFilePath);
            }
          } catch {}

          if (error && error.killed) {
            resolve("Error: Execution timed out (exceeded 6s limit)");
            return;
          }

          if (stderr && stderr.trim().length > 0) {
            resolve((stdout ? stdout + "\n" : "") + stderr.trim());
            return;
          }

          if (stdout && stdout.trim().length > 0) {
            resolve(stdout.trim());
            return;
          }

          if (error) {
            resolve(`Error: ${error.message}`);
            return;
          }

          resolve("(Program selesai tanpa output console)");
        }
      );
    });

    const executionTimeMs = Date.now() - startTime;

    return NextResponse.json({
      success: true,
      output,
      terminalPrompt,
      executionTimeMs,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Gagal mengeksekusi kode", details: err?.message || String(err) },
      { status: 500 }
    );
  }
}
