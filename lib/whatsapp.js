export function cleanWhatsappNumber(raw) {
  if (!raw) return '5491145678900';
  return String(raw).replace(/\D/g, '') || '5491145678900';
}

export function buildOrderWhatsappUrl(order, whatsappNumber, brandName = 'Super Campo') {
  const phone = cleanWhatsappNumber(whatsappNumber);
  const lines = [
    `Hola *${brandName}*, acabo de registrar el pedido *#${order.orderNumber}* en la tienda online:`,
    '',
    '*Detalle del pedido:*',
    ...order.items.map(
      (item) =>
        `• ${item.quantity}x ${item.name} (${item.unit || 'Unidad'}) — $${item.subtotal.toLocaleString('es-AR')}`
    ),
    '',
    `*Total estimado:* $${order.total.toLocaleString('es-AR')} ARS`,
    '',
    '*Datos de entrega:*',
    `• Cliente: ${order.customer.name}`,
    `• Teléfono: ${order.customer.phone}`,
    ...(order.customer.email ? [`• Email: ${order.customer.email}`] : []),
    `• Ubicación: ${order.customer.locality ? `${order.customer.locality}, ` : ''}${order.customer.province}`,
    `• Modalidad: ${order.customer.deliveryMethod}`,
    ...(order.customer.notes ? [`• Observaciones: ${order.customer.notes}`] : []),
    '',
    'Quedo atento para coordinar pago y despacho. Muchas gracias.',
  ];

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}
