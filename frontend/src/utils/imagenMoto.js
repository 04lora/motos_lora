const imagenesLocales = import.meta.glob('../assets/images/*', {
  eager: true,
  import: 'default',
});

const mapaPorNombre = Object.fromEntries(
  Object.entries(imagenesLocales).map(([ruta, url]) => {
    const nombreArchivo = ruta.split('/').pop()?.toLowerCase() || '';
    return [nombreArchivo, url];
  })
);

export function obtenerUrlImagenMoto(imagen) {
  const valor = (imagen || '').trim();
  if (!valor) return '';

  if (
    valor.startsWith('http://') ||
    valor.startsWith('https://') ||
    valor.startsWith('/')
  ) {
    return valor;
  }

  const soloNombre = valor.split('/').pop()?.toLowerCase() || '';
  return mapaPorNombre[soloNombre] || '';
}