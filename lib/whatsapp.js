export function cleanWhatsappNumber(raw) {
  if (!raw) return '5492644837291';
  return String(raw).replace(/\D/g, '') || '5492644837291';
}

export function buildDirectWhatsappUrl(whatsappNumber, customText = '') {
  const phone = cleanWhatsappNumber(whatsappNumber);
  if (!customText) return `https://wa.me/${phone}`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(customText)}`;
}

export function buildOrderWhatsappUrl(order, whatsappNumber, brandName = '') {
  const phone = cleanWhatsappNumber(whatsappNumber);
  const headerBrand = brandName ? ` *${brandName}*` : '';
  const lines = [
    `Hola${headerBrand}, acabo de registrar el pedido *#${order.orderNumber}* en la tienda online:`,
    '',
    '*Detalle del pedido:*',
    ...order.items.map(
      (item) =>
        `• ${item.quantity}x ${item.name} (${item.unit || 'Unidad'}) — $${item.subtotal.toLocaleString('es-AR')}`
    ),
    '',
    `*Total:* $${order.total.toLocaleString('es-AR')} ARS`,
    '',
    '*Condiciones y datos de entrega:*',
    ...(order.customer.saleType ? [`• Tipo de venta: ${order.customer.saleType}`] : []),
    ...(order.customer.paymentMethod ? [`• Medio de pago: ${order.customer.paymentMethod}`] : []),
    `• Modalidad de entrega: ${order.customer.deliveryMethod}`,
    `• Cliente: ${order.customer.name}`,
    `• Teléfono: ${order.customer.phone}`,
    ...(order.customer.email ? [`• Correo: ${order.customer.email}`] : []),
    `• Ubicación: ${order.customer.locality ? `${order.customer.locality}, ` : ''}${order.customer.province}`,
    ...(order.customer.notes ? [`• Observaciones: ${order.customer.notes}`] : []),
  ];

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}
