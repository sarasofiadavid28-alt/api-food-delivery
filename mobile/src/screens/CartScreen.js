// Pantalla del carrito de compras: muestra los platos agregados, calcula el total,
// envía el pedido al servidor (POST /api/pedidos) y consulta su estado (GET /api/pedidos/:id).

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { crearPedido, obtenerEstadoPedido } from '../api';

export default function CartScreen({
  navigation,
  carrito,
  cambiarCantidad,
  vaciarCarrito,
}) {
  const [nombreCliente, setNombreCliente] = useState('');
  const [direccion, setDireccion] = useState('');
  const [telefono, setTelefono] = useState('');
  const [notas, setNotas] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [pedidoCreado, setPedidoCreado] = useState(null);

  // Calcula el total sumando precio por cantidad de cada plato en el carrito.
  const totalCarrito = carrito.reduce(
    (suma, item) => suma + item.producto.price * item.cantidad,
    0
  );

  // Envía el pedido al backend y guarda la respuesta del pedido creado.
  async function confirmarPedido() {
    setError('');

    if (carrito.length === 0) {
      setError('Tu carrito está vacío.');
      return;
    }

    if (!nombreCliente.trim() || !direccion.trim()) {
      setError('Nombre y dirección son obligatorios.');
      return;
    }

    const cuerpoPedido = {
      nombreCliente: nombreCliente.trim(),
      direccion: direccion.trim(),
      telefono: telefono.trim(),
      notas: notas.trim(),
      productos: carrito.map((item) => ({
        producto: item.producto._id,
        cantidad: item.cantidad,
      })),
    };

    setCargando(true);
    try {
      const resultado = await crearPedido(cuerpoPedido);
      setPedidoCreado(resultado.data);
      vaciarCarrito();
    } catch (err) {
      setError(err.message || 'No se pudo enviar el pedido.');
    } finally {
      setCargando(false);
    }
  }

  // Consulta al servidor el estado actual del pedido ya creado.
  async function actualizarEstado() {
    if (!pedidoCreado) return;
    setError('');
    setCargando(true);
    try {
      const resultado = await obtenerEstadoPedido(pedidoCreado._id);
      setPedidoCreado(resultado.data);
    } catch (err) {
      setError(err.message || 'No se pudo consultar el estado del pedido.');
    } finally {
      setCargando(false);
    }
  }

  // Si ya se creó un pedido, mostramos su resumen y el seguimiento del estado.
  if (pedidoCreado) {
    return (
      <ScrollView contentContainerStyle={styles.contenedor}>
        <Text style={styles.titulo}>¡Pedido confirmado!</Text>

        <View style={styles.tarjeta}>
          <Text style={styles.etiqueta}>ID del pedido:</Text>
          <Text style={styles.valor}>{pedidoCreado._id}</Text>

          <Text style={styles.etiqueta}>Cliente:</Text>
          <Text style={styles.valor}>{pedidoCreado.nombreCliente}</Text>

          <Text style={styles.etiqueta}>Total calculado por el servidor:</Text>
          <Text style={styles.total}>${pedidoCreado.total}</Text>

          <Text style={styles.etiqueta}>Estado actual:</Text>
          <Text style={styles.estado}>{pedidoCreado.estado}</Text>
        </View>

        {error !== '' && <Text style={styles.error}>{error}</Text>}

        {cargando ? (
          <ActivityIndicator size="large" color="#e65100" style={styles.cargando} />
        ) : (
          <TouchableOpacity style={styles.boton} onPress={actualizarEstado}>
            <Text style={styles.textoBoton}>Actualizar estado</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.botonSecundario}
          onPress={() => {
            setPedidoCreado(null);
            navigation.navigate('Countries');
          }}
        >
          <Text style={styles.textoSecundario}>Seguir pidiendo</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.contenedor}>
      <Text style={styles.titulo}>Tu carrito</Text>

      {carrito.length === 0 ? (
        <Text style={styles.vacio}>
          No tienes platos en el carrito todavía.
        </Text>
      ) : (
        <View>
          {carrito.map((item) => (
            <View key={item.producto._id} style={styles.tarjeta}>
              <Text style={styles.nombrePlato}>{item.producto.name}</Text>
              <Text style={styles.precioPlato}>
                ${item.producto.price} x {item.cantidad} = $
                {item.producto.price * item.cantidad}
              </Text>

              <View style={styles.controlesCantidad}>
                <TouchableOpacity
                  style={styles.botonCantidad}
                  onPress={() => cambiarCantidad(item.producto._id, -1)}
                >
                  <Text style={styles.textoCantidad}>-</Text>
                </TouchableOpacity>

                <Text style={styles.numeroCantidad}>{item.cantidad}</Text>

                <TouchableOpacity
                  style={styles.botonCantidad}
                  onPress={() => cambiarCantidad(item.producto._id, 1)}
                >
                  <Text style={styles.textoCantidad}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}

          <Text style={styles.total}>Total a pagar: ${totalCarrito}</Text>

          <Text style={styles.subtitulo}>Datos para la entrega</Text>

          <TextInput
            style={styles.input}
            placeholder="Tu nombre"
            value={nombreCliente}
            onChangeText={setNombreCliente}
          />
          <TextInput
            style={styles.input}
            placeholder="Dirección de entrega"
            value={direccion}
            onChangeText={setDireccion}
          />
          <TextInput
            style={styles.input}
            placeholder="Teléfono (opcional)"
            keyboardType="phone-pad"
            value={telefono}
            onChangeText={setTelefono}
          />
          <TextInput
            style={styles.input}
            placeholder="Notas del pedido (opcional)"
            value={notas}
            onChangeText={setNotas}
          />

          {error !== '' && <Text style={styles.error}>{error}</Text>}

          {cargando ? (
            <ActivityIndicator size="large" color="#e65100" style={styles.cargando} />
          ) : (
            <TouchableOpacity style={styles.boton} onPress={confirmarPedido}>
              <Text style={styles.textoBoton}>Confirmar pedido</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    padding: 16,
    backgroundColor: '#f5f5f5',
    flexGrow: 1,
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 14,
  },
  subtitulo: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#333333',
    marginTop: 12,
    marginBottom: 10,
  },
  vacio: {
    fontSize: 16,
    color: '#666666',
    marginTop: 20,
    textAlign: 'center',
  },
  tarjeta: {
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  nombrePlato: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#222222',
  },
  precioPlato: {
    fontSize: 15,
    color: '#555555',
    marginTop: 4,
  },
  controlesCantidad: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  botonCantidad: {
    backgroundColor: '#eeeeee',
    width: 34,
    height: 34,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoCantidad: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  numeroCantidad: {
    marginHorizontal: 14,
    fontSize: 16,
    fontWeight: 'bold',
  },
  total: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#e65100',
    marginVertical: 10,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    fontSize: 15,
  },
  etiqueta: {
    fontSize: 13,
    color: '#666666',
    marginTop: 8,
  },
  valor: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222222',
  },
  estado: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2e7d32',
    textTransform: 'uppercase',
    marginTop: 2,
  },
  error: {
    color: '#c62828',
    textAlign: 'center',
    marginBottom: 12,
  },
  cargando: {
    marginVertical: 12,
  },
  boton: {
    backgroundColor: '#e65100',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 10,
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
});
