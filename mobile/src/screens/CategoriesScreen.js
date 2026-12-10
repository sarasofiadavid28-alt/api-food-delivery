// Pantalla que muestra las categorías de platos disponibles en el país seleccionado.

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { obtenerCategoriasPorPais } from '../api';

export default function CategoriesScreen({ route, navigation }) {
  const { paisId, paisNombre } = route.params;
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // Carga las categorías cada vez que cambia el país seleccionado.
  useEffect(() => {
    cargarCategorias();
  }, [paisId]);

  // Llama a GET /api/countries/:id/categories y guarda el arreglo de data.
  async function cargarCategorias() {
    setError('');
    setCargando(true);
    try {
      const resultado = await obtenerCategoriasPorPais(paisId);
      setCategorias(resultado.data);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar las categorías.');
    } finally {
      setCargando(false);
    }
  }

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#e65100" />
        <Text style={styles.textoEstado}>Cargando categorías...</Text>
      </View>
    );
  }

  if (error !== '') {
    return (
      <View style={styles.centrado}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity style={styles.boton} onPress={cargarCategorias}>
          <Text style={styles.textoBoton}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.contenedor}>
      <Text style={styles.subtitulo}>Categorías en {paisNombre}</Text>

      <FlatList
        data={categorias}
        keyExtractor={(item) => item._id}
        ListEmptyComponent={
          <Text style={styles.textoEstado}>
            Este país aún no tiene categorías con platos.
          </Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.tarjeta}
            onPress={() =>
              navigation.navigate('Products', {
                paisId,
                categoriaId: item._id,
                categoriaNombre: item.name,
              })
            }
          >
            <Text style={styles.nombre}>{item.name}</Text>
            {item.description ? (
              <Text style={styles.descripcion}>{item.description}</Text>
            ) : null}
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
  nombre: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222222',
  },
  descripcion: {
    fontSize: 14,
    color: '#666666',
    marginTop: 4,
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
