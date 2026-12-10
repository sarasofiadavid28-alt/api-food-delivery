// Pantalla que muestra el detalle completo de un plato y permite agregarlo al carrito.

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { obtenerDetalleProducto } from '../api';

export default function ProductDetailScreen({ route, navigation, agregarAlCarrito }) {
  const { productoId } = route.params;
  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  // Carga el detalle del plato al entrar a la pantalla.
  useEffect(() => {
    cargarDetalle();
  }, [productoId]);

  // Llama a GET /api/products/:id y guarda el objeto recibido en data.
  async function cargarDetalle() {
    setError('');
    setCargando(true);
    try {
      const resultado = await obtenerDetalleProducto(productoId);
      setProducto(resultado.data);
    } catch (err) {
      setError(err.message || 'No se pudo cargar el plato.');
    } finally {
      setCargando(false);
    }
  }

  // Agrega una unidad de este plato al carrito y muestra confirmación visual.
  function manejarAgregar() {
    if (!producto) return;
    agregarAlCarrito(producto);
    setMensaje('Plato agregado al carrito.');
  }

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#e65100" />
        <Text style={styles.textoEstado}>Cargando plato...</Text>
      </View>
    );
  }

  if (error !== '') {
    return (
      <View style={styles.centrado}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity style={styles.boton} onPress={cargarDetalle}>
          <Text style={styles.textoBoton}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!producto) {
    return (
      <View style={styles.centrado}>
        <Text style={styles.textoEstado}>No se encontró el plato.</Text>
      </View>
    );
  }

  return (
    <View style={styles.contenedor}>
      <Text style={styles.nombre}>{producto.name}</Text>
      <Text style={styles.precio}>${producto.price}</Text>

      {producto.country ? (
        <Text style={styles.meta}>
          País: {producto.country.flag || ''} {producto.country.name}
        </Text>
      ) : null}

      {producto.category ? (
        <Text style={styles.meta}>Categoría: {producto.category.name}</Text>
      ) : null}

      <Text style={styles.descripcion}>
        {producto.description || 'Sin descripción.'}
      </Text>

      <Text style={producto.available ? styles.disponible : styles.agotado}>
        {producto.available ? 'Disponible para pedir' : 'No disponible por ahora'}
      </Text>

      {mensaje !== '' && <Text style={styles.confirmacion}>{mensaje}</Text>}

      <TouchableOpacity
        style={[styles.boton, !producto.available && styles.botonDeshabilitado]}
        onPress={manejarAgregar}
        disabled={!producto.available}
      >
        <Text style={styles.textoBoton}>Agregar al carrito</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.botonSecundario}
        onPress={() => navigation.navigate('Cart')}
      >
        <Text style={styles.textoSecundario}>Ir al carrito</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    padding: 20,
    backgroundColor: '#ffffff',
  },
  centrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  nombre: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 8,
  },
  precio: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#e65100',
    marginBottom: 12,
  },
  meta: {
    fontSize: 15,
    color: '#555555',
    marginBottom: 4,
  },
  descripcion: {
    fontSize: 16,
    color: '#333333',
    marginTop: 14,
    marginBottom: 16,
    lineHeight: 22,
  },
  disponible: {
    color: '#2e7d32',
    fontWeight: 'bold',
    marginBottom: 16,
  },
  agotado: {
    color: '#c62828',
    fontWeight: 'bold',
    marginBottom: 16,
  },
  confirmacion: {
    color: '#2e7d32',
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  boton: {
    backgroundColor: '#e65100',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  botonDeshabilitado: {
    backgroundColor: '#bdbdbd',
  },
  textoBoton: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  botonSecundario: {
    borderWidth: 1,
    borderColor: '#e65100',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  textoSecundario: {
    color: '#e65100',
    fontSize: 16,
    fontWeight: 'bold',
  },
  textoEstado: {
    marginTop: 10,
    fontSize: 16,
    color: '#555555',
    textAlign: 'center',
  },
  error: {
    color: '#c62828',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 14,
  },
});
