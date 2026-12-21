import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { type, recipients, subject, customText, brandName, payload } = body || {};

    const validRecipients = Array.from(
      new Set((Array.isArray(recipients) ? recipients : [recipients]).filter(isValidEmail).map((e) => e.trim()))
    );

    if (validRecipients.length === 0) {
      return NextResponse.json({ sent: false, reason: 'Sin destinatario cargado' });
    }

    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
    const smtpPort = Number(process.env.SMTP_PORT || 465);
    const smtpFrom = process.env.SMTP_FROM || smtpUser;

    if (!smtpUser || !smtpPass) {
      return NextResponse.json(
        {
          sent: false,
          reason:
            'Variables SMTP_USER y SMTP_PASS pendientes de configurar en el servidor.',
        },
        { status: 200 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    let detailsHtml = '';
    if (type === 'sale' && payload) {
      const rows = (payload.items || [])
        .map(
          (item) =>
            `<li><strong>${Number(item.quantity)}x</strong> ${escapeHtml(item.name)} (${escapeHtml(
              item.unit
            )}) — $${Number(item.subtotal).toLocaleString('es-AR')}</li>`
        )
        .join('');

      detailsHtml = `
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:16px;margin-top:16px;">
          <h3 style="margin:0 0 10px;color:#064e3b;">Pedido #${escapeHtml(payload.orderNumber)}</h3>
          <ul style="padding-left:18px;margin:0 0 12px;color:#1f2937;">${rows}</ul>
          <p style="margin:6px 0;color:#064e3b;font-size:16px;"><strong>Total: $${Number(
            payload.total
          ).toLocaleString('es-AR')} ARS</strong></p>
          <hr style="border:none;border-top:1px solid #fde68a;margin:12px 0;" />
          <p style="margin:4px 0;font-size:14px;"><strong>Cliente:</strong> ${escapeHtml(
            payload.customer?.name
          )}</p>
          <p style="margin:4px 0;font-size:14px;"><strong>Teléfono:</strong> ${escapeHtml(
            payload.customer?.phone
          )}</p>
          ${
            payload.customer?.saleType
              ? `<p style="margin:4px 0;font-size:14px;"><strong>Tipo de venta:</strong> ${escapeHtml(
                  payload.customer.saleType
                )}</p>`
              : ''
          }
          ${
            payload.customer?.paymentMethod
              ? `<p style="margin:4px 0;font-size:14px;"><strong>Medio de pago:</strong> ${escapeHtml(
                  payload.customer.paymentMethod
                )}</p>`
              : ''
          }
          <p style="margin:4px 0;font-size:14px;"><strong>Entrega:</strong> ${escapeHtml(
            payload.customer?.deliveryMethod
          )} (${escapeHtml(payload.customer?.locality)}, ${escapeHtml(
        payload.customer?.province
      )})</p>
          ${
            payload.customer?.notes
              ? `<p style="margin:4px 0;font-size:14px;"><strong>Observaciones:</strong> ${escapeHtml(
                  payload.customer.notes
                )}</p>`
              : ''
          }
        </div>
      `;
    } else if (type === 'contact' && payload) {
      detailsHtml = `
        <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:16px;margin-top:16px;">
          <p style="margin:4px 0;font-size:14px;"><strong>Nombre:</strong> ${escapeHtml(
            payload.name
          )}</p>
          <p style="margin:4px 0;font-size:14px;"><strong>Medio preferido:</strong> ${escapeHtml(
            payload.preferredMethod
          )}</p>
          ${
            payload.phone
              ? `<p style="margin:4px 0;font-size:14px;"><strong>Teléfono:</strong> ${escapeHtml(
                  payload.phone
                )}</p>`
              : ''
          }
          ${
            payload.email
              ? `<p style="margin:4px 0;font-size:14px;"><strong>Correo:</strong> ${escapeHtml(
                  payload.email
                )}</p>`
              : ''
          }
          <p style="margin:4px 0;font-size:14px;"><strong>Provincia:</strong> ${escapeHtml(
            payload.province
          )}</p>
          <p style="margin:10px 0 0;font-size:14px;"><strong>Mensaje:</strong><br/>${escapeHtml(
            payload.message
          ).replace(/\n/g, '<br/>')}</p>
        </div>
      `;
    }

    const html = `
      <div style="font-family:Georgia,serif;max-width:600px;margin:0 auto;border:2px solid #fde68a;border-radius:10px;overflow:hidden;background:#ffffff;">
        <div style="background:#064e3b;color:#ffffff;padding:20px 24px;border-bottom:4px solid #fbbf24;">
          <h2 style="margin:0;font-size:22px;">${escapeHtml(brandName || 'Notificación Comercial')}</h2>
        </div>
        <div style="padding:24px;font-family:Arial,sans-serif;color:#1f2937;line-height:1.6;">
          <p style="margin:0 0 12px;white-space:pre-line;">${escapeHtml(customText || '')}</p>
          ${detailsHtml}
        </div>
      </div>
    `;

    // Enviar individualmente a cada destinatario cargado para no exponer correos entre sí
    for (const to of validRecipients) {
      await transporter.sendMail({
        from: `"${(brandName || 'Notificaciones').replace(/"/g, '')}" <${smtpFrom}>`,
        to,
        subject: subject || 'Notificación',
        html,
      });
    }

    return NextResponse.json({ sent: true, count: validRecipients.length });
  } catch (error) {
    return NextResponse.json(
      { sent: false, error: error?.message || 'Error al enviar correo' },
      { status: 500 }
    );
  }
}
