import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly transporter: nodemailer.Transporter;

  constructor() {
    const host = process.env.SMTP_HOST || 'smtp.gmail.com';
    const port = Number(process.env.SMTP_PORT ?? 587);
    const secure = process.env.SMTP_SECURE === 'true' || port === 465;

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }

  async sendOtpEmail(
    email: string,
    otp: string,
    expiresIn: number,
  ) {
    try {
      const from = process.env.SMTP_FROM || process.env.SMTP_USER;
      await this.transporter.sendMail({
        from,
        to: email,
        subject: 'CampusMart verification code',
        text: `Your verification code is ${otp}. It expires in ${Math.floor(
          expiresIn / 60,
        )} minutes.`,
      });
      this.logger.log(`OTP email sent successfully to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send OTP email to ${email}:`, error);
      throw error;
    }
  }

  async sendOrderConfirmationEmail(email: string, orderData: any) {
    try {
      const from = process.env.SMTP_FROM || process.env.SMTP_USER;
      const htmlContent = `
        <h1>Thank you for your order!</h1>
        <p>Your order ID is: <strong>${orderData.orderId}</strong></p>
        <p>Total Price: $${(orderData.totalPrice / 100).toFixed(2)}</p>
        <p>We are processing it and will update you shortly.</p>
      `;

      await this.transporter.sendMail({
        from,
        to: email,
        subject: 'Order Confirmation - Flowgate',
        html: htmlContent,
      });
      this.logger.log(`Order confirmation email sent successfully to ${email}`);
    } catch (error) {
      this.logger.error(`Failed to send Order confirmation email to ${email}:`, error);
      throw error;
    }
  }
}