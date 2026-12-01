import { http, HttpResponse } from "msw";

import { server } from "@msw/server";

// The test environment is the fiddly part of this setup: MSW needs Node's fetch classes, and
// React's form actions need jsdom's FormData. These fail first if an upgrade breaks either.
describe("the test environment", () => {
  it("answers fetch from an MSW handler", async () => {
    server.use(http.get("https://api.example.com/ping", () => HttpResponse.json({ ok: true })));

    const response = await fetch("https://api.example.com/ping");

    await expect(response.json()).resolves.toEqual({ ok: true });
  });

  it("refuses a request no handler answers", async () => {
    const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});

    await expect(fetch("https://api.example.com/unhandled")).rejects.toThrow();
    consoleError.mockRestore();
  });

  it("reads a form's fields into FormData, as React form actions do", () => {
    const form = document.createElement("form");
    form.innerHTML = '<input name="title" value="Hello">';

    expect(new FormData(form).get("title")).toBe("Hello");
  });
});
