import compression from "compression";
import cors from "cors";
import express from "express";
import helmet from "helmet";

export default [
  helmet(),

  compression(),

  cors({
    origin: true,
    credentials: true
  }),

  express.json({
    limit: "2mb"
  }),

  express.urlencoded({
    extended: true,
    limit: "2mb"
  })
];