/** The historic frontend has repository-wide lint debt. Enforce every new
 * diagnostic against the actual base commit without reformatting unrelated pages. */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";

type Diagnostic = { severity: string; category: string; message: string; location?: { path?: string } };
type Report = { summary: { errors: number }; diagnostics: Diagnostic[] };
const root = process.cwd();
const cli = resolve(root, "node_modules/@biomejs/biome/bin/biome");
const base = process.env.LINT_BASE_SHA || "HEAD^";
const run = (args: string[], cwd = root) => Bun.spawnSync(args, { cwd, stdout: "pipe", stderr: "pipe" });
function lint(cwd: string): Report {
  const result = run([process.execPath, cli, "check", "src", "--reporter=json", "--max-diagnostics=none"], cwd);
  const report = JSON.parse(result.stdout.toString()) as Report;
  if (!report.summary || !Array.isArray(report.diagnostics)) throw new Error("Invalid Biome report");
  return report;
}
function fingerprint(diagnostic: Diagnostic) {
  return JSON.stringify([diagnostic.location?.path?.replaceAll("\\", "/"), diagnostic.category, diagnostic.message]);
}
const current = lint(root);
if (!current.summary.errors) {
  console.log("Frontend lint passed with no errors.");
  process.exit(0);
}
const temp = mkdtempSync(join(tmpdir(), "vyotish-lint-base-"));
try {
  const archive = join(temp, "base.tar");
  const archived = run(["git", "archive", "--format=tar", "-o", archive, base]);
  if (archived.exitCode !== 0) throw new Error(`Unable to archive lint baseline ${base}`);
  const extracted = run(["tar", "-xf", archive, "-C", temp]);
  if (extracted.exitCode !== 0) throw new Error("Unable to extract lint baseline");
  const baseline = lint(temp);
  const allowances = new Map<string, number>();
  for (const diagnostic of baseline.diagnostics.filter(d => d.severity === "error")) {
    const key = fingerprint(diagnostic);
    allowances.set(key, (allowances.get(key) ?? 0) + 1);
  }
  const regressions: Diagnostic[] = [];
  for (const diagnostic of current.diagnostics.filter(d => d.severity === "error")) {
    const key = fingerprint(diagnostic), remaining = allowances.get(key) ?? 0;
    if (remaining) allowances.set(key, remaining - 1);
    else regressions.push(diagnostic);
  }
  console.log(`Frontend lint: ${baseline.summary.errors} base errors, ${current.summary.errors} current errors, ${regressions.length} new errors.`);
  for (const item of regressions) console.error(`${item.location?.path}: ${item.category}: ${item.message}`);
  process.exitCode = regressions.length ? 1 : 0;
} finally {
  // Only the isolated directory created above is removed.
  if (resolve(temp).startsWith(resolve(tmpdir()) + sep + "vyotish-lint-base-")) rmSync(temp, { recursive: true, force: true });
}
