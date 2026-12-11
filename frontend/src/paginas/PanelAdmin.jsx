import { useState, useEffect } from 'react';

const API_URL = (
  import.meta.env.VITE_API_URL || 'https://motos-lora.onrender.com'
).replace(/\/+$/, '');

const LIMITES_USUARIO = {
  nombres: 30,
  apellidos: 30,
  numeroDocumento: 12,
  telefono: 15,
  ciudad: 30,
  correo: 40,
  contrasena: 50,
};

const LIMITES_MOTO = {
  nombre: 60,
  marca: 35,
  imagen: 120,
};

const FORM_NUEVO_USUARIO = {
  nombres: '',
  apellidos: '',
  tipoDocumento: 'CC',
  numeroDocumento: '',
  telefono: '',
  ciudad: 'Medellín',
  correo: '',
  contrasena: '',
  rol: 'cliente',
  activo: true,
};

const FORM_MOTO_VACIO = {
  nombre: '',
  marca: '',
  precio: '',
  stock: '1',
  estado: 'Disponible',
  imagen: '',
};

function validarCampoNuevoUsuario(campo, valor) {
  const texto = typeof valor === 'string' ? valor.trim() : valor;

  switch (campo) {
    case 'nombres':
      if (!texto) return 'Los nombres son obligatorios.';
      if (texto.length < 2) return 'Mínimo 2 caracteres.';
      if (texto.length > LIMITES_USUARIO.nombres) {
        return `Máximo ${LIMITES_USUARIO.nombres} caracteres.`;
      }
      if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(texto)) {
        return 'Solo se permiten letras y espacios.';
      }
      return '';

    case 'apellidos':
      if (!texto) return 'Los apellidos son obligatorios.';
      if (texto.length < 2) return 'Mínimo 2 caracteres.';
      if (texto.length > LIMITES_USUARIO.apellidos) {
        return `Máximo ${LIMITES_USUARIO.apellidos} caracteres.`;
      }
      if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(texto)) {
        return 'Solo se permiten letras y espacios.';
      }
      return '';

    case 'numeroDocumento':
      if (!texto) return 'El documento es obligatorio.';
      if (texto.length > LIMITES_USUARIO.numeroDocumento) {
        return `Máximo ${LIMITES_USUARIO.numeroDocumento} caracteres.`;
      }
      if (!/^\d{6,12}$/.test(texto)) {
        return 'Debe contener entre 6 y 12 números.';
      }
      return '';

    case 'telefono':
      if (!texto) return 'El teléfono es obligatorio.';
      if (texto.length > LIMITES_USUARIO.telefono) {
        return `Máximo ${LIMITES_USUARIO.telefono} caracteres.`;
      }
      if (!/^\d{7,15}$/.test(texto)) {
        return 'Debe contener entre 7 y 15 números.';
      }
      return '';

    case 'ciudad':
      if (!texto) return 'La ciudad es obligatoria.';
      if (texto.length < 2) return 'Ingresa una ciudad válida.';
      if (texto.length > LIMITES_USUARIO.ciudad) {
        return `Máximo ${LIMITES_USUARIO.ciudad} caracteres.`;
      }
      return '';

    case 'correo':
      if (!texto) return 'El correo es obligatorio.';
      if (texto.length > LIMITES_USUARIO.correo) {
        return `Máximo ${LIMITES_USUARIO.correo} caracteres.`;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(texto)) {
        return 'Formato de correo inválido (ej: usuario@dominio.com).';
      }
      return '';

    case 'contrasena':
      if (!valor) return 'La contraseña es obligatoria.';
      if (/\s/.test(valor)) return 'No puede contener espacios en blanco.';
      if (valor.length < 8) return 'Debe tener al menos 8 caracteres.';
      if (valor.length > LIMITES_USUARIO.contrasena) {
        return `Máximo ${LIMITES_USUARIO.contrasena} caracteres.`;
      }
      if (!/[A-Z]/.test(valor)) {
        return 'Incluye al menos una letra mayúscula.';
      }
      if (!/[a-z]/.test(valor)) {
        return 'Incluye al menos una letra minúscula.';
      }
      if (!/\d/.test(valor)) {
        return 'Incluye al menos un número.';
      }
      if (!/[^A-Za-z0-9]/.test(valor)) {
        return 'Incluye al menos un símbolo (ej: @, #, $, !, *).';
      }
      return '';

    default:
      return '';
  }
}

function validarCampoMoto(campo, valor) {
  const texto = typeof valor === 'string' ? valor.trim() : valor;

  switch (campo) {
    case 'nombre':
      if (!texto) return 'El nombre de la moto es obligatorio.';
      if (texto.length < 2) return 'Mínimo 2 caracteres.';
      if (texto.length > LIMITES_MOTO.nombre) {
        return `Máximo ${LIMITES_MOTO.nombre} caracteres.`;
      }
      return '';

    case 'marca':
      if (!texto) return 'La marca es obligatoria.';
      if (texto.length < 2) return 'Mínimo 2 caracteres.';
      if (texto.length > LIMITES_MOTO.marca) {
        return `Máximo ${LIMITES_MOTO.marca} caracteres.`;
      }
      return '';

    case 'precio': {
      const num = Number(valor);
      if (valor === '' || Number.isNaN(num) || num <= 0) {
        return 'Ingresa un precio mayor a 0.';
      }
      return '';
    }

    case 'stock': {
      const stockNum = Number(valor);
      if (valor === '' || Number.isNaN(stockNum) || stockNum < 0) {
        return 'El stock no puede ser negativo.';
      }
      return '';
    }

    default:
      return '';
  }
}

function ContadorCampo({ actual, maximo }) {
  if (!maximo) return null;
  const longitud = String(actual || '').length;
  const alLimite = longitud >= maximo;

  return (
    <div className="d-flex justify-content-end mt-1">
      <small
        className={alLimite ? 'text-danger fw-semibold' : 'text-muted'}
        style={{ fontSize: '0.75rem' }}
      >
        {longitud}/{maximo}
      </small>
    </div>
  );
}

function evaluarSeguridadContrasena(valor = '') {
  const reglas = [
    { id: 'len', texto: 'Mínimo 8 caracteres', cumple: valor.length >= 8 },
    { id: 'may', texto: 'Una letra mayúscula (A-Z)', cumple: /[A-Z]/.test(valor) },
    { id: 'min', texto: 'Una letra minúscula (a-z)', cumple: /[a-z]/.test(valor) },
    { id: 'num', texto: 'Un número (0-9)', cumple: /\d/.test(valor) },
    {
      id: 'esp',
      texto: 'Un símbolo (@, #, $, !, *)',
      cumple: /[^A-Za-z0-9]/.test(valor),
    },
  ];

  const puntaje = reglas.filter((r) => r.cumple).length;
  const niveles = [
    { etiqueta: 'Muy débil', color: 'bg-danger', textoColor: 'text-danger', ancho: '20%' },
    { etiqueta: 'Débil', color: 'bg-danger', textoColor: 'text-danger', ancho: '40%' },
    { etiqueta: 'Regular', color: 'bg-warning', textoColor: 'text-warning', ancho: '60%' },
    { etiqueta: 'Buena', color: 'bg-info', textoColor: 'text-info', ancho: '80%' },
    { etiqueta: 'Fuerte', color: 'bg-success', textoColor: 'text-success', ancho: '100%' },
  ];

  const nivel = puntaje === 0 ? niveles[0] : niveles[puntaje - 1];
  return { reglas, puntaje, nivel };
}

function generarContrasenaSegura(longitud = 12) {
  const mayus = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const minus = 'abcdefghijkmnopqrstuvwxyz';
  const nums = '23456789';
  const simbs = '@#$!%*?&._-';
  const todos = mayus + minus + nums + simbs;

  const obligatorios = [
    mayus[Math.floor(Math.random() * mayus.length)],
    minus[Math.floor(Math.random() * minus.length)],
    nums[Math.floor(Math.random() * nums.length)],
    simbs[Math.floor(Math.random() * simbs.length)],
  ];

  const restantes = Array.from({ length: longitud - obligatorios.length }, () =>
    todos[Math.floor(Math.random() * todos.length)]
  );

  return [...obligatorios, ...restantes]
    .sort(() => Math.random() - 0.5)
    .join('');
}

export default function PanelAdmin({ usuario, setVista, cerrarSesion }) {
  const [seccion, setSeccion] = useState('ventas');

  const [pedidos, setPedidos] = useState([]);
  const [cargandoPedidos, setCargandoPedidos] = useState(true);
  const [busquedaPedido, setBusquedaPedido] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');

  const [motos, setMotos] = useState([]);
  const [cargandoMotos, setCargandoMotos] = useState(true);
  const [busquedaMoto, setBusquedaMoto] = useState('');
  const [mostrarModalMoto, setMostrarModalMoto] = useState(false);
  const [motoEditandoId, setMotoEditandoId] = useState(null);
  const [formMoto, setFormMoto] = useState(FORM_MOTO_VACIO);
  const [erroresMoto, setErroresMoto] = useState({});
  const [tocadosMoto, setTocadosMoto] = useState({});
  const [guardandoMoto, setGuardandoMoto] = useState(false);
  const [errorModalMoto, setErrorModalMoto] = useState('');

  const [usuarios, setUsuarios] = useState([]);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(true);
  const [busquedaUsuario, setBusquedaUsuario] = useState('');
  const [filtroRol, setFiltroRol] = useState('Todos');

  const [mostrarModalUsuario, setMostrarModalUsuario] = useState(false);
  const [nuevoUsuario, setNuevoUsuario] = useState(FORM_NUEVO_USUARIO);
  const [erroresUsuario, setErroresUsuario] = useState({});
  const [tocadosUsuario, setTocadosUsuario] = useState({});
  const [guardandoUsuario, setGuardandoUsuario] = useState(false);
  const [errorModalUsuario, setErrorModalUsuario] = useState('');
  const [verContrasena, setVerContrasena] = useState(false);

  const [mensajeOk, setMensajeOk] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const hayModalAbierto = mostrarModalMoto || mostrarModalUsuario;
    document.body.style.overflow = hayModalAbierto ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mostrarModalMoto, mostrarModalUsuario]);

  useEffect(() => {
    let activo = true;

    const cargarTodo = async () => {
      try {
        const respPedidos = await fetch(`${API_URL}/pedidos/empleado`);
        if (respPedidos.ok && activo) {
          const dataPedidos = await respPedidos.json();
          setPedidos(Array.isArray(dataPedidos) ? dataPedidos : []);
        }
      } catch {
        if (activo) {
          setErrorMsg('No se pudieron cargar los pedidos desde el servidor.');
        }
      } finally {
        if (activo) setCargandoPedidos(false);
      }

      try {
        let respMotos = await fetch(`${API_URL}/motos/`);
        if (respMotos.status === 404) {
          respMotos = await fetch(`${API_URL}/productos/`);
        }
        if (respMotos.ok && activo) {
          const dataMotos = await respMotos.json();
          setMotos(Array.isArray(dataMotos) ? dataMotos : []);
        }
      } catch {
        if (activo) setMotos([]);
      } finally {
        if (activo) setCargandoMotos(false);
      }

      try {
        let respUsuarios = await fetch(`${API_URL}/admin/usuarios`);
        if (respUsuarios.status === 404) {
          respUsuarios = await fetch(`${API_URL}/usuarios/`);
        }
        if (respUsuarios.ok && activo) {
          const dataUsuarios = await respUsuarios.json();
          setUsuarios(Array.isArray(dataUsuarios) ? dataUsuarios : []);
        }
      } catch {
        if (activo) setUsuarios([]);
      } finally {
        if (activo) setCargandoUsuarios(false);
      }
    };

    cargarTodo();

    return () => {
      activo = false;
    };
  }, []);

  const formatearPrecio = (valor) =>
    Number(valor || 0).toLocaleString('es-CO');

  const formatearFecha = (fechaIso) => {
    if (!fechaIso) return '-';
    return new Date(fechaIso).toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const ventasValidas = pedidos.filter((p) => {
    const estado = (p.estado || '').toLowerCase();
    const pago = (p.estado_pago || '').toLowerCase();
    return (
      estado !== 'cancelado' &&
      pago !== 'rechazada' &&
      pago !== 'cancelada'
    );
  });

  const totalVentas = ventasValidas.reduce(
    (acc, p) => acc + Number(p.total || 0),
    0
  );

  const pedidosFiltrados = pedidos.filter((p) => {
    const texto = busquedaPedido.trim().toLowerCase();
    const coincideTexto =
      !texto ||
      String(p.pedido_id ?? p.id ?? '').toLowerCase().includes(texto) ||
      (p.cliente_nombre || '').toLowerCase().includes(texto) ||
      (p.cliente_email || '').toLowerCase().includes(texto) ||
      (p.moto_nombre || p.producto_nombre || '').toLowerCase().includes(texto);

    const coincideEstado =
      filtroEstado === 'Todos' ||
      (p.estado || 'Pendiente').toLowerCase() === filtroEstado.toLowerCase();

    return coincideTexto && coincideEstado;
  });

  const motosFiltradas = motos.filter((m) => {
    const texto = busquedaMoto.trim().toLowerCase();
    if (!texto) return true;
    return (
      (m.nombre || '').toLowerCase().includes(texto) ||
      (m.marca || '').toLowerCase().includes(texto) ||
      (m.estado || '').toLowerCase().includes(texto)
    );
  });

  const usuariosFiltrados = usuarios.filter((u) => {
    const texto = busquedaUsuario.trim().toLowerCase();
    const rolActual = (u.rol || 'cliente').toLowerCase();
    const coincideRol =
      filtroRol === 'Todos' || rolActual === filtroRol.toLowerCase();
    const coincideTexto =
      !texto ||
      (u.nombre || '').toLowerCase().includes(texto) ||
      (u.correo || u.email || '').toLowerCase().includes(texto) ||
      (u.numeroDocumento || u.numero_documento || '')
        .toLowerCase()
        .includes(texto) ||
      rolActual.includes(texto);

    return coincideRol && coincideTexto;
  });

  const cambiarEstadoPedido = async (pedidoId, nuevoEstado) => {
    setMensajeOk('');
    setErrorMsg('');
    try {
      const resp = await fetch(`${API_URL}/pedidos/${pedidoId}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: nuevoEstado }),
      });
      if (!resp.ok) {
        setErrorMsg('No se pudo actualizar el estado del pedido.');
        return;
      }
      setPedidos((prev) =>
        prev.map((p) =>
          (p.pedido_id ?? p.id) === pedidoId ? { ...p, estado: nuevoEstado } : p
        )
      );
      setMensajeOk(`Pedido #${pedidoId} actualizado a ${nuevoEstado}.`);
    } catch {
      setErrorMsg('Error de conexión al actualizar el pedido.');
    }
  };

  /* --- ADMINISTRACIÓN DE MOTOS --- */
  const abrirModalNuevaMoto = () => {
    setMotoEditandoId(null);
    setFormMoto(FORM_MOTO_VACIO);
    setErroresMoto({});
    setTocadosMoto({});
    setErrorModalMoto('');
    setMostrarModalMoto(true);
  };

  const abrirModalEditarMoto = (moto) => {
    const id = moto.id ?? moto.moto_id;
    setMotoEditandoId(id);
    setFormMoto({
      nombre: moto.nombre || '',
      marca: moto.marca || '',
      precio: moto.precio !== undefined ? String(moto.precio) : '',
      stock: moto.stock !== undefined ? String(moto.stock) : '1',
      estado: moto.estado || 'Disponible',
      imagen: moto.imagen || '',
    });
    setErroresMoto({});
    setTocadosMoto({});
    setErrorModalMoto('');
    setMostrarModalMoto(true);
  };

  const cerrarModalMoto = () => {
    if (guardandoMoto) return;
    setMostrarModalMoto(false);
    setErrorModalMoto('');
  };

  const actualizarCampoMoto = (campo, valor) => {
    const limite = LIMITES_MOTO[campo];
    const valorAcotado =
      typeof valor === 'string' && limite ? valor.slice(0, limite) : valor;

    setFormMoto((prev) => ({ ...prev, [campo]: valorAcotado }));
    setTocadosMoto((prev) => ({ ...prev, [campo]: true }));

    const msgError = validarCampoMoto(campo, valorAcotado);
    setErroresMoto((prev) => ({ ...prev, [campo]: msgError }));
    if (errorModalMoto) setErrorModalMoto('');
  };

  const marcarTocadoMoto = (campo) => {
    setTocadosMoto((prev) => ({ ...prev, [campo]: true }));
    const msgError = validarCampoMoto(campo, formMoto[campo]);
    setErroresMoto((prev) => ({ ...prev, [campo]: msgError }));
  };

  const claseInputMoto = (campo) => {
    if (!tocadosMoto[campo]) return 'form-control';
    return erroresMoto[campo]
      ? 'form-control is-invalid'
      : 'form-control is-valid';
  };

  const manejarGuardarMoto = async (e) => {
    e.preventDefault();
    setErrorModalMoto('');
    setMensajeOk('');

    const camposValidar = ['nombre', 'marca', 'precio', 'stock'];
    const nuevosTocados = {};
    const nuevosErrores = {};
    let hayErrores = false;

    camposValidar.forEach((campo) => {
      nuevosTocados[campo] = true;
      const err = validarCampoMoto(campo, formMoto[campo]);
      nuevosErrores[campo] = err;
      if (err) hayErrores = true;
    });

    setTocadosMoto((prev) => ({ ...prev, ...nuevosTocados }));
    setErroresMoto(nuevosErrores);

    if (hayErrores) {
      setErrorModalMoto('Por favor corrige los campos marcados en rojo.');
      return;
    }

    const payload = {
      nombre: formMoto.nombre.trim().slice(0, LIMITES_MOTO.nombre),
      marca: formMoto.marca.trim().slice(0, LIMITES_MOTO.marca),
      precio: Number(formMoto.precio),
      stock: Number(formMoto.stock),
      estado: formMoto.estado,
      imagen: formMoto.imagen.trim().slice(0, LIMITES_MOTO.imagen),
    };

    setGuardandoMoto(true);
    try {
      const esEdicion = motoEditandoId !== null && motoEditandoId !== undefined;
      const url = esEdicion
        ? `${API_URL}/motos/${motoEditandoId}`
        : `${API_URL}/motos/`;
      const metodo = esEdicion ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method: metodo,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setErrorModalMoto(
          typeof data.detail === 'string'
            ? data.detail
            : 'No se pudo guardar la motocicleta.'
        );
        return;
      }

      const motoGuardada = data.moto || data;
      if (esEdicion) {
        setMotos((prev) =>
          prev.map((m) =>
            (m.id ?? m.moto_id) === motoEditandoId
              ? { ...m, ...payload, ...motoGuardada }
              : m
          )
        );
        setMensajeOk(`Motocicleta "${payload.nombre}" actualizada.`);
      } else {
        setMotos((prev) => [
          {
            id: motoGuardada.id ?? motoGuardada.moto_id ?? Date.now(),
            ...payload,
            ...motoGuardada,
          },
          ...prev,
        ]);
        setMensajeOk(`Motocicleta "${payload.nombre}" agregada.`);
      }

      setMostrarModalMoto(false);
    } catch {
      setErrorModalMoto('Error de conexión con el servidor.');
    } finally {
      setGuardandoMoto(false);
    }
  };

  const eliminarMoto = async (moto) => {
    const id = moto.id ?? moto.moto_id;
    setMensajeOk('');
    setErrorMsg('');

    try {
      const resp = await fetch(`${API_URL}/motos/${id}`, {
        method: 'DELETE',
      });
      if (!resp.ok) {
        setErrorMsg('No se pudo eliminar la motocicleta.');
        return;
      }
      setMotos((prev) => prev.filter((m) => (m.id ?? m.moto_id) !== id));
      setMensajeOk(`Motocicleta "${moto.nombre || `#${id}`}" eliminada.`);
    } catch {
      setErrorMsg('Error de conexión al eliminar la motocicleta.');
    }
  };

  /* --- ADMINISTRACIÓN DE USUARIOS --- */
  const cambiarRolUsuario = async (usuarioId, nuevoRol) => {
    setMensajeOk('');
    setErrorMsg('');
    try {
      const resp = await fetch(`${API_URL}/admin/usuarios/${usuarioId}/rol`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rol: nuevoRol }),
      });
      if (!resp.ok) {
        setErrorMsg('No se pudo actualizar el rol del usuario.');
        return;
      }
      setUsuarios((prev) =>
        prev.map((u) =>
          (u.id ?? u.usuario_id) === usuarioId ? { ...u, rol: nuevoRol } : u
        )
      );
      setMensajeOk('Permisos y rol actualizados correctamente.');
    } catch {
      setErrorMsg('Error de conexión al actualizar el rol.');
    }
  };

  const cambiarEstadoUsuario = async (usuarioId, activoActual) => {
    setMensajeOk('');
    setErrorMsg('');
    const nuevoEstado = !activoActual;
    try {
      const resp = await fetch(`${API_URL}/admin/usuarios/${usuarioId}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activo: nuevoEstado }),
      });
      if (!resp.ok) {
        setErrorMsg('No se pudo cambiar el estado del usuario.');
        return;
      }
      setUsuarios((prev) =>
        prev.map((u) =>
          (u.id ?? u.usuario_id) === usuarioId ? { ...u, activo: nuevoEstado } : u
        )
      );
      setMensajeOk('Estado de acceso del usuario actualizado.');
    } catch {
      setErrorMsg('Error de conexión al actualizar el usuario.');
    }
  };

  const eliminarUsuario = async (usr) => {
    const id = usr.id ?? usr.usuario_id;
    setMensajeOk('');
    setErrorMsg('');
    try {
      const resp = await fetch(`${API_URL}/admin/usuarios/${id}`, {
        method: 'DELETE',
      });
      if (!resp.ok) {
        setErrorMsg('No se pudo eliminar el usuario.');
        return;
      }
      setUsuarios((prev) =>
        prev.filter((u) => (u.id ?? u.usuario_id) !== id)
      );
      setMensajeOk(`Usuario "${usr.nombre || usr.correo}" eliminado.`);
    } catch {
      setErrorMsg('Error de conexión al eliminar el usuario.');
    }
  };

  const abrirModalUsuario = () => {
    setNuevoUsuario(FORM_NUEVO_USUARIO);
    setErroresUsuario({});
    setTocadosUsuario({});
    setErrorModalUsuario('');
    setVerContrasena(false);
    setMostrarModalUsuario(true);
  };

  const cerrarModalUsuario = () => {
    if (guardandoUsuario) return;
    setMostrarModalUsuario(false);
    setErrorModalUsuario('');
    setVerContrasena(false);
  };

  const actualizarCampoModal = (campo, valor) => {
    const limite = LIMITES_USUARIO[campo];
    const valorAcotado =
      typeof valor === 'string' && limite ? valor.slice(0, limite) : valor;

    setNuevoUsuario((prev) => ({ ...prev, [campo]: valorAcotado }));
    setTocadosUsuario((prev) => ({ ...prev, [campo]: true }));

    const msgError = validarCampoNuevoUsuario(campo, valorAcotado);
    setErroresUsuario((prev) => ({ ...prev, [campo]: msgError }));
    if (errorModalUsuario) setErrorModalUsuario('');
  };

  const marcarTocadoModal = (campo) => {
    setTocadosUsuario((prev) => ({ ...prev, [campo]: true }));
    const msgError = validarCampoNuevoUsuario(campo, nuevoUsuario[campo]);
    setErroresUsuario((prev) => ({ ...prev, [campo]: msgError }));
  };

  const claseInputModal = (campo) => {
    if (!tocadosUsuario[campo]) return 'form-control';
    return erroresUsuario[campo]
      ? 'form-control is-invalid'
      : 'form-control is-valid';
  };

  const manejarCrearUsuario = async (e) => {
    e.preventDefault();
    setErrorModalUsuario('');
    setMensajeOk('');

    const camposAValidar = [
      'nombres',
      'apellidos',
      'numeroDocumento',
      'telefono',
      'ciudad',
      'correo',
      'contrasena',
    ];

    const nuevosTocados = {};
    const nuevosErrores = {};
    let hayErrores = false;

    camposAValidar.forEach((campo) => {
      nuevosTocados[campo] = true;
      const err = validarCampoNuevoUsuario(campo, nuevoUsuario[campo]);
      nuevosErrores[campo] = err;
      if (err) hayErrores = true;
    });

    setTocadosUsuario((prev) => ({ ...prev, ...nuevosTocados }));
    setErroresUsuario(nuevosErrores);

    if (hayErrores) {
      setErrorModalUsuario('Por favor corrige los campos marcados en rojo.');
      return;
    }

    setGuardandoUsuario(true);
    try {
      const nombresLimpios = nuevoUsuario.nombres
        .trim()
        .slice(0, LIMITES_USUARIO.nombres);
      const apellidosLimpios = nuevoUsuario.apellidos
        .trim()
        .slice(0, LIMITES_USUARIO.apellidos);
      const nombreCompleto = `${nombresLimpios} ${apellidosLimpios}`
        .trim()
        .slice(0, 150);

      const payload = {
        nombres: nombresLimpios,
        apellidos: apellidosLimpios,
        nombre: nombreCompleto,
        tipoDocumento: nuevoUsuario.tipoDocumento,
        tipo_documento: nuevoUsuario.tipoDocumento,
        numeroDocumento: nuevoUsuario.numeroDocumento
          .trim()
          .slice(0, LIMITES_USUARIO.numeroDocumento),
        numero_documento: nuevoUsuario.numeroDocumento
          .trim()
          .slice(0, LIMITES_USUARIO.numeroDocumento),
        telefono: nuevoUsuario.telefono
          .trim()
          .slice(0, LIMITES_USUARIO.telefono),
        ciudad: nuevoUsuario.ciudad.trim().slice(0, LIMITES_USUARIO.ciudad),
        correo: nuevoUsuario.correo
          .trim()
          .toLowerCase()
          .slice(0, LIMITES_USUARIO.correo),
        contrasena: nuevoUsuario.contrasena.slice(0, LIMITES_USUARIO.contrasena),
        password: nuevoUsuario.contrasena.slice(0, LIMITES_USUARIO.contrasena),
        rol: nuevoUsuario.rol,
        activo: nuevoUsuario.activo,
      };

      let resp = await fetch(`${API_URL}/admin/usuarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (resp.status === 404 || resp.status === 405) {
        resp = await fetch(`${API_URL}/auth/registro`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        setErrorModalUsuario(
          typeof data.detail === 'string'
            ? data.detail
            : Array.isArray(data.detail)
              ? data.detail.map((d) => d.msg).join(', ')
              : 'No se pudo crear el usuario.'
        );
        return;
      }

      const creado = data.usuario || data;
      setUsuarios((prev) => [
        {
          id: creado.id ?? creado.usuario_id ?? Date.now(),
          nombre: creado.nombre || nombreCompleto,
          correo: creado.correo || payload.correo,
          telefono: creado.telefono || payload.telefono,
          ciudad: creado.ciudad || payload.ciudad,
          rol: creado.rol || payload.rol,
          activo: creado.activo !== undefined ? creado.activo : payload.activo,
        },
        ...prev,
      ]);

      setMostrarModalUsuario(false);
      setNuevoUsuario(FORM_NUEVO_USUARIO);
      setTocadosUsuario({});
      setErroresUsuario({});
      setVerContrasena(false);
      setMensajeOk(`Usuario "${nombreCompleto}" creado correctamente.`);
    } catch {
      setErrorModalUsuario('Error de conexión con el servidor.');
    } finally {
      setGuardandoUsuario(false);
    }
  };

  return (
    <div className="bg-light text-dark min-vh-100">
      <div className="d-flex flex-column flex-lg-row align-items-lg-start min-vh-100">
        <aside
          className="d-flex flex-column flex-shrink-0 p-3 bg-dark text-white shadow"
          style={{
            width: '100%',
            maxWidth: '260px',
            position: 'sticky',
            top: 0,
            minHeight: '100vh',
            overflowY: 'auto',
          }}
        >
          <button
            type="button"
            onClick={() => setVista('inicio')}
            className="btn btn-link text-start text-danger fs-4 fw-bold text-decoration-none p-0 mb-3"
          >
            <i className="bi bi-shield-lock"></i> Admin Lora
          </button>

          <hr className="text-secondary" />

          <ul className="nav nav-pills flex-column mb-auto gap-1">
            <li className="nav-item">
              <button
                type="button"
                onClick={() => setSeccion('ventas')}
                className={`nav-link text-white w-100 text-start ${
                  seccion === 'ventas' ? 'active bg-danger' : ''
                }`}
              >
                <i className="bi bi-cash-stack me-2"></i> Ventas
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                onClick={() => setSeccion('pedidos')}
                className={`nav-link text-white w-100 text-start ${
                  seccion === 'pedidos' ? 'active bg-danger' : ''
                }`}
              >
                <i className="bi bi-box-seam me-2"></i> Pedidos
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                onClick={() => setSeccion('motos')}
                className={`nav-link text-white w-100 text-start ${
                  seccion === 'motos' ? 'active bg-danger' : ''
                }`}
              >
                <i className="bi bi-bicycle me-2"></i> Administración de Motos
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                onClick={() => setSeccion('usuarios')}
                className={`nav-link text-white w-100 text-start ${
                  seccion === 'usuarios' ? 'active bg-danger' : ''
                }`}
              >
                <i className="bi bi-people-gear me-2"></i> Administración de
                Usuarios
              </button>
            </li>
            <li className="nav-item">
              <button
                type="button"
                onClick={() => setVista('inicio')}
                className="nav-link text-white w-100 text-start"
              >
                <i className="bi bi-house-door me-2"></i> Ir a la Tienda
              </button>
            </li>
          </ul>

          <hr className="text-secondary" />

          <div className="d-flex flex-column gap-2">
            <div className="d-flex align-items-center text-light">
              <i className="bi bi-person-check-fill fs-4 me-2 text-warning"></i>
              <strong className="text-truncate">
                {usuario?.nombre || usuario?.correo || 'Administrador'}
              </strong>
            </div>
            {cerrarSesion && (
              <button
                type="button"
                onClick={cerrarSesion}
                className="btn btn-outline-danger btn-sm text-start"
              >
                <i className="bi bi-box-arrow-right me-2"></i> Cerrar Sesión
              </button>
            )}
          </div>
        </aside>

        <main className="flex-grow-1 p-4">
          <div className="container-fluid">
            {mensajeOk && (
              <div className="alert alert-success alert-dismissible fade show">
                {mensajeOk}
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setMensajeOk('')}
                ></button>
              </div>
            )}

            {errorMsg && (
              <div className="alert alert-danger alert-dismissible fade show">
                {errorMsg}
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setErrorMsg('')}
                ></button>
              </div>
            )}

            {/* VENTAS */}
            {seccion === 'ventas' && (
              <>
                <h2 className="fw-bold mb-4">
                  <i className="bi bi-cash-stack text-danger"></i> Ventas
                </h2>

                <div className="row g-3 mb-4">
                  <div className="col-md-6">
                    <div className="card border-0 shadow-sm rounded-4 p-3">
                      <div className="text-muted small">Total en Ventas</div>
                      <div className="fs-3 fw-bold text-success">
                        ${formatearPrecio(totalVentas)}
                      </div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="card border-0 shadow-sm rounded-4 p-3">
                      <div className="text-muted small">Ventas Confirmadas</div>
                      <div className="fs-3 fw-bold text-dark">
                        {ventasValidas.length}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-dark">
                        <tr>
                          <th>Pedido</th>
                          <th>Cliente</th>
                          <th>Producto</th>
                          <th>Fecha</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cargandoPedidos ? (
                          <tr>
                            <td colSpan="5" className="text-center py-4">
                              Cargando ventas...
                            </td>
                          </tr>
                        ) : ventasValidas.length > 0 ? (
                          ventasValidas.map((p) => {
                            const pid = p.pedido_id ?? p.id;
                            return (
                              <tr key={pid}>
                                <td className="fw-bold">#{pid}</td>
                                <td>{p.cliente_nombre || p.cliente_email}</td>
                                <td>{p.moto_nombre || p.producto_nombre}</td>
                                <td className="text-muted small">
                                  {formatearFecha(p.fecha)}
                                </td>
                                <td className="fw-bold text-success">
                                  ${formatearPrecio(p.total)}
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr>
                            <td colSpan="5" className="text-center py-4">
                              No hay ventas registradas.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* PEDIDOS */}
            {seccion === 'pedidos' && (
              <>
                <h2 className="fw-bold mb-4">
                  <i className="bi bi-box-seam text-danger"></i> Pedidos
                </h2>

                <div className="card border-0 shadow-sm rounded-4 p-3 mb-3">
                  <div className="row g-2">
                    <div className="col-md-8">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Buscar por Nº pedido, cliente o producto..."
                        value={busquedaPedido}
                        onChange={(e) => setBusquedaPedido(e.target.value)}
                      />
                    </div>
                    <div className="col-md-4">
                      <select
                        className="form-select form-select-sm"
                        value={filtroEstado}
                        onChange={(e) => setFiltroEstado(e.target.value)}
                      >
                        <option value="Todos">Todos los estados</option>
                        <option value="Pendiente">Pendiente</option>
                        <option value="Aprobado">Aprobado</option>
                        <option value="Entregado">Entregado</option>
                        <option value="Cancelado">Cancelado</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-dark">
                        <tr>
                          <th>Nº</th>
                          <th>Cliente</th>
                          <th>Producto</th>
                          <th>Fecha</th>
                          <th>Total</th>
                          <th>Estado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cargandoPedidos ? (
                          <tr>
                            <td colSpan="6" className="text-center py-4">
                              Cargando pedidos...
                            </td>
                          </tr>
                        ) : pedidosFiltrados.length > 0 ? (
                          pedidosFiltrados.map((p) => {
                            const pid = p.pedido_id ?? p.id;
                            return (
                              <tr key={pid}>
                                <td className="fw-bold">#{pid}</td>
                                <td>
                                  <div className="fw-semibold">
                                    {p.cliente_nombre || 'Cliente'}
                                  </div>
                                  <div className="text-muted small">
                                    {p.cliente_email || '-'}
                                  </div>
                                </td>
                                <td>{p.moto_nombre || p.producto_nombre}</td>
                                <td className="text-muted small">
                                  {formatearFecha(p.fecha)}
                                </td>
                                <td className="fw-bold text-success">
                                  ${formatearPrecio(p.total)}
                                </td>
                                <td>
                                  <select
                                    className="form-select form-select-sm"
                                    style={{ width: '135px' }}
                                    value={p.estado || 'Pendiente'}
                                    onChange={(e) =>
                                      cambiarEstadoPedido(pid, e.target.value)
                                    }
                                  >
                                    <option value="Pendiente">Pendiente</option>
                                    <option value="Aprobado">Aprobado</option>
                                    <option value="Entregado">Entregado</option>
                                    <option value="Cancelado">Cancelado</option>
                                  </select>
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr>
                            <td colSpan="6" className="text-center py-4">
                              No se encontraron pedidos.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* ADMINISTRACIÓN DE MOTOS */}
            {seccion === 'motos' && (
              <>
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                  <h2 className="fw-bold mb-0">
                    <i className="bi bi-bicycle text-danger"></i> Administración
                    de Motos
                  </h2>
                  <button
                    type="button"
                    className="btn btn-danger fw-semibold"
                    onClick={abrirModalNuevaMoto}
                  >
                    <i className="bi bi-plus-circle-fill me-2"></i>
                    Agregar moto
                  </button>
                </div>

                <div className="card border-0 shadow-sm rounded-4 p-3 mb-3">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Buscar moto por nombre, marca o estado..."
                    value={busquedaMoto}
                    onChange={(e) => setBusquedaMoto(e.target.value)}
                  />
                </div>

                <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-dark">
                        <tr>
                          <th>ID</th>
                          <th>Modelo</th>
                          <th>Marca</th>
                          <th>Precio</th>
                          <th>Stock</th>
                          <th>Estado</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cargandoMotos ? (
                          <tr>
                            <td colSpan="7" className="text-center py-4">
                              Cargando motocicletas...
                            </td>
                          </tr>
                        ) : motosFiltradas.length > 0 ? (
                          motosFiltradas.map((m) => {
                            const mid = m.id ?? m.moto_id;
                            return (
                              <tr key={mid}>
                                <td className="fw-bold">#{mid}</td>
                                <td className="fw-semibold">
                                  {m.nombre || 'Sin nombre'}
                                </td>
                                <td>{m.marca || '-'}</td>
                                <td className="fw-bold text-success">
                                  ${formatearPrecio(m.precio)}
                                </td>
                                <td>{m.stock ?? 0}</td>
                                <td>
                                  <span
                                    className={`badge ${
                                      Number(m.stock ?? 0) > 0 &&
                                      (m.estado || 'Disponible') !== 'Agotado'
                                        ? 'bg-success'
                                        : 'bg-secondary'
                                    }`}
                                  >
                                    {m.estado || 'Disponible'}
                                  </span>
                                </td>
                                <td>
                                  <div className="d-flex gap-2">
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-outline-dark"
                                      onClick={() => abrirModalEditarMoto(m)}
                                    >
                                      Editar
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-outline-danger"
                                      onClick={() => eliminarMoto(m)}
                                    >
                                      Eliminar
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr>
                            <td colSpan="7" className="text-center py-4">
                              No hay motocicletas registradas.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* ADMINISTRACIÓN DE USUARIOS */}
            {seccion === 'usuarios' && (
              <>
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                  <h2 className="fw-bold mb-0">
                    <i className="bi bi-people-gear text-danger"></i>{' '}
                    Administración de Usuarios
                  </h2>
                  <button
                    type="button"
                    className="btn btn-danger fw-semibold"
                    onClick={abrirModalUsuario}
                  >
                    <i className="bi bi-person-plus-fill me-2"></i>
                    Agregar usuario
                  </button>
                </div>

                <div className="card border-0 shadow-sm rounded-4 p-3 mb-3">
                  <div className="row g-2">
                    <div className="col-md-8">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Buscar por nombre, correo, documento o rol..."
                        value={busquedaUsuario}
                        onChange={(e) => setBusquedaUsuario(e.target.value)}
                      />
                    </div>
                    <div className="col-md-4">
                      <select
                        className="form-select form-select-sm"
                        value={filtroRol}
                        onChange={(e) => setFiltroRol(e.target.value)}
                      >
                        <option value="Todos">Todos los roles</option>
                        <option value="admin">admin</option>
                        <option value="empleado">empleado</option>
                        <option value="cliente">cliente</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                  <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                      <thead className="table-dark">
                        <tr>
                          <th>Usuario</th>
                          <th>Correo</th>
                          <th>Teléfono / Ciudad</th>
                          <th>Rol</th>
                          <th>Estado</th>
                          <th>Acciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cargandoUsuarios ? (
                          <tr>
                            <td colSpan="6" className="text-center py-4">
                              Cargando usuarios...
                            </td>
                          </tr>
                        ) : usuariosFiltrados.length > 0 ? (
                          usuariosFiltrados.map((u) => {
                            const id = u.id ?? u.usuario_id;
                            const activo = u.activo !== false;
                            return (
                              <tr key={id}>
                                <td className="fw-semibold">
                                  {u.nombre || 'Usuario'}
                                </td>
                                <td>{u.correo || u.email || '-'}</td>
                                <td className="small text-muted">
                                  {u.telefono || '-'}
                                  {u.ciudad ? ` · ${u.ciudad}` : ''}
                                </td>
                                <td>
                                  <select
                                    className="form-select form-select-sm"
                                    style={{ width: '135px' }}
                                    value={u.rol || 'cliente'}
                                    onChange={(e) =>
                                      cambiarRolUsuario(id, e.target.value)
                                    }
                                  >
                                    <option value="admin">admin</option>
                                    <option value="empleado">empleado</option>
                                    <option value="cliente">cliente</option>
                                  </select>
                                </td>
                                <td>
                                  <span
                                    className={`badge ${
                                      activo ? 'bg-success' : 'bg-danger'
                                    }`}
                                  >
                                    {activo ? 'Activo' : 'Bloqueado'}
                                  </span>
                                </td>
                                <td>
                                  <div className="d-flex gap-2">
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-outline-dark"
                                      onClick={() =>
                                        cambiarEstadoUsuario(id, activo)
                                      }
                                    >
                                      {activo ? 'Bloquear' : 'Activar'}
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-outline-danger"
                                      onClick={() => eliminarUsuario(u)}
                                    >
                                      Eliminar
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr>
                            <td colSpan="6" className="text-center py-4">
                              No hay usuarios disponibles.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
      </div>

      {/* MODAL AGREGAR / EDITAR MOTO */}
      {mostrarModalMoto && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
        >
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header bg-dark text-white px-4 py-3">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-bicycle text-danger me-2"></i>
                  {motoEditandoId ? 'Editar motocicleta' : 'Agregar motocicleta'}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={cerrarModalMoto}
                ></button>
              </div>

              <form
                onSubmit={manejarGuardarMoto}
                noValidate
                className="d-flex flex-column overflow-hidden"
              >
                <div className="modal-body p-4" style={{ overflowY: 'auto' }}>
                  {errorModalMoto && (
                    <div className="alert alert-danger py-2" role="alert">
                      {errorModalMoto}
                    </div>
                  )}

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Modelo</label>
                      <input
                        type="text"
                        className={claseInputMoto('nombre')}
                        value={formMoto.nombre}
                        maxLength={LIMITES_MOTO.nombre}
                        onChange={(e) =>
                          actualizarCampoMoto('nombre', e.target.value)
                        }
                        onBlur={() => marcarTocadoMoto('nombre')}
                        placeholder="Ej: Dominar 400"
                      />
                      <ContadorCampo
                        actual={formMoto.nombre}
                        maximo={LIMITES_MOTO.nombre}
                      />
                      {tocadosMoto.nombre && erroresMoto.nombre && (
                        <div className="invalid-feedback d-block">
                          {erroresMoto.nombre}
                        </div>
                      )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Marca</label>
                      <input
                        type="text"
                        className={claseInputMoto('marca')}
                        value={formMoto.marca}
                        maxLength={LIMITES_MOTO.marca}
                        onChange={(e) =>
                          actualizarCampoMoto('marca', e.target.value)
                        }
                        onBlur={() => marcarTocadoMoto('marca')}
                        placeholder="Ej: Bajaj"
                      />
                      <ContadorCampo
                        actual={formMoto.marca}
                        maximo={LIMITES_MOTO.marca}
                      />
                      {tocadosMoto.marca && erroresMoto.marca && (
                        <div className="invalid-feedback d-block">
                          {erroresMoto.marca}
                        </div>
                      )}
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold">
                        Precio (COP)
                      </label>
                      <input
                        type="number"
                        min="1"
                        className={claseInputMoto('precio')}
                        value={formMoto.precio}
                        onChange={(e) =>
                          actualizarCampoMoto('precio', e.target.value)
                        }
                        onBlur={() => marcarTocadoMoto('precio')}
                        placeholder="Ej: 18500000"
                      />
                      {tocadosMoto.precio && erroresMoto.precio && (
                        <div className="invalid-feedback d-block">
                          {erroresMoto.precio}
                        </div>
                      )}
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold">Stock</label>
                      <input
                        type="number"
                        min="0"
                        className={claseInputMoto('stock')}
                        value={formMoto.stock}
                        onChange={(e) =>
                          actualizarCampoMoto('stock', e.target.value)
                        }
                        onBlur={() => marcarTocadoMoto('stock')}
                        placeholder="Ej: 5"
                      />
                      {tocadosMoto.stock && erroresMoto.stock && (
                        <div className="invalid-feedback d-block">
                          {erroresMoto.stock}
                        </div>
                      )}
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold">Estado</label>
                      <select
                        className="form-select"
                        value={formMoto.estado}
                        onChange={(e) =>
                          actualizarCampoMoto('estado', e.target.value)
                        }
                      >
                        <option value="Disponible">Disponible</option>
                        <option value="Agotado">Agotado</option>
                      </select>
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold">
                        URL o archivo de imagen
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        value={formMoto.imagen}
                        maxLength={LIMITES_MOTO.imagen}
                        onChange={(e) =>
                          actualizarCampoMoto('imagen', e.target.value)
                        }
                        placeholder="Ej: moto1.png o https://..."
                      />
                      <ContadorCampo
                        actual={formMoto.imagen}
                        maximo={LIMITES_MOTO.imagen}
                      />
                    </div>
                  </div>
                </div>

                <div className="modal-footer px-4 py-3">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={cerrarModalMoto}
                    disabled={guardandoMoto}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="btn btn-danger fw-semibold"
                    disabled={guardandoMoto}
                  >
                    {guardandoMoto ? 'Guardando...' : 'Guardar motocicleta'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL AGREGAR USUARIO */}
      {mostrarModalUsuario && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          role="dialog"
          aria-modal="true"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.55)' }}
        >
          <div className="modal-dialog modal-lg modal-dialog-scrollable">
            <div className="modal-content rounded-4 border-0 shadow">
              <div className="modal-header bg-dark text-white px-4 py-3">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-person-plus-fill text-danger me-2"></i>
                  Agregar usuario
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Cerrar"
                  onClick={cerrarModalUsuario}
                ></button>
              </div>

              <form
                onSubmit={manejarCrearUsuario}
                noValidate
                className="d-flex flex-column overflow-hidden"
              >
                <div className="modal-body p-4" style={{ overflowY: 'auto' }}>
                  {errorModalUsuario && (
                    <div className="alert alert-danger py-2" role="alert">
                      {errorModalUsuario}
                    </div>
                  )}

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Nombres</label>
                      <input
                        type="text"
                        className={claseInputModal('nombres')}
                        value={nuevoUsuario.nombres}
                        maxLength={LIMITES_USUARIO.nombres}
                        onChange={(e) =>
                          actualizarCampoModal('nombres', e.target.value)
                        }
                        onBlur={() => marcarTocadoModal('nombres')}
                        placeholder="Nombres del usuario"
                      />
                      <ContadorCampo
                        actual={nuevoUsuario.nombres}
                        maximo={LIMITES_USUARIO.nombres}
                      />
                      {tocadosUsuario.nombres && erroresUsuario.nombres && (
                        <div className="invalid-feedback d-block">
                          {erroresUsuario.nombres}
                        </div>
                      )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Apellidos</label>
                      <input
                        type="text"
                        className={claseInputModal('apellidos')}
                        value={nuevoUsuario.apellidos}
                        maxLength={LIMITES_USUARIO.apellidos}
                        onChange={(e) =>
                          actualizarCampoModal('apellidos', e.target.value)
                        }
                        onBlur={() => marcarTocadoModal('apellidos')}
                        placeholder="Apellidos del usuario"
                      />
                      <ContadorCampo
                        actual={nuevoUsuario.apellidos}
                        maximo={LIMITES_USUARIO.apellidos}
                      />
                      {tocadosUsuario.apellidos &&
                        erroresUsuario.apellidos && (
                          <div className="invalid-feedback d-block">
                            {erroresUsuario.apellidos}
                          </div>
                        )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Tipo de documento
                      </label>
                      <select
                        className="form-select"
                        value={nuevoUsuario.tipoDocumento}
                        onChange={(e) =>
                          actualizarCampoModal('tipoDocumento', e.target.value)
                        }
                      >
                        <option value="CC">Cédula de Ciudadanía (CC)</option>
                        <option value="TI">Tarjeta de Identidad (TI)</option>
                        <option value="CE">Cédula de Extranjería (CE)</option>
                        <option value="PAS">Pasaporte</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Número de documento
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        className={claseInputModal('numeroDocumento')}
                        value={nuevoUsuario.numeroDocumento}
                        maxLength={LIMITES_USUARIO.numeroDocumento}
                        onChange={(e) =>
                          actualizarCampoModal(
                            'numeroDocumento',
                            e.target.value.replace(/\D/g, '')
                          )
                        }
                        onBlur={() => marcarTocadoModal('numeroDocumento')}
                        placeholder="Ej: 1020304050"
                      />
                      <ContadorCampo
                        actual={nuevoUsuario.numeroDocumento}
                        maximo={LIMITES_USUARIO.numeroDocumento}
                      />
                      {tocadosUsuario.numeroDocumento &&
                        erroresUsuario.numeroDocumento && (
                          <div className="invalid-feedback d-block">
                            {erroresUsuario.numeroDocumento}
                          </div>
                        )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Teléfono</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        className={claseInputModal('telefono')}
                        value={nuevoUsuario.telefono}
                        maxLength={LIMITES_USUARIO.telefono}
                        onChange={(e) =>
                          actualizarCampoModal(
                            'telefono',
                            e.target.value.replace(/\D/g, '')
                          )
                        }
                        onBlur={() => marcarTocadoModal('telefono')}
                        placeholder="Ej: 3001234567"
                      />
                      <ContadorCampo
                        actual={nuevoUsuario.telefono}
                        maximo={LIMITES_USUARIO.telefono}
                      />
                      {tocadosUsuario.telefono &&
                        erroresUsuario.telefono && (
                          <div className="invalid-feedback d-block">
                            {erroresUsuario.telefono}
                          </div>
                        )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Ciudad</label>
                      <input
                        type="text"
                        className={claseInputModal('ciudad')}
                        value={nuevoUsuario.ciudad}
                        maxLength={LIMITES_USUARIO.ciudad}
                        onChange={(e) =>
                          actualizarCampoModal('ciudad', e.target.value)
                        }
                        onBlur={() => marcarTocadoModal('ciudad')}
                        placeholder="Medellín"
                      />
                      <ContadorCampo
                        actual={nuevoUsuario.ciudad}
                        maximo={LIMITES_USUARIO.ciudad}
                      />
                      {tocadosUsuario.ciudad && erroresUsuario.ciudad && (
                        <div className="invalid-feedback d-block">
                          {erroresUsuario.ciudad}
                        </div>
                      )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Correo electrónico
                      </label>
                      <input
                        type="email"
                        className={claseInputModal('correo')}
                        value={nuevoUsuario.correo}
                        maxLength={LIMITES_USUARIO.correo}
                        onChange={(e) =>
                          actualizarCampoModal('correo', e.target.value)
                        }
                        onBlur={() => marcarTocadoModal('correo')}
                        placeholder="correo@ejemplo.com"
                      />
                      <ContadorCampo
                        actual={nuevoUsuario.correo}
                        maximo={LIMITES_USUARIO.correo}
                      />
                      {tocadosUsuario.correo && erroresUsuario.correo && (
                        <div className="invalid-feedback d-block">
                          {erroresUsuario.correo}
                        </div>
                      )}
                    </div>

                    <div className="col-md-6">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <label className="form-label fw-semibold mb-0">
                          Contraseña
                        </label>
                        <button
                          type="button"
                          className="btn btn-link btn-sm text-danger text-decoration-none p-0 fw-semibold"
                          onClick={() => {
                            const sugerida = generarContrasenaSegura(12);
                            actualizarCampoModal('contrasena', sugerida);
                            setVerContrasena(true);
                          }}
                        >
                          <i className="bi bi-magic me-1"></i>Generar segura
                        </button>
                      </div>

                      <div className="input-group">
                        <input
                          type={verContrasena ? 'text' : 'password'}
                          autoComplete="new-password"
                          className={claseInputModal('contrasena')}
                          value={nuevoUsuario.contrasena}
                          maxLength={LIMITES_USUARIO.contrasena}
                          onChange={(e) =>
                            actualizarCampoModal('contrasena', e.target.value)
                          }
                          onBlur={() => marcarTocadoModal('contrasena')}
                          placeholder="Mín. 8 caracteres seguros"
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() => setVerContrasena((prev) => !prev)}
                          title={
                            verContrasena
                              ? 'Ocultar contraseña'
                              : 'Ver contraseña'
                          }
                        >
                          <i
                            className={`bi ${
                              verContrasena ? 'bi-eye-slash' : 'bi-eye'
                            }`}
                          ></i>
                        </button>
                      </div>

                      <ContadorCampo
                        actual={nuevoUsuario.contrasena}
                        maximo={LIMITES_USUARIO.contrasena}
                      />

                      {nuevoUsuario.contrasena && (() => {
                        const { reglas, nivel } = evaluarSeguridadContrasena(
                          nuevoUsuario.contrasena
                        );
                        return (
                          <div className="mt-2 p-2 rounded-3 bg-light border">
                            <div className="d-flex justify-content-between small mb-1">
                              <span className="text-muted">Seguridad:</span>
                              <span className={`fw-bold ${nivel.textoColor}`}>
                                {nivel.etiqueta}
                              </span>
                            </div>
                            <div
                              className="progress mb-2"
                              style={{ height: '6px' }}
                            >
                              <div
                                className={`progress-bar ${nivel.color}`}
                                role="progressbar"
                                style={{ width: nivel.ancho }}
                              ></div>
                            </div>
                            <ul className="list-unstyled mb-0 small">
                              {reglas.map((r) => (
                                <li
                                  key={r.id}
                                  className={
                                    r.cumple ? 'text-success' : 'text-muted'
                                  }
                                  style={{ fontSize: '0.78rem' }}
                                >
                                  <i
                                    className={`bi ${
                                      r.cumple
                                        ? 'bi-check-circle-fill'
                                        : 'bi-circle'
                                    } me-1`}
                                  ></i>
                                  {r.texto}
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })()}

                      {tocadosUsuario.contrasena &&
                        erroresUsuario.contrasena && (
                          <div className="invalid-feedback d-block">
                            {erroresUsuario.contrasena}
                          </div>
                        )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold">Rol</label>
                      <select
                        className="form-select"
                        value={nuevoUsuario.rol}
                        onChange={(e) =>
                          actualizarCampoModal('rol', e.target.value)
                        }
                      >
                        <option value="cliente">cliente</option>
                        <option value="empleado">empleado</option>
                        <option value="admin">admin</option>
                      </select>
                    </div>

                    <div className="col-md-6 d-flex align-items-end">
                      <div className="form-check mb-2">
                        <input
                          id="nuevo-usuario-activo"
                          type="checkbox"
                          className="form-check-input"
                          checked={nuevoUsuario.activo}
                          onChange={(e) =>
                            actualizarCampoModal('activo', e.target.checked)
                          }
                        />
                        <label
                          htmlFor="nuevo-usuario-activo"
                          className="form-check-label fw-semibold"
                        >
                          Usuario activo
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="modal-footer px-4 py-3">
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={cerrarModalUsuario}
                    disabled={guardandoUsuario}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="btn btn-danger fw-semibold"
                    disabled={guardandoUsuario}
                  >
                    {guardandoUsuario ? 'Guardando...' : 'Guardar usuario'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}