// Pantalla inicial para iniciar sesión o registrar una cuenta de cliente.
// Guarda el token JWT en AsyncStorage y luego navega a la lista de países.

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { iniciarSesion, registrarUsuario, guardarToken } from '../api';

export default function LoginScreen({ navigation }) {
  const [esRegistro, setEsRegistro] = useState(false);
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [telefono, setTelefono] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  // Envía el formulario de login o registro según el modo actual.
  async function manejarEnvio() {
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Ingresa tu correo y contraseña.');
      return;
    }

    if (esRegistro && !nombre.trim()) {
      setError('Ingresa tu nombre para registrarte.');
      return;
    }

    setCargando(true);
    try {
      let resultado;
      if (esRegistro) {
        resultado = await registrarUsuario(
          nombre.trim(),
          email.trim(),
          password,
          telefono.trim()
        );
      } else {
        resultado = await iniciarSesion(email.trim(), password);
      }

      // Guardamos el token devuelto en resultado.data.token para futuras peticiones privadas.
      await guardarToken(resultado.data.token);
      navigation.replace('Countries');
    } catch (err) {
      setError(err.message || 'No se pudo conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  }

  // Alterna entre el formulario de inicio de sesión y el de registro.
  function cambiarModo() {
    setError('');
    setEsRegistro(!esRegistro);
  }

  return (
    <View style={styles.contenedor}>
      <Text style={styles.titulo}>Food Delivery</Text>
      <Text style={styles.subtitulo}>
        {esRegistro ? 'Crear cuenta de cliente' : 'Iniciar sesión'}
      </Text>

      {esRegistro && (
        <TextInput
          style={styles.input}
          placeholder="Nombre completo"
          value={nombre}
          onChangeText={setNombre}
        />
      )}

      <TextInput
        style={styles.input}
        placeholder="Correo electrónico"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {esRegistro && (
        <TextInput
          style={styles.input}
          placeholder="Teléfono (opcional)"
          keyboardType="phone-pad"
          value={telefono}
          onChangeText={setTelefono}
        />
      )}

      {error !== '' && <Text style={styles.error}>{error}</Text>}

      {cargando ? (
        <ActivityIndicator size="large" color="#e65100" style={styles.cargando} />
      ) : (
        <TouchableOpacity style={styles.boton} onPress={manejarEnvio}>
          <Text style={styles.textoBoton}>
            {esRegistro ? 'Registrarse' : 'Entrar'}
          </Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity onPress={cambiarModo} style={styles.enlace}>
        <Text style={styles.textoEnlace}>
          {esRegistro
            ? '¿Ya tienes cuenta? Inicia sesión'
            : '¿No tienes cuenta? Regístrate'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#ffffff',
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#e65100',
    marginBottom: 8,
  },
  subtitulo: {
    fontSize: 18,
    textAlign: 'center',
    color: '#333333',
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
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
    marginTop: 4,
  },
  textoBoton: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  enlace: {
    marginTop: 18,
    alignItems: 'center',
  },
  textoEnlace: {
    color: '#e65100',
    fontSize: 15,
  },
});
