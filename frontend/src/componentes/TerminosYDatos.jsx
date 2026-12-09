export default function TerminosYDatos({ pestanaInicial = "terminos", onCerrar }) {
  return (
    <div className="rounded-2xl bg-white p-6 text-gray-900 shadow-lg border border-gray-200 space-y-6">
      <div className="flex items-center justify-between border-b pb-3">
        <h2 className="text-xl font-bold text-gray-900">
          {pestanaInicial === "datos"
            ? "Política de Tratamiento de Datos Personales"
            : "Términos y Condiciones de Uso — Motos Lora"}
        </h2>
        {onCerrar && (
          <button
            type="button"
            onClick={onCerrar}
            className="rounded-lg px-3 py-1 text-sm text-gray-600 hover:bg-gray-100"
          >
            Cerrar
          </button>
        )}
      </div>

      <section className="space-y-2 text-sm leading-relaxed text-gray-700">
        <h3 className="text-base font-semibold text-gray-900">
          1. Términos y Condiciones
        </h3>
        <p>
          Al acceder y utilizar la plataforma de <strong>Motos Lora</strong>, el usuario
          acepta cumplir con las normas de uso responsables, suministrar información
          veraz y no realizar actividades que afecten la integridad del sistema,
          los catálogos, las cuentas o los registros almacenados.
        </p>
        <p>
          La disponibilidad de referencias, precios o estados de pedidos puede variar
          según inventario y validación administrativa.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-gray-700">
        <h3 className="text-base font-semibold text-gray-900">
          2. Tratamiento de Datos Personales (Ley 1581 de 2012)
        </h3>
        <p>
          Los datos personales recolectados (nombre, correo electrónico, teléfono,
          identificación y preferencias de contacto) serán tratados de manera
          confidencial y segura para gestión de cuenta, atención de solicitudes,
          cotizaciones y soporte en Motos Lora.
        </p>
        <p>
          Como titular de los datos, tienes derecho a conocer, actualizar, rectificar
          y solicitar la supresión de tu información contactando a los canales
          oficiales de soporte.
        </p>
      </section>
    </div>
  );
}