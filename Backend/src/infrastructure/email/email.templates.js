import Mailgen from "mailgen";

export const verificationMailGenerator = (fullName, verificationUrl) => {
  const emailContent = {
    body: {
      name: fullName,

      greeting: "Hello",

      intro: [
        "Welcome to RBlog!",
        "We're glad to have you on board.",
        "To complete your registration and secure your account, please verify your email address."
      ],

      action: {
        instructions: "Verify your email address using the button below:",
        button: {
          color: "#2563EB",
          text: "Verify My Email",
          link: verificationUrl,
        },
      },

      outro: [
        "This verification link is valid for a limited time.",
        "If you didn't create an RBlog account, you can safely ignore this email.",
        "For security reasons, please do not share this link with anyone."
      ],

      signature: "Best regards,<br>The RBlog Team",
    },
  };

  return emailContent;
};

export const passwordResetMailGenerator = (fullName, resetPasswordUrl) => {
  const emailContent = {
    body: {
      name: fullName,

      greeting: "Hello",

      intro: [
        "We received a request to reset the password associated with your RBlog account.",
        "If you made this request, use the button below to securely create a new password."
      ],

      action: {
        instructions: "Click the button below to reset your password:",
        button: {
          color: "#DC2626",
          text: "Reset My Password",
          link: resetPasswordUrl,
        },
      },

      outro: [
        "This password reset link is valid for a limited time and can only be used once.",
        "If you didn't request a password reset, you can safely ignore this email. Your current password will remain unchanged.",
        "For security reasons, never share this link with anyone."
      ],

      signature: "Best regards,<br>The RBlog Team",
    },
  };

  return emailContent;
};