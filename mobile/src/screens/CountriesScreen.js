// Pantalla que muestra la lista de países disponibles para pedir comida.
// Permite elegir un país, ir al carrito o cerrar la sesión actual.

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { obtenerPaises, borrarToken } from '../api';

export default function CountriesScreen({ navigation, carrito }) {
  const [paises, setPaises] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // Carga la lista de países al abrir la pantalla por primera vez.
  useEffect(() => {
    cargarPaises();
  }, []);

  // Llama a GET /api/countries y guarda el arreglo recibido en data.
  async function cargarPaises() {
    setError('');
    setCargando(true);
    try {
      const resultado = await obtenerPaises();
      setPaises(resultado.data);
    } catch (err) {
      setError(err.message || 'No se pudieron cargar los países.');
    } finally {
      setCargando(false);
    }
  }

  // Borra el token guardado y regresa al login.
  async function cerrarSesion() {
    await borrarToken();
    navigation.replace('Login');
  }

  // Suma cuántas unidades hay en el carrito para mostrarlo en el botón.
  const totalEnCarrito = carrito.reduce((suma, item) => suma + item.cantidad, 0);

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator size="large" color="#e65100" />
        <Text style={styles.textoEstado}>Cargando países...</Text>
      </View>
    );
  }

  if (error !== '') {
    return (
      <View style={styles.centrado}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity style={styles.boton} onPress={cargarPaises}>
          <Text style={styles.textoBoton}>Reintentar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.contenedor}>
      <View style={styles.barraSuperior}>
        <TouchableOpacity
          style={styles.botonCarrito}
          onPress={() => navigation.navigate('Cart')}
        >
          <Text style={styles.textoBoton}>Carrito ({totalEnCarrito})</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.botonSalir} onPress={cerrarSesion}>
          <Text style={styles.textoSalir}>Salir</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={paises}
        keyExtractor={(item) => item._id}
        ListEmptyComponent={
          <Text style={styles.textoEstado}>No hay países registrados.</Text>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.tarjeta}
            onPress={() =>
              navigation.navigate('Categories', {
                paisId: item._id,
                paisNombre: item.name,
              })
            }
          >
            <Text style={styles.bandera}>{item.flag || '🍽️'}</Text>
            <View>
              <Text style={styles.nombre}>{item.name}</Text>
              <Text style={styles.codigo}>Código: {item.code}</Text>
            </View>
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
  barraSuperior: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  botonCarrito: {
    backgroundColor: '#e65100',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  botonSalir: {
    backgroundColor: '#eeeeee',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#cccccc',
  },
  textoSalir: {
    color: '#333333',
    fontWeight: 'bold',
  },
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  bandera: {
    fontSize: 32,
    marginRight: 14,
  },
  nombre: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222222',
  },
  codigo: {
    fontSize: 13,
    color: '#666666',
    marginTop: 2,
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
