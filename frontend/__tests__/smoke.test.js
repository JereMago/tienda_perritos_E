const assert = require("node:assert");
const { describe, it } = require("node:test");
const fs = require("fs");
const path = require("path");

describe("Frontend - smoke test", () => {
  it("index.html debe existir y tener estructura basica", () => {
    const html = fs.readFileSync(path.resolve(__dirname, "../index.html"), "utf-8");
    assert.ok(html.includes("Tienda de Alimentos para Perritos"));
    assert.ok(html.includes("app.js"));
    assert.ok(html.includes("table"));
  });

  it("app.js debe tener las funciones CRUD", () => {
    const js = fs.readFileSync(path.resolve(__dirname, "../app.js"), "utf-8");
    assert.ok(js.includes("cargarProductos"));
    assert.ok(js.includes("guardarProducto"));
    assert.ok(js.includes("editarProducto"));
    assert.ok(js.includes("eliminarProducto"));
  });

  it("default.conf debe tener proxy reverso a backend", () => {
    const conf = fs.readFileSync(path.resolve(__dirname, "../default.conf"), "utf-8");
    assert.ok(conf.includes("proxy_pass"));
    assert.ok(conf.includes("tienda-backend"));
  });
});
