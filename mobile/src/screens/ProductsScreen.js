// Pantalla que muestra los platos de un país y una categoría específicos.

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { obtenerProductos } from '../api';

export default function ProductsScreen({ route, navigation }) {
  const { paisId, categoriaId, categoriaNombre } = route.params;
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // Carga los platos filtrados cuando se abre la pantalla o cambian los filtros.
  useEffect(() => {
    cargarProductos();
  }, [paisId, categoriaId]);

  // Llama a GET /api/products?country=ID&category=ID y guarda el arreglo data.
  async function cargarProductos() {
    setError('');
    setCargando(true);
    try {
      const resultado = await obtenerProductos(paisId, categoriaId);
      setProductos(resultado.data);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los platos.');
    } finally {
      setCargando(false);
    }
  }

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#e65100" />
        <Text style={styles.textoEstado}>Cargando platos...</Text>
      </View>
    );
  }

  if (error !== '') {
    return (
      <View style={styles.centrado}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity style={styles.boton} onPress={cargarProductos}>
          <Text style={styles.textoBoton}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.contenedor}>
      <Text style={styles.subtitulo}>{categoriaNombre}</Text>

      <FlatList
        data={productos}
        keyExtractor={(item) => item._id}
        ListEmptyComponent={
          <Text style={styles.textoEstado}>No hay platos en esta categoría.</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.tarjeta}
            onPress={() =>
              navigation.navigate('ProductDetail', {
                productoId: item._id,
              })
            }
          >
            <View style={styles.fila}>
              <Text style={styles.nombre}>{item.name}</Text>
              <Text style={styles.precio}>${item.price}</Text>
            </View>
            <Text style={item.available ? styles.disponible : styles.agotado}>
              {item.available ? 'Disponible' : 'No disponible'}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  centrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  subtitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 12,
  },
  tarjeta: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  fila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nombre: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#222222',
    flex: 1,
    marginRight: 8,
  },
  precio: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#e65100',
  },
  disponible: {
    marginTop: 6,
    color: '#2e7d32',
    fontSize: 13,
  },
  agotado: {
    marginTop: 6,
    color: '#c62828',
    fontSize: 13,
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
  boton: {
    backgroundColor: '#e65100',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  textoBoton: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
});
