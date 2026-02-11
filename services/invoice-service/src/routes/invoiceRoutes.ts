import { Router, Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source";
import { Invoice, InvoiceStatus } from "../entities/Invoice";
import { ApiError } from "../errors/ApiError";
import { requireAuth } from "../middleware/authMiddleware";

interface GenerateInvoiceBody {
  contractId: number;
  issueDate: string;
  dueDate: string;
  amount: number;
}

interface UpdateStatusBody {
  status: InvoiceStatus;
}

const router = Router();
const invoiceRepo = () => AppDataSource.getRepository(Invoice);

function validateGenerate(body: GenerateInvoiceBody) {
  if (!body.contractId || typeof body.contractId !== "number") {
    throw new ApiError(400, "contractId is required");
  }
  if (!body.issueDate || typeof body.issueDate !== "string") {
    throw new ApiError(400, "issueDate is required");
  }
  if (!body.dueDate || typeof body.dueDate !== "string") {
    throw new ApiError(400, "dueDate is required");
  }
  if (!body.amount || typeof body.amount !== "number") {
    throw new ApiError(400, "amount is required");
  }
}

router.use(requireAuth);

router.post(
  "/generate",
  async (req: Request<unknown, unknown, GenerateInvoiceBody>, res: Response, next: NextFunction) => {
    try {
      validateGenerate(req.body);
      const invoice = invoiceRepo().create({
        contractId: req.body.contractId,
        issueDate: req.body.issueDate,
        dueDate: req.body.dueDate,
        amount: req.body.amount.toString()
      });
      await invoiceRepo().save(invoice);
      res.status(201).json(invoice);
    } catch (err) {
      next(err);
    }
  }
);

router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { contractId, status } = req.query;
    const where: Record<string, unknown> = {};
    if (contractId) {
      where.contractId = Number(contractId);
    }
    if (status) {
      where.status = status;
    }
    const invoices = await invoiceRepo().find({ where });
    res.json(invoices);
  } catch (err) {
    next(err);
  }
});

router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = Number(req.params.id);
    const invoice = await invoiceRepo().findOne({ where: { id } });
    if (!invoice) {
      throw new ApiError(404, "Invoice not found");
    }
    res.json(invoice);
  } catch (err) {
    next(err);
  }
});

router.patch(
  "/:id/status",
  async (req: Request<{ id: string }, unknown, UpdateStatusBody>, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);
      const invoice = await invoiceRepo().findOne({ where: { id } });
      if (!invoice) {
        throw new ApiError(404, "Invoice not found");
      }
      const { status } = req.body;
      if (!status || !["PENDING", "PAID", "OVERDUE"].includes(status)) {
        throw new ApiError(400, "Invalid status");
      }
      invoice.status = status;
      await invoiceRepo().save(invoice);
      res.json(invoice);
    } catch (err) {
      next(err);
    }
  }
);

export { router as invoiceRoutes };

