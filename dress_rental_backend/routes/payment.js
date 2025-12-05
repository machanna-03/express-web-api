import { Router } from "express";
import { createHash } from "crypto";
import { config } from "../config/phonepeConfig.js";
import UserModel from "../models/UserModel.js";
import axios from "axios";
import productModel from "../models/productModel.js";
export const PaymentRouter = new Router();

PaymentRouter.post("/", async (req, res) => {
  const { body } = req;
  console.log(body);
  const salt = config.KEY;
  const hostUrl = `${config.BASE_URL}/${config.PAYMENT_ENDPOINT}`;
  const index = config.INDEX;
  const endpoint = config.PAYMENT_ENDPOINT;
  const user = await UserModel.findOne({ email: body.email });
  const transactionId = createHash("md5").update(body.dress._id).digest("hex");
  const payload = {
    merchantId: config.MID,
    merchantTransactionId: transactionId,
    amount: +(body.dress.price * +body.quantity * 100).toFixed(2),
    merchantUserId: user?.id?.toString(),
    redirectUrl: "http://localhost:5173/verify-payment",
    redirectMode: "REDIRECT",
    callbackUrl: "",
    mobileNumber: user.phone,
    paymentInstrument: {
      type: "PAY_PAGE",
    },
  };
  const base64Payload = Buffer.from(JSON.stringify(payload)).toString("base64");
  const checksum = createHash("sha256")
    .update(`${base64Payload}/${endpoint}${salt}`)
    .digest("hex");
  const xVerify = `${checksum}###${index}`;
  try {
    const response = await axios.post(
      hostUrl,
      {
        request: base64Payload,
      },
      {
        headers: {
          "Content-Type": "application/json",
          "X-Verify": xVerify,
        },
      }
    );

    const data = response.data;
    res.send(data);
  } catch (e) {
    console.log(e);
    res.status(500).send(e.message);
  }
});
PaymentRouter.post("/check-status", async (req, res) => {
  const { body } = req;
  const salt = config.KEY;
  const hostUrl = `${config.BASE_URL}/pg/v1/status/${config.MID}/${body.transactionId}`;
  const index = config.INDEX;
  const checksum = createHash("sha256")
    .update(`/pg/v1/status/${config.MID}/${body.transactionId}${salt}`)
    .digest("hex");
  const xVerify = `${checksum}###${index}`;
  try {
    const response = await axios.get(hostUrl, {
      headers: {
        "Content-Type": "application/json",
        "X-Verify": xVerify,
        "X-MERCHANT-ID": config.MID,
      },
    });
    const data = response.data;
    if (data) {
      console.log("bosdsdsfsd", body);
      const product = await productModel.findById(body.dressId);
      console.log("object", product);
      let stock = product.stock - body.quantity;
      await productModel.findByIdAndUpdate(body.dressId, {
        $set: { stock: stock },
      });
    }
    res.send(data);
  } catch (e) {
    console.log(e);
    res.status(500).send(e.message);
  }
});


