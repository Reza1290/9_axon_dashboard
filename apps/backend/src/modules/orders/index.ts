import { Router } from "express";

export const createOrdersRouter = (): Router => {
  const router = Router();

  router.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Orders module baseplate ready for sprint implementation",
      data: [],
    });
  });

  return router;
};
