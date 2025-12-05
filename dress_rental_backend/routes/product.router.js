import { Router } from "express";
import productModel from "../models/productModel.js";
import mongoose from "mongoose";
const productRouter = new Router();

productRouter.get("/:category", async (req, res) => {
  const { category } = req.params;
  const products = await productModel.find({ category: category });
  res.send(products);
});
productRouter.get("/", async (_, res) => {
  const products = await productModel.find();
  res.send(products);
});
productRouter.post("/create", async (req, res) => {
  const { body } = req;
  if (!body) res.send("body required");
  console.log("product body", body);
  const product = new productModel(body);
  await product.save();
  res.send(product);
});
productRouter.post("/delete", async (req, res) => {
  const { body } = req;
  if (!body) res.send("body required");
  console.log("product body", body);
  const product = await productModel.findByIdAndDelete(body._id);
  res.send(product);
});

export default productRouter;
