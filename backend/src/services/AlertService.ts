import nodemailer from 'nodemailer';
import TelegramBot from 'node-telegram-bot-api';
import logger from '../config/logger';
import { AlertChannel } from '../types';
import Alert from '../models/Alert';

class AlertService {
  private emailTransporter: nodemailer.Transporter | null = null;
  private telegramBot: TelegramBot | null = null;
  private telegramChatId: string | null = null;

  constructor() {
    this.initializeEmail();
    this.initializeTelegram();
  }

  private initializeEmail(): void {
    if (process.env.ALERT_EMAIL_ENABLED === 'true') {
      try {
        this.emailTransporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: parseInt(process.env.SMTP_PORT || '587'),
          secure: process.env.SMTP_SECURE === 'true',
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });
        logger.info('Email alert service initialized');
      } catch (error) {
        logger.error('Failed to initialize email service:', error);
      }
    }
  }

  private initializeTelegram(): void {
    if (process.env.ALERT_TELEGRAM_ENABLED === 'true') {
      try {
        const token = process.env.TELEGRAM_BOT_TOKEN;
        if (token) {
          this.telegramBot = new TelegramBot(token, { polling: false });
          this.telegramChatId = process.env.TELEGRAM_CHAT_ID || null;
          logger.info('Telegram alert service initialized');
        }
      } catch (error) {
        logger.error('Failed to initialize Telegram service:', error);
      }
    }
  }

  async sendAlert(
    eventId: string,
    channel: AlertChannel,
    recipient: string,
    message: string
  ): Promise<boolean> {
    let success = false;
    let error: string | undefined;

    try {
      switch (channel) {
        case AlertChannel.EMAIL:
          success = await this.sendEmailAlert(recipient, message);
          break;
        case AlertChannel.TELEGRAM:
          success = await this.sendTelegramAlert(message);
          break;
        case AlertChannel.WEB:
          success = true;
          break;
        default:
          error = 'Unknown alert channel';
      }
    } catch (err) {
      error = err instanceof Error ? err.message : 'Unknown error';
      logger.error(`Failed to send ${channel} alert:`, err);
    }

    await Alert.create({
      eventId,
      channel,
      recipient,
      message,
      sentAt: new Date(),
      success,
      error,
    });

    return success;
  }

  private async sendEmailAlert(recipient: string, message: string): Promise<boolean> {
    if (!this.emailTransporter) {
      logger.warn('Email transporter not initialized');
      return false;
    }

    try {
      await this.emailTransporter.sendMail({
        from: process.env.EMAIL_FROM || 'LAN IDS <noreply@lan-ids.local>',
        to: recipient,
        subject: 'LAN IDS Alert - Unauthorized Device Detected',
        text: message,
        html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2 style="color: #d32f2f;">LAN IDS Alert</h2>
            <p>${message.replace(/\n/g, '<br>')}</p>
            <hr>
            <p style="color: #666; font-size: 12px;">
              This is an automated message from LAN IDS System
            </p>
          </div>
        `,
      });
      logger.info(`Email alert sent to ${recipient}`);
      return true;
    } catch (error) {
      logger.error('Failed to send email alert:', error);
      return false;
    }
  }

  private async sendTelegramAlert(message: string): Promise<boolean> {
    if (!this.telegramBot || !this.telegramChatId) {
      logger.warn('Telegram bot not initialized');
      return false;
    }

    try {
      await this.telegramBot.sendMessage(this.telegramChatId, message, {
        parse_mode: 'Markdown',
      });
      logger.info('Telegram alert sent');
      return true;
    } catch (error) {
      logger.error('Failed to send Telegram alert:', error);
      return false;
    }
  }

  async sendUnauthorizedDeviceAlert(
    eventId: string,
    ipAddress: string,
    macAddress: string,
    hostname?: string
  ): Promise<void> {
    const message = `
UNAUTHORIZED DEVICE DETECTED

IP Address: ${ipAddress}
MAC Address: ${macAddress}
Hostname: ${hostname || 'Unknown'}
Time: ${new Date().toLocaleString()}

Please review and approve/reject this device in the dashboard.
    `.trim();

    const promises: Promise<boolean>[] = [];

    if (process.env.ALERT_EMAIL_ENABLED === 'true' && process.env.SMTP_USER) {
      promises.push(
        this.sendAlert(eventId, AlertChannel.EMAIL, process.env.SMTP_USER, message)
      );
    }

    if (process.env.ALERT_TELEGRAM_ENABLED === 'true') {
      promises.push(
        this.sendAlert(eventId, AlertChannel.TELEGRAM, 'telegram', message)
      );
    }

    await Promise.allSettled(promises);
  }
}

export default new AlertService();
