import { Router, Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source";
import { Contract, ContractStatus } from "../entities/Contract";
import { ApiError } from "../errors/ApiError";
import { requireAuth } from "../middleware/authMiddleware";

interface ContractBody {
  tenantId: number;
  propertyAddress: string;
  startDate: string;
  endDate: string;
  rentAmount: number;
}

const router = Router();
const contractRepo = () => AppDataSource.getRepository(Contract);

function validateContract(body: ContractBody) {
  if (!body.tenantId || typeof body.tenantId !== "number") {
    throw new ApiError(400, "tenantId is required");
  }
  if (!body.propertyAddress || typeof body.propertyAddress !== "string") {
    throw new ApiError(400, "propertyAddress is required");
  }
  if (!body.startDate || typeof body.startDate !== "string") {
    throw new ApiError(400, "startDate is required");
  }
  if (!body.endDate || typeof body.endDate !== "string") {
    throw new ApiError(400, "endDate is required");
  }
  if (!body.rentAmount || typeof body.rentAmount !== "number") {
    throw new ApiError(400, "rentAmount is required");
  }
}

router.use(requireAuth);

router.post(
  "/",
  async (req: Request<unknown, unknown, ContractBody>, res: Response, next: NextFunction) => {
    try {
      validateContract(req.body);
      const contract = contractRepo().create({
        ...req.body,
        rentAmount: req.body.rentAmount.toString()
      });
      await contractRepo().save(contract);
      res.status(201).json(contract);
    } catch (err) {
      next(err);
    }
  }
);

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const contracts = await contractRepo().find();
    res.json(contracts);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const contract = await contractRepo().findOne({ where: { id } });
    if (!contract) {
      throw new ApiError(404, "Contract not found");
    }
    res.json(contract);
  } catch (err) {
    next(err);
  }
});

router.put(
  "/:id",
  async (req: Request<{ id: string }, unknown, Partial<ContractBody>>, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      const contract = await contractRepo().findOne({ where: { id } });
      if (!contract) {
        throw new ApiError(404, "Contract not found");
      }
      const merged: ContractBody = {
        tenantId: req.body.tenantId ?? contract.tenantId,
        propertyAddress: req.body.propertyAddress ?? contract.propertyAddress,
        startDate: req.body.startDate ?? contract.startDate,
        endDate: req.body.endDate ?? contract.endDate,
        rentAmount: req.body.rentAmount ?? Number(contract.rentAmount)
      };
      validateContract(merged);
      contractRepo().merge(contract, {
        ...req.body,
        rentAmount: req.body.rentAmount?.toString()
      });
      await contractRepo().save(contract);
      res.json(contract);
    } catch (err) {
      next(err);
    }
  }
);

router.post("/:id/terminate", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const contract = await contractRepo().findOne({ where: { id } });
    if (!contract) {
      throw new ApiError(404, "Contract not found");
    }
    contract.status = "TERMINATED" as ContractStatus;
    await contractRepo().save(contract);
    res.json(contract);
  } catch (err) {
    next(err);
  }
});

export { router as contractRoutes };

