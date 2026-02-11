import { Router, Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../data-source";
import { User, UserRole } from "../entities/User";
import { ApiError } from "../errors/ApiError";
import { config } from "../config";
import { requireAuth } from "../middleware/authMiddleware";

interface SignupBody {
  email: string;
  password: string;
  role: UserRole;
}

interface LoginBody {
  email: string;
  password: string;
}

const router = Router();
const userRepo = () => AppDataSource.getRepository(User);

function validateEmail(email: unknown): email is string {
  return typeof email === "string" && email.includes("@");
}

function validatePassword(password: unknown): password is string {
  return typeof password === "string" && password.length >= 6;
}

function validateRole(role: unknown): role is UserRole {
  return role === "admin" || role === "landlord" || role === "tenant";
}

router.post(
  "/signup",
  async (req: Request<unknown, unknown, SignupBody>, res: Response, next: NextFunction) => {
    try {
      const { email, password, role } = req.body;

      if (!validateEmail(email)) {
        throw new ApiError(400, "Invalid email");
      }
      if (!validatePassword(password)) {
        throw new ApiError(400, "Password must be at least 6 characters");
      }
      if (!validateRole(role)) {
        throw new ApiError(400, "Invalid role");
      }

      const existing = await userRepo().findOne({ where: { email } });
      if (existing) {
        throw new ApiError(409, "User with this email already exists");
      }

      const passwordHash = await bcrypt.hash(password, 10);

      const user = userRepo().create({
        email,
        passwordHash,
        role
      });

      await userRepo().save(user);

      return res.status(201).json({
        id: user.id,
        email: user.email,
        role: user.role
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  "/login",
  async (req: Request<unknown, unknown, LoginBody>, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;

      if (!validateEmail(email) || !validatePassword(password)) {
        throw new ApiError(400, "Invalid email or password");
      }

      const user = await userRepo().findOne({ where: { email } });
      if (!user) {
        throw new ApiError(401, "Invalid credentials");
      }

      const match = await bcrypt.compare(password, user.passwordHash);
      if (!match) {
        throw new ApiError(401, "Invalid credentials");
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        config.jwtSecret,
        { expiresIn: "1h" }
      );

      return res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        }
      });
    } catch (err) {
      next(err);
    }
  }
);

router.get("/me", requireAuth, (req: Request, res: Response) => {
  return res.json({ user: req.user });
});

export { router as authRoutes };

