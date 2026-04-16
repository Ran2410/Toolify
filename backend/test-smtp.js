import "dotenv/config";
import nodemailer from "nodemailer";

const t = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || "587"),
  secure: process.env.EMAIL_SECURE === "true",
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

console.log("EMAIL_HOST:", process.env.EMAIL_HOST);
console.log("EMAIL_USER:", process.env.EMAIL_USER);
console.log("EMAIL_PASS length:", process.env.EMAIL_PASS?.length);

t.verify((err, ok) => {
  if (err) {
    console.error("SMTP ERROR:", err.message);
    console.error("Code:", err.code);
    console.error("Response:", err.response);
  } else {
    console.log("SMTP connection OK");
  }
  process.exit(0);
});
