var express = require("express");
var router = express.Router();
let inventoryModel = require("../schemas/inventories");
let {
  InventoryOperationValidator,
  validatedResult,
} = require("../utils/validator");

router.get("/", async function (req, res, next) {
  let result = await inventoryModel.find({}).populate({
    path: "product",
  });
  res.send(result);
});

router.get("/:id", async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await inventoryModel
      .findOne({
        $or: [{ _id: id }, { product: id }],
      })
      .populate({
        path: "product",
      });
    if (!result) {
      res.status(404).send({
        message: "ID NOT FOUND",
      });
    } else {
      res.send(result);
    }
  } catch (error) {
    res.status(404).send({
      message: "ID NOT FOUND",
    });
  }
});

router.post(
  "/add-stock",
  InventoryOperationValidator,
  validatedResult,
  async function (req, res, next) {
    try {
      let { product, quantity } = req.body;
      let result = await inventoryModel
        .findOneAndUpdate(
          { product },
          { $inc: { stock: quantity } },
          { new: true },
        )
        .populate({
          path: "product",
        });

      if (!result) {
        return res.status(404).send({
          message: "PRODUCT INVENTORY NOT FOUND",
        });
      }

      res.send(result);
    } catch (error) {
      res.status(400).send({
        message: error.message,
      });
    }
  },
);

router.post(
  "/remove-stock",
  InventoryOperationValidator,
  validatedResult,
  async function (req, res, next) {
    try {
      let { product, quantity } = req.body;
      let result = await inventoryModel
        .findOneAndUpdate(
          {
            product,
            stock: { $gte: quantity },
          },
          { $inc: { stock: -quantity } },
          { new: true },
        )
        .populate({
          path: "product",
        });

      if (!result) {
        return res.status(400).send({
          message: "INSUFFICIENT STOCK OR PRODUCT INVENTORY NOT FOUND",
        });
      }

      res.send(result);
    } catch (error) {
      res.status(400).send({
        message: error.message,
      });
    }
  },
);

router.post(
  "/reservation",
  InventoryOperationValidator,
  validatedResult,
  async function (req, res, next) {
    try {
      let { product, quantity } = req.body;
      let result = await inventoryModel
        .findOneAndUpdate(
          {
            product,
            stock: { $gte: quantity },
          },
          {
            $inc: {
              stock: -quantity,
              reserved: quantity,
            },
          },
          { new: true },
        )
        .populate({
          path: "product",
        });

      if (!result) {
        return res.status(400).send({
          message: "INSUFFICIENT STOCK OR PRODUCT INVENTORY NOT FOUND",
        });
      }

      res.send(result);
    } catch (error) {
      res.status(400).send({
        message: error.message,
      });
    }
  },
);

router.post(
  "/sold",
  InventoryOperationValidator,
  validatedResult,
  async function (req, res, next) {
    try {
      let { product, quantity } = req.body;
      let result = await inventoryModel
        .findOneAndUpdate(
          {
            product,
            reserved: { $gte: quantity },
          },
          {
            $inc: {
              reserved: -quantity,
              soldCount: quantity,
            },
          },
          { new: true },
        )
        .populate({
          path: "product",
        });

      if (!result) {
        return res.status(400).send({
          message:
            "INSUFFICIENT RESERVED QUANTITY OR PRODUCT INVENTORY NOT FOUND",
        });
      }

      res.send(result);
    } catch (error) {
      res.status(400).send({
        message: error.message,
      });
    }
  },
);

module.exports = router;
