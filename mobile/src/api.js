// Funciones para comunicarse con la API del backend usando fetch.
// Cada función hace una sola petición y devuelve la respuesta { success, message, data }.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from './config';

// Lee la respuesta JSON del servidor y lanza un error claro si algo salió mal.
async function procesarRespuesta(respuesta) {
  const datos = await respuesta.json();

  if (!respuesta.ok || !datos.success) {
    throw new Error(datos.message || 'Ocurrió un error al comunicarse con el servidor');
  }

  return datos;
}

// Guarda el token JWT en el almacenamiento del teléfono.
export async function guardarToken(token) {
  await AsyncStorage.setItem('token', token);
}

// Obtiene el token JWT guardado (o null si no existe).
export async function obtenerToken() {
  return await AsyncStorage.getItem('token');
}

// Elimina el token guardado al cerrar sesión.
export async function borrarToken() {
  await AsyncStorage.removeItem('token');
}

// Inicia sesión con email y contraseña; devuelve { success, message, data: { token, user } }.
export async function iniciarSesion(email, password) {
  const respuesta = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return procesarRespuesta(respuesta);
}

// Registra un usuario nuevo con rol cliente; devuelve { success, message, data: { token, user } }.
export async function registrarUsuario(name, email, password, phone) {
  const respuesta = await fetch(`${API_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password, phone }),
  });
  return procesarRespuesta(respuesta);
}

// Obtiene los datos del usuario autenticado enviando el token en el header Authorization.
export async function obtenerPerfil() {
  const token = await obtenerToken();
  const respuesta = await fetch(`${API_URL}/api/auth/profile`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return procesarRespuesta(respuesta);
}

// Trae la lista completa de países disponibles.
export async function obtenerPaises() {
  const respuesta = await fetch(`${API_URL}/api/countries`);
  return procesarRespuesta(respuesta);
}

// Trae solo las categorías que tienen platos en el país elegido.
export async function obtenerCategoriasPorPais(paisId) {
  const respuesta = await fetch(`${API_URL}/api/countries/${paisId}/categories`);
  return procesarRespuesta(respuesta);
}

// Trae los platos filtrados por país y categoría.
export async function obtenerProductos(paisId, categoriaId) {
  const respuesta = await fetch(
    `${API_URL}/api/products?country=${paisId}&category=${categoriaId}`
  );
  return procesarRespuesta(respuesta);
}

// Trae la información detallada de un solo plato por su ID.
export async function obtenerDetalleProducto(productoId) {
  const respuesta = await fetch(`${API_URL}/api/products/${productoId}`);
  return procesarRespuesta(respuesta);
}

// Envía un nuevo pedido al servidor para que calcule el total y lo guarde.
export async function crearPedido(datosPedido) {
  const respuesta = await fetch(`${API_URL}/api/pedidos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datosPedido),
  });
  return procesarRespuesta(respuesta);
}

// Consulta el pedido por su ID para ver su estado actual.
export async function obtenerEstadoPedido(pedidoId) {
  const respuesta = await fetch(`${API_URL}/api/pedidos/${pedidoId}`);
  return procesarRespuesta(respuesta);
}
