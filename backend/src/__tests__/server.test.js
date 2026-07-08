const assert = require("node:assert");
const { describe, it } = require("node:test");

describe("Backend - validación de módulos", () => {
  it("debería cargar express correctamente", () => {
    const express = require("express");
    assert.ok(typeof express === "function");
  });

  it("debería tener las rutas de API definidas en server.js", () => {
    const fs = require("fs");
    const content = fs.readFileSync("./src/server.js", "utf-8");
    assert.match(content, /app\.get\(["']\/api\/productos/);
    assert.match(content, /app\.post\(["']\/api\/productos/);
    assert.match(content, /app\.put\(["']\/api\/productos/);
    assert.match(content, /app\.delete\(["']\/api\/productos/);
    assert.match(content, /app\.get\(["']\/api\/health/);
  });

  it("debería tener las dependencias necesarias en package.json", () => {
    const pkg = require("../../package.json");
    assert.ok(pkg.dependencies.express);
    assert.ok(pkg.dependencies.cors);
    assert.ok(pkg.dependencies.mysql2);
  });
});
