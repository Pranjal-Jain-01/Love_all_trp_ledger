jest.mock("../../src/database/prisma", () => ({
  user: {
    findUnique: jest.fn(),
    update: jest.fn()
  }
}));

jest.mock("bcrypt", () => ({
  hash: jest.fn()
}));

const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const prisma = require("../../src/database/prisma");
const {
  forgotPassword,
  resetPassword
} = require("../../src/controllers/auth.controller");

const JWT_SECRET = "auth-controller-test-secret";

function makeResponse() {
  return {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
    clearCookie: jest.fn()
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  process.env.JWT_SECRET = JWT_SECRET;
  bcrypt.hash.mockResolvedValue("hashed-test-password");
});

describe("Auth controller password recovery", () => {
  describe("forgotPassword", () => {
    test("rejects a missing email without querying the database", async () => {
      const res = makeResponse();

      await forgotPassword({ body: {} }, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Email is required"
      });
      expect(prisma.user.findUnique).not.toHaveBeenCalled();
    });

    test("returns the same generic response when the email is unknown", async () => {
      const res = makeResponse();
      prisma.user.findUnique.mockResolvedValue(null);

      await forgotPassword({ body: { email: "unknown@example.test" } }, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "If the email exists, a password reset link has been sent"
      });
    });

    test("creates a one-hour reset token without returning it in the response", async () => {
      const res = makeResponse();
      const logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
      prisma.user.findUnique.mockResolvedValue({
        id: "user-123",
        email: "person@example.test"
      });

      try {
        await forgotPassword({ body: { email: "person@example.test" } }, res);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith({
          success: true,
          message: "If the email exists, a password reset link has been sent"
        });
        expect(JSON.stringify(res.json.mock.calls[0])).not.toContain("password_reset");
        expect(logSpy).toHaveBeenCalledTimes(1);

        const token = logSpy.mock.calls[0][0].split(": ").pop();
        expect(jwt.verify(token, JWT_SECRET)).toMatchObject({
          id: "user-123",
          type: "password_reset"
        });
      } finally {
        logSpy.mockRestore();
      }
    });
  });

  describe("resetPassword", () => {
    test("requires both a token and a new password", async () => {
      const res = makeResponse();

      await resetPassword({ body: { token: "token-only" } }, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Token and new password are required"
      });
      expect(prisma.user.findUnique).not.toHaveBeenCalled();
    });

    test("rejects passwords shorter than eight characters", async () => {
      const res = makeResponse();

      await resetPassword({ body: { token: "token", password: "short" } }, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        message: "Password must be at least 8 characters"
      });
      expect(prisma.user.findUnique).not.toHaveBeenCalled();
    });

    test("rejects invalid and non-reset tokens", async () => {
      const invalidRes = makeResponse();
      await resetPassword({
        body: { token: "not-a-jwt", password: "new-password" }
      }, invalidRes);

      expect(invalidRes.status).toHaveBeenCalledWith(400);
      expect(invalidRes.json).toHaveBeenCalledWith({
        success: false,
        message: "Invalid or expired reset token"
      });

      const wrongTypeRes = makeResponse();
      const refreshToken = jwt.sign(
        { id: "user-123", type: "refresh" },
        JWT_SECRET,
        { expiresIn: "1h" }
      );
      await resetPassword({
        body: { token: refreshToken, password: "new-password" }
      }, wrongTypeRes);

      expect(wrongTypeRes.status).toHaveBeenCalledWith(400);
      expect(wrongTypeRes.json).toHaveBeenCalledWith({
        success: false,
        message: "Invalid token type"
      });
      expect(prisma.user.findUnique).not.toHaveBeenCalled();
    });

    test("updates the password and clears auth cookies for a valid reset token", async () => {
      const res = makeResponse();
      const token = jwt.sign(
        { id: "user-123", type: "password_reset" },
        JWT_SECRET,
        { expiresIn: "1h" }
      );
      prisma.user.findUnique.mockResolvedValue({ id: "user-123" });
      prisma.user.update.mockResolvedValue({ id: "user-123" });

      await resetPassword({
        body: { token, password: "new-password" }
      }, res);

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { id: "user-123" }
      });
      expect(bcrypt.hash).toHaveBeenCalledWith("new-password", 10);
      expect(prisma.user.update).toHaveBeenCalledWith({
        where: { id: "user-123" },
        data: { passwordHash: "hashed-test-password" }
      });
      expect(res.clearCookie).toHaveBeenCalledWith("token");
      expect(res.clearCookie).toHaveBeenCalledWith("refreshToken");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        message: "Password reset successfully. Please log in."
      });
    });
  });
});
