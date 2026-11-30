import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { emailOTP } from "better-auth/plugins";
import nodemailer from "nodemailer";
import client from "./db";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: process.env.SMTP_SECURE === "true",
  auth: process.env.SMTP_USER
    ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    : undefined,
});

export const auth = betterAuth({
  database: mongodbAdapter(client.db()),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
      requireLocalEmailVerified: false,
    },
  },
  plugins: [
    emailOTP({
      async sendVerificationOTP({ email, otp, type }) {
        const subject =
          type === "email-verification"
            ? "Verify your email"
            : type === "sign-in"
            ? "Your sign-in code"
            : "Your verification code";
        try {
          await transporter.sendMail({
            from: process.env.SMTP_FROM || process.env.SMTP_USER,
            to: email,
            subject,
            text: `Your verification code is: ${otp}`,
            html: `
              <div style="margin:0;padding:0;background:#030303;font-family:Inter,Arial,sans-serif;color:#ffffff;">
                <div style="max-width:520px;margin:0 auto;padding:32px 24px;">
                  <div style="text-align:center;margin-bottom:24px;">
                    <img src="https://cvmaker.pro.et/cvmaker_white_line_logo.svg" alt="CV Studio" width="64" height="64" style="display:inline-block;" />
                    <h1 style="margin:12px 0 4px;font-size:22px;font-weight:700;letter-spacing:-0.02em;">CV Studio</h1>
                    <p style="margin:0;font-size:13px;color:rgba(255,255,255,0.6);">Verify your email</p>
                  </div>
                  <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:24px;text-align:center;">
                    <p style="margin:0 0 12px;font-size:14px;color:rgba(255,255,255,0.7);">${subject}</p>
                    <div style="font-size:32px;font-weight:800;letter-spacing:0.15em;color:#ffffff;margin:8px 0;">${otp}</div>
                    <p style="margin:12px 0 0;font-size:12px;color:rgba(255,255,255,0.45);">This code expires shortly. Do not share it with anyone.</p>
                  </div>
                  <p style="margin:24px 0 0;font-size:11px;color:rgba(255,255,255,0.35);text-align:center;">
                    © 2026 CV Studio. All rights reserved.
                  </p>
                </div>
              </div>
            `,
          });
        } catch (err) {
          console.error("Failed to send verification email:", err);
          console.log(`[email-otp] ${type} code for ${email}: ${otp}`);
        }
      },
    }),
    nextCookies(),
  ],
});
