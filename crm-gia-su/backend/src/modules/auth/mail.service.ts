import { Injectable, InternalServerErrorException, Logger, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

interface SmtpSettings {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(@Optional() private readonly configService?: ConfigService) {}

  private getEnvValue(key: string, fallback = ''): string {
    return String(this.configService?.get<string>(key) ?? process.env[key] ?? fallback).trim();
  }

  private getSmtpSettings(): SmtpSettings {
    const host = this.getEnvValue('SMTP_HOST', 'smtp.gmail.com');
    const port = Number(this.getEnvValue('SMTP_PORT', '587')) || 587;
    const user = this.getEnvValue('SMTP_USER', '');
    const pass = this.getEnvValue('SMTP_PASS', '').replace(/\s+/g, '');
    const rawFrom = this.getEnvValue('SMTP_FROM', '');
    const from = rawFrom
      ? rawFrom.includes('<')
        ? rawFrom
        : `${rawFrom} <${user}>`
      : `Sneat Tutor CRM <${user}>`;
    return { host, port, user, pass, from };
  }

  private async sendOtpEmail(params: {
    to: string;
    otp: string;
    fullName?: string;
    subject: string;
    introText: string;
    plainText: string;
    logLabel: string;
  }): Promise<{ delivered: boolean }> {
    const recipientName = escapeHtml(params.fullName?.trim() || 'bạn');
    const smtp = this.getSmtpSettings();

    if (!smtp.user || !smtp.pass) {
      this.logger.warn(
        `[SMTP CHƯA CẤU HÌNH] Không thể gửi email thật tới ${params.to}. Mã OTP ${params.logLabel} (chỉ hiện ở terminal backend): ${params.otp}`,
      );
      return { delivered: false };
    }

    const html = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; background: #f8fafc; border-radius: 16px;">
        <div style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 28px;">
          <div style="font-size: 18px; font-weight: 800; color: #4f46e5; margin-bottom: 12px;">
            Sneat Tutor CRM
          </div>
          <p style="font-size: 14px; color: #334155; margin: 0 0 12px;">
            Xin chào <strong>${recipientName}</strong>,
          </p>
          <p style="font-size: 14px; color: #475569; line-height: 1.6; margin: 0 0 20px;">
            ${params.introText}
          </p>
          <div style="background: #eef2ff; border: 1px dashed #6366f1; border-radius: 12px; padding: 18px; text-align: center; margin-bottom: 20px;">
            <span style="font-family: monospace; font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #312e81;">
              ${escapeHtml(params.otp)}
            </span>
          </div>
          <p style="font-size: 12px; color: #64748b; line-height: 1.5; margin: 0;">
            • Mã OTP có hiệu lực trong vòng <strong>5 phút</strong> và chỉ sử dụng được <strong>1 lần</strong>.<br/>
            • Tuyệt đối không chia sẻ mã này cho bất kỳ ai. Nếu bạn không yêu cầu thao tác này, vui lòng bỏ qua email.
          </p>
        </div>
      </div>
    `;

    try {
      const transporter = nodemailer.createTransport({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.port === 465,
        auth: {
          user: smtp.user,
          pass: smtp.pass,
        },
      });
      await transporter.sendMail({
        from: smtp.from,
        to: params.to,
        subject: params.subject,
        text: params.plainText,
        html,
      });
      this.logger.log(`Đã gửi email OTP ${params.logLabel} tới ${params.to}`);
      return { delivered: true };
    } catch (err: any) {
      this.logger.error(`Lỗi gửi email OTP ${params.logLabel} tới ${params.to}: ${err?.message || err}`);
      throw new InternalServerErrorException(
        'Không thể gửi email OTP lúc này. Vui lòng kiểm tra cấu hình SMTP Gmail hoặc thử lại sau.',
      );
    }
  }

  async sendRegisterOtpEmail(params: {
    to: string;
    otp: string;
    fullName?: string;
  }): Promise<{ delivered: boolean }> {
    return this.sendOtpEmail({
      to: params.to,
      otp: params.otp,
      fullName: params.fullName,
      subject: `[Sneat Tutor CRM] Mã xác thực đăng ký tài khoản: ${params.otp}`,
      introText:
        'Cảm ơn bạn đã đăng ký tài khoản tại <strong>Sneat Tutor CRM</strong>. Vui lòng nhập mã xác thực OTP bên dưới để hoàn tất đăng ký:',
      plainText: `Ma xac thuc dang ky tai khoan Sneat Tutor CRM cua ban la: ${params.otp} (hieu luc trong 5 phut).`,
      logLabel: 'đăng ký',
    });
  }

  async sendResetPasswordOtpEmail(params: {
    to: string;
    otp: string;
    fullName?: string;
  }): Promise<{ delivered: boolean }> {
    return this.sendOtpEmail({
      to: params.to,
      otp: params.otp,
      fullName: params.fullName,
      subject: `[Sneat Tutor CRM] Mã OTP đặt lại mật khẩu: ${params.otp}`,
      introText:
        'Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản <strong>Sneat Tutor CRM</strong> của bạn. Vui lòng nhập mã OTP 6 chữ số bên dưới để xác nhận:',
      plainText: `Ma OTP dat lai mat khau tai khoan Sneat Tutor CRM cua ban la: ${params.otp} (hieu luc trong 5 phut).`,
      logLabel: 'đặt lại mật khẩu',
    });
  }
}
