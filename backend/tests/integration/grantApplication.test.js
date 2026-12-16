
const express = require("express");
const request = require("supertest");

const grantApplicationRoutes = require(
  "../../src/routes/grantApplication.routes"
);

// Create an isolated Express app for testing this module.
const app = express();

app.use(express.json());

app.use(
  "/api/grant-applications",
  grantApplicationRoutes
);

describe("Grant Application API Integration Tests", () => {

  // 1. GENERAL donation API.
  test("should return 85% calculation for GENERAL donation", async () => {
    const response = await request(app)
      .post("/api/grant-applications/calculate")
      .send({
        donationType: "GENERAL",
        grossGrant: "100000.00"
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.isSimulated).toBe(true);

    expect(response.body.data).toEqual({
      donationType: "GENERAL",
      grossGrant: "100000.00",
      applicationPercentage: "85",
      countedCharitableApplication: "85000.00",
      notCounted: "15000.00"
    });
  });

  // 2. CORPUS donation API.
  test("should return 0% calculation for CORPUS donation", async () => {
    const response = await request(app)
      .post("/api/grant-applications/calculate")
      .send({
        donationType: "CORPUS",
        grossGrant: "100000.00"
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.isSimulated).toBe(true);

    expect(response.body.data).toEqual({
      donationType: "CORPUS",
      grossGrant: "100000.00",
      applicationPercentage: "0",
      countedCharitableApplication: "0.00",
      notCounted: "100000.00"
    });
  });

  // 3. Unknown donation type.
  test("should reject an unknown donation type", async () => {
    const response = await request(app)
      .post("/api/grant-applications/calculate")
      .send({
        donationType: "INVALID",
        grossGrant: "100000"
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.isSimulated).toBe(true);
    expect(response.body.message).toBe("Invalid donation type");
  });

  // 4. Zero amount.
  test("should reject a zero gross grant", async () => {
    const response = await request(app)
      .post("/api/grant-applications/calculate")
      .send({
        donationType: "GENERAL",
        grossGrant: "0"
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // 5. Negative amount.
  test("should reject a negative gross grant", async () => {
    const response = await request(app)
      .post("/api/grant-applications/calculate")
      .send({
        donationType: "GENERAL",
        grossGrant: "-500"
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // 6. Invalid amount.
  test("should reject a non-numeric gross grant", async () => {
    const response = await request(app)
      .post("/api/grant-applications/calculate")
      .send({
        donationType: "GENERAL",
        grossGrant: "abc"
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  // 7. Gross grant must remain unchanged.
  test("should preserve the original gross grant in the API response", async () => {
    const response = await request(app)
      .post("/api/grant-applications/calculate")
      .send({
        donationType: "GENERAL",
        grossGrant: "25000.00"
      });

    expect(response.body.data.grossGrant).toBe("25000.00");
    expect(response.body.data.countedCharitableApplication).toBe("21250.00");
    expect(response.body.data.notCounted).toBe("3750.00");
  });

});
