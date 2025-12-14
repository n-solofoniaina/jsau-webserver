import request from "supertest";
import app from "../app.js";

describe("Webserver HTML", () => {
  test("POST /observations accepte x-www-form-urlencoded et renvoie du HTML (ou redirect)", async () => {
    const res = await request(app)
      .post("/observations")
      .type("form") // => application/x-www-form-urlencoded
      .send({ texte: "Test form" });

    expect([200, 302]).toContain(res.status);

    if (res.status === 200) {
      expect(res.headers["content-type"]).toMatch(/text\/html/);
    }
  });

  test("GET /observations renvoie du HTML", async () => {
    const res = await request(app)
      .get("/observations")
      .expect(200);

    expect(res.headers["content-type"]).toMatch(/text\/html/);
  });
});

