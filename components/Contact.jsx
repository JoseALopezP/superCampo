"use client";
import { useState, useEffect } from 'react';
import { Phone, Mail, MapPin, Clock, CheckCircle } from 'lucide-react';
import { useSite } from '@/context/SiteContext';
import { buildDirectWhatsappUrl } from '@/lib/whatsapp';

export function Contact() {
  const { siteData, submitInquiry } = useSite();
  const { brand, contact, notifications } = siteData;

  const methods = contact.contactMethods || ['WhatsApp', 'Llamada telefónica', 'Correo electrónico'];
  const provinces = contact.provinces || ['San Juan', 'Mendoza', 'San Luis', 'Córdoba', 'Otra provincia'];
  const whatsappUrl = buildDirectWhatsappUrl(brand.whatsappNumber || brand.primaryPhone);

  const [formData, setFormData] = useState({
    name: '',
    preferredMethod: methods[0] || '',
    phone: '',
    email: '',
    province: '',
    message: '',
    wantsEmailCopy: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (methods.length > 0 && !methods.includes(formData.preferredMethod)) {
      setFormData((prev) => ({ ...prev, preferredMethod: methods[0] }));
    }
  }, [methods, formData.preferredMethod]);

  const methodLower = (formData.preferredMethod || '').toLowerCase();
  const requiresEmail = methodLower.includes('correo') || methodLower.includes('mail');
  const requiresPhone =
    methodLower.includes('whatsapp') ||
    methodLower.includes('tel') ||
    methodLower.includes('llamada') ||
    methodLower.includes('cel');

  const canReceiveOptionalEmail =
    Boolean(notifications?.enabledForContacts) &&
    Boolean(notifications?.sendToCustomerEmail) &&
    Boolean(formData.email.trim());

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!formData.phone.trim() && !formData.email.trim()) {
      setErrorMsg('Ingresá al menos un teléfono o correo electrónico de contacto.');
      return;
    }

    if (requiresEmail && !formData.email.trim()) {
      setErrorMsg(`Ingresá tu dirección de correo para contactarte por ${formData.preferredMethod}.`);
      return;
    }

    if (requiresPhone && !formData.phone.trim()) {
      setErrorMsg(`Ingresá tu número telefónico para contactarte por ${formData.preferredMethod}.`);
      return;
    }

    setSubmitting(true);
    try {
      await submitInquiry({
        ...formData,
        contactValue: requiresEmail
          ? formData.email || formData.phone
          : formData.phone || formData.email,
      });
      setSubmitted(true);
      setFormData({
        name: '',
        preferredMethod: methods[0] || '',
        phone: '',
        email: '',
        province: '',
        message: '',
        wantsEmailCopy: true,
      });
    } catch {
      setErrorMsg('No se pudo registrar la consulta en este momento. Intentá nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contacto" className="py-20 bg-gradient-to-b from-amber-50 to-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-5xl mb-4 text-emerald-900 font-serif">{contact.title}</h2>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">{contact.subtitle}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          <div className="space-y-8">
            <div className="flex items-start gap-4">
              <div className="bg-emerald-700 p-4 rounded-lg">
                <Phone className="w-6 h-6 text-amber-300" />
              </div>
              <div>
                <h3 className="text-xl mb-2 text-emerald-900">Teléfono / WhatsApp</h3>
                {brand.primaryPhone && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-emerald-800 hover:text-emerald-950 underline text-lg"
                  >
                    {brand.primaryPhone}
                  </a>
                )}
                {brand.secondaryPhone && (
                  <p className="text-gray-700 text-lg">{brand.secondaryPhone}</p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-emerald-700 p-4 rounded-lg">
                <Mail className="w-6 h-6 text-amber-300" />
              </div>
              <div>
                <h3 className="text-xl mb-2 text-emerald-900">Email</h3>
                {brand.primaryEmail && <p className="text-gray-700 text-lg">{brand.primaryEmail}</p>}
                {brand.salesEmail && <p className="text-gray-700 text-lg">{brand.salesEmail}</p>}
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-emerald-700 p-4 rounded-lg">
                <MapPin className="w-6 h-6 text-amber-300" />
              </div>
              <div>
                <h3 className="text-xl mb-2 text-emerald-900">Dirección</h3>
                {brand.addressLine1 && <p className="text-gray-700 text-lg">{brand.addressLine1}</p>}
                {brand.addressLine2 && <p className="text-gray-700 text-lg">{brand.addressLine2}</p>}
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-emerald-700 p-4 rounded-lg">
                <Clock className="w-6 h-6 text-amber-300" />
              </div>
              <div>
                <h3 className="text-xl mb-2 text-emerald-900">Horarios</h3>
                {brand.scheduleWeekdays && (
                  <p className="text-gray-700 text-lg">{brand.scheduleWeekdays}</p>
                )}
                {brand.scheduleSaturday && (
                  <p className="text-gray-700 text-lg">{brand.scheduleSaturday}</p>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-lg shadow-xl border-2 border-amber-200">
            <h3 className="text-2xl mb-6 text-emerald-900 font-serif">{contact.formTitle}</h3>

            {submitted ? (
              <div className="bg-amber-50 border-2 border-emerald-200 rounded-lg p-6 text-center space-y-4">
                <div className="flex justify-center">
                  <div className="bg-emerald-800 p-3 rounded-full">
                    <CheckCircle className="w-8 h-8 text-amber-300" />
                  </div>
                </div>
                <h4 className="text-2xl text-emerald-900 font-serif">Consulta Registrada</h4>
                <p className="text-gray-700 leading-relaxed">{contact.successMessage}</p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="bg-emerald-700 text-white px-6 py-3 rounded-lg hover:bg-emerald-800 transition-colors"
                >
                  Enviar otra consulta
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-gray-700 mb-2">
                    Nombre y Apellido *
                  </label>
                  <input
                    type="text"
                    id="name"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
                    placeholder="Nombre completo de la persona de contacto"
                  />
                </div>

                <div>
                  <label htmlFor="preferredMethod" className="block text-gray-700 mb-2">
                    Medio de contacto preferido *
                  </label>
                  <select
                    id="preferredMethod"
                    required
                    value={formData.preferredMethod}
                    onChange={(e) =>
                      setFormData({ ...formData, preferredMethod: e.target.value })
                    }
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none bg-white"
                  >
                    {methods.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="phone" className="block text-gray-700 mb-2">
                      Teléfono / WhatsApp {requiresPhone ? '*' : ''}
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      required={requiresPhone}
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
                      placeholder="Número telefónico con código de área"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-gray-700 mb-2">
                      Correo electrónico {requiresEmail ? '*' : '(opcional)'}
                    </label>
                    <input
                      type="email"
                      id="email"
                      required={requiresEmail}
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
                      placeholder="Dirección de correo electrónico"
                    />
                  </div>
                </div>

                {canReceiveOptionalEmail && (
                  <label className="flex items-center gap-2.5 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2.5 text-sm text-emerald-950 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.wantsEmailCopy}
                      onChange={(e) =>
                        setFormData({ ...formData, wantsEmailCopy: e.target.checked })
                      }
                      className="w-4 h-4 accent-emerald-700"
                    />
                    <span>Recibir constancia de esta consulta en el correo ingresado</span>
                  </label>
                )}

                <div>
                  <label htmlFor="province" className="block text-gray-700 mb-2">
                    Provincia *
                  </label>
                  <select
                    id="province"
                    required
                    value={formData.province}
                    onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none bg-white"
                  >
                    <option value="">Seleccionar provincia</option>
                    {provinces.map((prov) => (
                      <option key={prov} value={prov}>
                        {prov}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="message" className="block text-gray-700 mb-2">
                    Mensaje *
                  </label>
                  <textarea
                    id="message"
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-emerald-600 focus:outline-none"
                    placeholder="Detalle de la consulta comercial"
                  ></textarea>
                </div>

                {errorMsg && (
                  <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-emerald-700 text-white py-4 rounded-lg hover:bg-emerald-800 disabled:opacity-60 transition-colors text-lg"
                >
                  {submitting ? 'Enviando...' : contact.submitButtonText || 'Enviar Consulta'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
