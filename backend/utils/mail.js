import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config(); 

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true, // Use true for port 465, false for port 587
  auth: {
    user: process.env.EMAIL,
    pass: process.env.PASS,
  },
});

transporter.verify((error) => {
  if (error) {
    console.log("❌ SMTP error:", error);
  } else {
    console.log("✅ SMTP server ready");
  }
});

export const sendOtpEmail = async(to, otp)=>{
  await transporter.sendMail({
    from: process.env.EMAIL,
    to,
    subject: "Password Reset OTP",
    html: `<p>Your OTP for password reset is: <b>${otp}</b>. It is valid for 5 minutes.</p>`
  })
}

export const sendDeliveryOtpEmail = async(user, otp)=>{
  await transporter.sendMail({
    from: process.env.EMAIL,
    to:user.email,
    subject: "Delivery OTP",
    html: `<p>Your OTP for taking delivery is: <b>${otp}</b>. It is valid for 5 minutes.</p>`
  })
}