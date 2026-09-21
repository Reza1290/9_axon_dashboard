import { Router } from "express";

export const createCustomersRouter = (): Router => {
  const router = Router();

  router.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Customers module baseplate ready for sprint implementation",
      data: [],
    });
  });

  return router;
};
