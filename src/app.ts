const cors = require("cors");
import express from "express";
import routes from "./routes";
const session = require("express-session");
const swaggerUi = require("swagger-ui-express");
const swaggerFile = require("./swagger-output.json");
import { connectToMongoDB } from './database/db';


const app = express();

app.use(cors());
app.use(express.json());

connectToMongoDB();


app.use("/doc", swaggerUi.serve, swaggerUi.setup(swaggerFile));

// Use routes
app.use("/api", routes);

// Session middleware
app.use(session({ secret: "secret", resave: false, saveUninitialized: true }));


export default app;

