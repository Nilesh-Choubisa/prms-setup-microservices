import { Router, Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source";
import { Tenant } from "../entities/Tenant";
import { ApiError } from "../errors/ApiError";
import { requireAuth } from "../middleware/authMiddleware";

interface TenantBody {
  name: string;
  email?: string;
  phone?: string;
}

const router = Router();
const tenantRepo = () => AppDataSource.getRepository(Tenant);

function validateTenant(body: TenantBody) {
  if (!body.name || typeof body.name !== "string") {
    throw new ApiError(400, "Tenant name is required");
  }
  if (body.email && typeof body.email !== "string") {
    throw new ApiError(400, "Invalid email");
  }
  if (body.phone && typeof body.phone !== "string") {
    throw new ApiError(400, "Invalid phone");
  }
}

router.use(requireAuth);

router.post(
  "/",
  async (req: Request<unknown, unknown, TenantBody>, res: Response, next: NextFunction) => {
    try {
      validateTenant(req.body);
      const tenant = tenantRepo().create(req.body);
      await tenantRepo().save(tenant);
      res.status(201).json(tenant);
    } catch (err) {
      next(err);
    }
  }
);

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const tenants = await tenantRepo().find();
    res.json(tenants);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const tenant = await tenantRepo().findOne({ where: { id } });
    if (!tenant) {
      throw new ApiError(404, "Tenant not found");
    }
    res.json(tenant);
  } catch (err) {
    next(err);
  }
});

router.put(
  "/:id",
  async (req: Request<{ id: string }, unknown, TenantBody>, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      const tenant = await tenantRepo().findOne({ where: { id } });
      if (!tenant) {
        throw new ApiError(404, "Tenant not found");
      }
      validateTenant({ ...tenant, ...req.body });
      tenantRepo().merge(tenant, req.body);
      await tenantRepo().save(tenant);
      res.json(tenant);
    } catch (err) {
      next(err);
    }
  }
);

router.delete("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const tenant = await tenantRepo().findOne({ where: { id } });
    if (!tenant) {
      throw new ApiError(404, "Tenant not found");
    }
    tenant.isActive = false;
    await tenantRepo().save(tenant);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export { router as tenantRoutes };

