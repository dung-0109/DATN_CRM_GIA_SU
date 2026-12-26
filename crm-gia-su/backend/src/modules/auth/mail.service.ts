import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import * as fs from 'fs';
import * as path from 'path';

interface SmtpSettings {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  private readEnvFileFallback(): Record<string, string> {
    try {
      const envPath = path.resolve(process.cwd(), '.env');
      if (!fs.existsSync(envPath)) return {};
      const content = fs.readFileSync(envPath, 'utf8');
      const result: Record<string, string> = {};
      for (const rawLine of content.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const eqIdx = line.indexOf('=');
        if (eqIdx === -1) continue;
        const key = line.slice(0, eqIdx).trim();
        let val = line.slice(eqIdx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        result[key] = val;
      }
      return result;
    } catch {
      return {};
    }
  }

  private getSmtpSettings(): SmtpSettings {
    const fileEnv = this.readEnvFileFallback();
    const host = (fileEnv.SMTP_HOST || process.env.SMTP_HOST || 'smtp.gmail.com').trim();
    const port = Number(fileEnv.SMTP_PORT || process.env.SMTP_PORT || 587);
    const user = (fileEnv.SMTP_USER || process.env.SMTP_USER || '').trim();
    const pass = (fileEnv.SMTP_PASS || process.env.SMTP_PASS || '').replace(/\s+/g, '').trim();
    const rawFrom = (fileEnv.SMTP_FROM || process.env.SMTP_FROM || '').trim();
    const from = rawFrom
      ? rawFrom.includes('<')
        ? rawFrom
        : `${rawFrom} <${user}>`
      : `Sneat Tutor CRM <${user}>`;
    return { host, port, user, pass, from };
  }

  async sendRegisterOtpEmail(params: {
    to: string;
    otp: string;
    fullName?: string;
  }): Promise<{ delivered: boolean }> {
    const recipientName = params.fullName?.trim() || 'bạn';
    const subject = `[Sneat Tutor CRM] Mã xác thực đăng ký tài khoản: ${params.otp}`;
    const smtp = this.getSmtpSettings();

    if (!smtp.user || !smtp.pass) {
      this.logger.warn(
        `[SMTP CHƯA CẤU HÌNH] Không thể gửi email thật tới ${params.to}. Mã OTP đăng ký (dùng test local): ${params.otp}`,
      );
      return { delivered: false };
    }

    const fromAddress = smtp.from;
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
            Cảm ơn bạn đã đăng ký tài khoản tại <strong>Sneat Tutor CRM</strong>. Vui lòng nhập mã xác thực OTP bên dưới để hoàn tất đăng ký:
          </p>
          <div style="background: #eef2ff; border: 1px dashed #6366f1; border-radius: 12px; padding: 18px; text-align: center; margin-bottom: 20px;">
            <span style="font-family: monospace; font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #312e81;">
              ${params.otp}
            </span>
          </div>
          <p style="font-size: 12px; color: #64748b; line-height: 1.5; margin: 0;">
            • Mã OTP có hiệu lực trong vòng <strong>5 phút</strong> và chỉ sử dụng được <strong>1 lần</strong>.<br/>
            • Tuyệt đối không chia sẻ mã này cho bất kỳ ai. Nếu bạn không thực hiện đăng ký, vui lòng bỏ qua email này.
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
        from: fromAddress,
        to: params.to,
        subject,
        text: `Ma xac thuc dang ky tai khoan Sneat Tutor CRM cua ban la: ${params.otp} (hieu luc trong 5 phut).`,
        html,
      });
      this.logger.log(`Đã gửi email OTP đăng ký tới ${params.to}`);
      return { delivered: true };
    } catch (err: any) {
      this.logger.error(`Lỗi gửi email OTP tới ${params.to}: ${err?.message || err}`);
      throw new InternalServerErrorException(
        'Không thể gửi email OTP lúc này. Vui lòng kiểm tra cấu hình SMTP Gmail hoặc thử lại sau.',
      );
    }
  }
}
