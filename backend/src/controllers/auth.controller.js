const jwt = require("jsonwebtoken");
const prisma = require("../database/prisma");
const bcrypt = require('bcrypt');

async function createUser(req, res) {
  const { username, email, password, role } = req.body;

  const isUserExists = await prisma.User.findFirst({
    where: {
      OR: [
        { username },
        { email }
      ]
    }
  });

  if (isUserExists) {
    return res.status(400).json({
      message: "User already exists"
    });
  }

  const hash = await bcrypt.hash(password, 10);

  const user = await prisma.User.create({
    data: {
      username,
      email,
      passwordHash: hash,
      role: role || "USER"
    }
  });

  const token = jwt.sign({
    id: user.id,
    role: user.role
  }, process.env.JWT_SECRET);

  res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });

  res.status(201).json({
    message: "User registered successfully",
    user: {
      username: user.username,
      email: user.email,
      role: user.role
    }
  });
}

async function loginUser(req, res) {
  const { username, email, password } = req.body;

  const user = await prisma.User.findFirst({
    where: {
      OR: [
        { username },
        { email }
      ]
    }
  });
  if (!user) {
    return res.status(400).json({
      message: "User not found"
    });
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

  if (!isPasswordValid) {
    return res.status(400).json({
      message: "Invalid password"
    });
  }

  const token = jwt.sign({
    id: user.id,
    role: user.role
  }, process.env.JWT_SECRET);

  res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });

  res.status(200).json({
    message: "User logged in successfully",
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    }
  });
}

async function loginNgo(req, res) {
  try {
    const { ngoid, password } = req.body;

    if (!ngoid || !password) {
      return res.status(400).json({
        message: "NGO ID and password are required"
      });
    }

    const user = await prisma.User.findFirst({
      where: {
        username: ngoid
      }
    });

    if (!user) {
      return res.status(400).json({
        message: "Invalid NGO ID or password"
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      return res.status(400).json({
        message: "Invalid NGO ID or password"
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d"
      }
    );

    res.cookie("token", token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' });

    return res.status(200).json({
      message: "NGO logged in successfully",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error("NGO Login Error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
}

async function logoutUser(req, res) {
  try {
    res.clearCookie("token");

    return res.status(200).json({
      message: "User logged out successfully"
    });

  } catch (error) {
    console.error("Logout Error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
}

async function logoutNgo(req, res) {
  try {
    res.clearCookie("token");

    return res.status(200).json({
      message: "NGO logged out successfully"
    });

  } catch (error) {
    console.error("Logout Error:", error);

    return res.status(500).json({
      message: "Internal server error"
    });
  }
}

module.exports = {
  createUser,
  loginUser,
  loginNgo,
  logoutUser,
  logoutNgo
};