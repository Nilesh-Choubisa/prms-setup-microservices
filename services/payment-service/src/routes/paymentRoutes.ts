import { Router, Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source";
import { Payment, PaymentStatus } from "../entities/Payment";
import { ApiError } from "../errors/ApiError";
import { requireAuth } from "../middleware/authMiddleware";

interface PaymentBody {
  invoiceId: number;
  amount: number;
  paymentDate: string;
  method?: string;
}

const router = Router();
const paymentRepo = () => AppDataSource.getRepository(Payment);

function validatePayment(body: PaymentBody) {
  if (!body.invoiceId || typeof body.invoiceId !== "number") {
    throw new ApiError(400, "invoiceId is required");
  }
  if (!body.amount || typeof body.amount !== "number") {
    throw new ApiError(400, "amount is required");
  }
  if (!body.paymentDate || typeof body.paymentDate !== "string") {
    throw new ApiError(400, "paymentDate is required");
  }
  if (body.method && typeof body.method !== "string") {
    throw new ApiError(400, "Invalid method");
  }
}

router.use(requireAuth);

router.post(
  "/",
  async (req: Request<unknown, unknown, PaymentBody>, res: Response, next: NextFunction) => {
    try {
      validatePayment(req.body);
      const payment = paymentRepo().create({
        invoiceId: req.body.invoiceId,
        amount: req.body.amount.toString(),
        paymentDate: req.body.paymentDate,
        method: req.body.method
      });
      await paymentRepo().save(payment);
      res.status(201).json(payment);
    } catch (err) {
      next(err);
    }
  }
);

router.get("/", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const payments = await paymentRepo().find();
    res.json(payments);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const payment = await paymentRepo().findOne({ where: { id } });
    if (!payment) {
      throw new ApiError(404, "Payment not found");
    }
    res.json(payment);
  } catch (err) {
    next(err);
  }
});

router.post("/:id/reconcile", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const payment = await paymentRepo().findOne({ where: { id } });
    if (!payment) {
      throw new ApiError(404, "Payment not found");
    }
    payment.status = "RECONCILED" as PaymentStatus;
    await paymentRepo().save(payment);
    res.json(payment);
  } catch (err) {
    next(err);
  }
});

export { router as paymentRoutes };

