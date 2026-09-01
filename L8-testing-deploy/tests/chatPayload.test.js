import { describe, expect, it } from "vitest";
import {
  buildPayload,
  getTrimmedHistory,
  normalizeAIResponse,
} from "../src/transform/chatPayload.js";

describe("normalizeAIResponse", () => {
  it("deberia devolver string vacio cuando la respuesta es invalida", () => {
    // Caso A: respuesta es null
    expect(normalizeAIResponse(null)).toBe("");

    // Caso B: candidates no existe
    expect(normalizeAIResponse({})).toBe("");

    // Caso C: candidates es array vacio
    expect(normalizeAIResponse({ candidates: [] })).toBe("");

    // Caso D: parts es array vacio
    expect(
      normalizeAIResponse({
        candidates: [{ content: { parts: [] } }],
      }),
    ).toBe("");

    // Caso E: parts tiene objetos sin text valido
    expect(
      normalizeAIResponse({
        candidates: [{ content: { parts: [{ notText: "x" }, null, { text: 123 }] } }],
      }),
    ).toBe("");
  });
});

describe("buildPayload", () => {
  it("deberia construir el shape correcto para Gemini", () => {
    const systemPrompt = "Sos Rick Sanchez";
    const uiMessages = [
      { role: "user", text: "hola" },
      { role: "character", text: "*urp* hola Morty" },
    ];

    const payload = buildPayload({ systemPrompt, uiMessages });

    expect(payload).toEqual({
      model: "gemini-flash-lite-latest",
      systemInstruction: { parts: [{ text: "Sos Rick Sanchez" }] },
      contents: [
        { role: "user", parts: [{ text: "hola" }] },
        { role: "model", parts: [{ text: "*urp* hola Morty" }] },
      ],
      generationConfig: {
        maxOutputTokens: 200,
        temperature: 0.9,
      },
    });
  });
});

describe("getTrimmedHistory", () => {
  it("deberia devolver los ultimos N mensajes cuando hay mas que el limite", () => {
    const messages = Array.from({ length: 15 }, (_, i) => ({
      role: "user",
      text: `mensaje ${i + 1}`,
    }));

    const trimmed = getTrimmedHistory(messages, 12);

    expect(trimmed).toHaveLength(12);
    expect(trimmed[0].text).toBe("mensaje 4");
    expect(trimmed[11].text).toBe("mensaje 15");
  });

  it("deberia devolver el historial completo si tiene menos que el limite", () => {
    const messages = [
      { role: "user", text: "a" },
      { role: "character", text: "b" },
      { role: "user", text: "c" },
    ];

    const trimmed = getTrimmedHistory(messages, 12);

    expect(trimmed).toHaveLength(3);
    expect(trimmed).toEqual(messages);
  });
});
