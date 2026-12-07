import { describe, expect, it } from "vitest";
import { serviceTitles } from "../lib/services";

describe("Current service offerings", () => {
  it("does not offer neon signs", () => {
    expect(serviceTitles).not.toContain("Letreros neón");
  });
  it("keeps 3D printing and four technology services", () => {
    expect(serviceTitles).toEqual([
      "Reparación de impresoras", "Mantenimiento de computadoras",
      "Instalación de Office", "Páginas web y apps", "Impresiones 3D",
    ]);
  });
});
