import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import * as process from 'process';

@Injectable()
export class EmailService {
  private transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com', // e.g., smtp.gmail.com for Gmail
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  async sendEmail(to: string, subject: string, body: string) {
    const options = {
      from: 'KHU Cloud Services',
      to: to,
      subject: subject,
      html: body,
    };

    await this.transporter.sendMail(options);
  }
}
