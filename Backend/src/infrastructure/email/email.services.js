import Mailgen from "mailgen";
import { passwordResetMailGenerator, verificationMailGenerator } from "./email.templates.js"
// import { transporter } from "./email.config.js";
import { ApiError } from "../../utils/ApiError.js";
import { Resend } from "resend";
import { env } from "../../config/env.js";

// const sendEmail = async ( options ) => {

//   const mailGenerator = new Mailgen({
//     theme: "default",
//     product: {
//       name: "RBlogs",
//       link: "https://RBlogs.com"
//     }
//   })

//   const emailTextual = mailGenerator.generatePlaintext(options.mailgenContent)
//   const emailHTML = mailGenerator.generate(options.mailgenContent)

//   try {
//     await transporter.sendMail({
//       from: "https://RBlogs.com",
//       to: options.email,
//       subject: options.subject,
//       text: emailTextual,
//       html: emailHTML
//     });
//   } catch (error) {
//     throw new ApiError(500, `Failed to send email.`);
//   }
  
// };

const resend = new Resend(env.RESEND_API_KEY);

const sendEmail = async (options) => {

const mailGenerator = new Mailgen({
  theme: "default",
  product: {
    name: "RBlog",
    link: "https://rblog.com",
    // logo: env.RBLOG_LOGO_URL, // optional: public URL of your logo (PNG recommended)
    logoHeight: "40px",
    copyright: `© ${new Date().getFullYear()} RBlog. All rights reserved.`,
  },
});

  const emailTextual = mailGenerator.generatePlaintext(options.mailgenContent);
  const emailHTML = mailGenerator.generate(options.mailgenContent);

  try {
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM,
      to: options.email,
      subject: options.subject,
      text: emailTextual,
      html: emailHTML,
    });

    // Resend returns { data, error } instead of throwing for API errors
    if (error) {
      console.error("Resend error:", error);
      throw new ApiError(500, "Failed to send email.");
    }

    return data; // { id: "..." }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    console.error("Email error:", error);
    throw new ApiError(500, "Failed to send email.");
  }
};

export { sendEmail };

export const sendVerificationEmail = async (user, req, unHashedToken) => {
  try {
    const verificationUrl = new URL(
      `/verify-email/${encodeURIComponent(unHashedToken)}`,
      process.env.FRONTEND_URL
    ).toString();

    await sendEmail({
      email: user?.email,
      subject: "Verify your email address | RBlog",
      mailgenContent: verificationMailGenerator(
        user?.full_name,
        verificationUrl
      ),
    });
  } catch (error) {
    console.error("Verification email error:", error);

    throw new ApiError(
      500,
      "Failed to send verification email."
    );
  }
};

export const sendForgotPasswordEmail = async (user, req, unHashedToken) => {
  try {
    const resetPasswordUrl = new URL(
      `/reset-password/${encodeURIComponent(unHashedToken)}`,
      process.env.FRONTEND_URL
    ).toString();

    await sendEmail({
      email: user?.email,

      subject: "Reset your RBlog password",

      mailgenContent: passwordResetMailGenerator(
        user?.full_name,
        resetPasswordUrl
      ),
    });

  } catch (error) {
    console.error("Password reset email error:", error);

    throw new ApiError(
      500,
      "Failed to send password reset email."
    );
  }
};