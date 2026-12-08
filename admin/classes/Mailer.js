const nodemailer = require('nodemailer');

class Mailer {
  constructor() {
    this.host = process.env.SMTP_HOST || '';
    this.port = Number(process.env.SMTP_PORT || 587);
    this.user = process.env.SMTP_USER || '';
    this.pass = process.env.SMTP_PASS || '';
    this.from = process.env.SMTP_FROM || this.user || 'Mobilee Qatar <support@mobileeqatar.com>';
  }

  isConfigured() {
    return Boolean(this.host && this.user && this.pass);
  }

  createTransport() {
    return nodemailer.createTransport({
      host: this.host,
      port: this.port,
      secure: this.port === 465,
      auth: {
        user: this.user,
        pass: this.pass
      }
    });
  }

  async sendMail({ to, subject, text, html }) {
    if (!this.isConfigured()) {
      return {
        sent: false,
        reason: 'SMTP_USER and SMTP_PASS are not configured in admin/.env'
      };
    }

    const transporter = this.createTransport();
    const info = await transporter.sendMail({
      from: this.from,
      to,
      subject,
      text,
      html
    });
    return { sent: true, messageId: info.messageId };
  }

  async sendContactAutoReply({ name, email, topic }) {
    return this.sendMail({
      to: email,
      subject: `We received your message (${topic}) - Mobilee Qatar`,
      text: `Hi ${name},\n\nThank you for contacting Mobilee Qatar regarding "${topic}". Our team has received your inquiry and will get back to you shortly.\n\nBest regards,\nMobilee Qatar Support`,
      html: `<p>Hi <b>${name}</b>,</p><p>Thank you for contacting <b>Mobilee Qatar</b> regarding <b>${topic}</b>. Our team has received your inquiry and will get back to you shortly.</p><p>Best regards,<br>Mobilee Qatar Support</p>`
    });
  }

  async sendContactReply({ to, name, subject, replyMessage, originalMessage }) {
    return this.sendMail({
      to,
      subject,
      text: `Hi ${name},\n\n${replyMessage}\n\n---\nYour original message:\n${originalMessage}\n\nBest regards,\nMobilee Qatar Support`,
      html: `<p>Hi <b>${name}</b>,</p><p>${replyMessage.replace(/\n/g, '<br>')}</p><hr><p style="color:#666;font-size:12px"><b>Your original message:</b><br>${originalMessage.replace(/\n/g, '<br>')}</p><p>Best regards,<br>Mobilee Qatar Support</p>`
    });
  }
}

module.exports = Mailer;
