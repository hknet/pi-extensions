import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

interface PackageManifest {
  author?: string | { name?: string; url?: string };
  engines?: { node?: string };
  files?: string[];
  peerDependencies?: Record<string, string>;
  peerDependenciesMeta?: Record<string, { optional?: boolean }>;
  private?: boolean;
  devDependencies?: Record<string, string>;
  overrides?: Record<string, Record<string, string>>;
  allowScripts?: Record<string, boolean>;
}

const manifests = [
  "package.json",
  "packages/pi-advisor/package.json",
  "packages/pi-thinking-command/package.json",
  "packages/pi-timestamp/package.json",
  "packages/pi-set-model/package.json",
] as const;

const licensePaths = [
  "LICENSE",
  "packages/pi-advisor/LICENSE",
  "packages/pi-thinking-command/LICENSE",
  "packages/pi-timestamp/LICENSE",
  "packages/pi-set-model/LICENSE",
] as const;

const sourcePaths = [
  "packages/pi-advisor/advisor.ts",
  "packages/pi-thinking-command/thinking-shortcut.ts",
  "packages/pi-timestamp/timestamp.ts",
  "packages/pi-set-model/set-model.ts",
] as const;

const copyrightLine = "Copyright © 2026 kapper.net - KAPPER NETWORK-COMMUNICATIONS GmbH";
const copyrightNotice = `${copyrightLine}\nLicensed under the EUPL\n`;
const sourceNotice = `// ${copyrightLine}\n// SPDX-License-Identifier: EUPL-1.2\n`;

const expectedPeers: Record<(typeof manifests)[number], string[]> = {
  "package.json": ["@earendil-works/pi-ai", "@earendil-works/pi-coding-agent", "@earendil-works/pi-tui", "typebox"],
  "packages/pi-advisor/package.json": ["@earendil-works/pi-ai", "@earendil-works/pi-coding-agent", "@earendil-works/pi-tui", "typebox"],
  "packages/pi-thinking-command/package.json": ["@earendil-works/pi-ai", "@earendil-works/pi-coding-agent", "@earendil-works/pi-tui"],
  "packages/pi-timestamp/package.json": ["@earendil-works/pi-coding-agent", "@earendil-works/pi-tui"],
  "packages/pi-set-model/package.json": ["@earendil-works/pi-ai", "@earendil-works/pi-coding-agent", "@earendil-works/pi-tui"],
};

function readManifest(path: string): PackageManifest {
  return JSON.parse(readFileSync(path, "utf8")) as PackageManifest;
}

test("npm metadata identifies the company author", () => {
  for (const path of manifests) {
    assert.deepEqual(readManifest(path).author, {
      name: "KAPPER NETWORK-COMMUNICATIONS GmbH",
      url: "https://kapper.net",
    }, `${path} author`);
  }
});

test("Pi SDK and host-provided schema packages are optional wildcard peers", () => {
  for (const path of manifests) {
    const manifest = readManifest(path);
    assert.equal(manifest.engines?.node, ">=22.19.0", `${path} Node engine`);
    assert.deepEqual(Object.keys(manifest.peerDependencies ?? {}).sort(), expectedPeers[path], `${path} peer set`);
    for (const [name, range] of Object.entries(manifest.peerDependencies ?? {})) {
      assert.match(name, /^(?:@earendil-works\/pi-(?:ai|coding-agent|tui)|typebox)$/);
      assert.equal(range, "*", `${path} ${name} peer range`);
      assert.equal(manifest.peerDependenciesMeta?.[name]?.optional, true, `${path} ${name} optional peer`);
    }
  }
});

test("Pi SDK development dependencies stay on one release to avoid duplicate type identities", () => {
  const manifest = readManifest("package.json");
  const sdkPackages = [
    "@earendil-works/pi-ai",
    "@earendil-works/pi-coding-agent",
    "@earendil-works/pi-tui",
  ];
  const versions = sdkPackages.map((name) => manifest.devDependencies?.[name]);
  assert.ok(versions.every((version) => version !== undefined));
  assert.equal(new Set(versions).size, 1);
  assert.ok(versions.every((version) => version === "1.11.0"), "SDK baseline is Pi 1.11.0");
  assert.equal(manifest.devDependencies?.typebox, "1.3.27", "TypeBox matches Pi SDK 1.11.0");
});

test("Pi SDK semver dependency uses the security-fixed patch", () => {
  const manifest = readManifest("package.json");
  assert.equal(manifest.overrides?.["@earendil-works/pi-coding-agent@1.11.0"]?.semver, "7.8.6");
  const lock = JSON.parse(readFileSync("package-lock.json", "utf8")) as {
    packages: Record<string, { version?: string }>;
  };
  assert.equal(lock.packages["node_modules/semver"]?.version, "7.8.6");
});

test("install-script denylist follows the exact transitive package versions", () => {
  const manifest = readManifest("package.json");
  const lock = JSON.parse(readFileSync("package-lock.json", "utf8")) as {
    packages: Record<string, { version?: string }>;
  };
  for (const name of ["@google/genai", "protobufjs"]) {
    const version = lock.packages[`node_modules/${name}`]?.version;
    assert.ok(version, `${name} is present in the lockfile`);
    assert.equal(manifest.allowScripts?.[`${name}@${version}`], false, `${name}@${version} remains blocked`);
  }
});

test("GitHub Actions dependencies are pinned to immutable commits", () => {
  const workflow = readFileSync(".github/workflows/ci.yml", "utf8");
  assert.doesNotMatch(workflow, /uses:\s+actions\/(?:checkout|setup-node)@v\d+/);
  assert.match(workflow, /uses:\s+actions\/checkout@[0-9a-f]{40}\s+# v7/);
  assert.match(workflow, /uses:\s+actions\/setup-node@[0-9a-f]{40}\s+# v7/);
});

test("Dependabot keeps Node declarations on the pinned Pi SDK toolchain", () => {
  const dependabot = readFileSync(".github/dependabot.yml", "utf8");
  assert.match(
    dependabot,
    /dependency-name: typescript\s+update-types:\s+- version-update:semver-major/,
  );
  const nodeTypesIgnore = dependabot.match(
    /^ {6}- dependency-name: ["']@types\/node["'](?:\n {8,}[^\n]*)*/m,
  );
  assert.ok(nodeTypesIgnore, "@types/node has an ignore rule");
  assert.doesNotMatch(nodeTypesIgnore[0], /update-types:/, "all @types/node updates are deferred until Pi updates its baseline");
});

test("every license identifies the copyright holder and EUPL terms", () => {
  for (const path of licensePaths) {
    const license = readFileSync(path, "utf8").replaceAll("\r\n", "\n");
    assert.ok(license.startsWith(copyrightNotice), `${path} notice`);
  }
});

test("every canonical TypeScript source carries copyright and SPDX notices", () => {
  for (const path of sourcePaths) {
    const source = readFileSync(path, "utf8").replaceAll("\r\n", "\n");
    assert.ok(source.startsWith(sourceNotice), `${path} notice`);
  }
});

test("every package includes its changelog and the root cannot be published", () => {
  assert.equal(readManifest("package.json").private, true);
  for (const path of manifests) {
    assert.ok(readManifest(path).files?.includes("CHANGELOG.md"), `${path} files`);
  }
});
