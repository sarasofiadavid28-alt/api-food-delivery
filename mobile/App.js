// Archivo principal de la app: configura la navegación entre pantallas
// y guarda el estado simple del carrito compartido usando useState.

import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from './src/screens/LoginScreen';
import CountriesScreen from './src/screens/CountriesScreen';
import CategoriesScreen from './src/screens/CategoriesScreen';
import ProductsScreen from './src/screens/ProductsScreen';
import ProductDetailScreen from './src/screens/ProductDetailScreen';
import CartScreen from './src/screens/CartScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const [carrito, setCarrito] = useState([]);

  // Agrega un plato al carrito o suma 1 a su cantidad si ya estaba agregado.
  function agregarAlCarrito(producto) {
    const existente = carrito.find((item) => item.producto._id === producto._id);

    if (existente) {
      const actualizado = carrito.map((item) =>
        item.producto._id === producto._id
          ? { ...item, cantidad: item.cantidad + 1 }
          : item
      );
      setCarrito(actualizado);
    } else {
      setCarrito([...carrito, { producto, cantidad: 1 }]);
    }
  }

  // Suma o resta unidades de un plato; si llega a 0, lo quita del carrito.
  function cambiarCantidad(productoId, delta) {
    const actualizado = carrito
      .map((item) =>
        item.producto._id === productoId
          ? { ...item, cantidad: item.cantidad + delta }
          : item
      )
      .filter((item) => item.cantidad > 0);

    setCarrito(actualizado);
  }

  // Deja el carrito vacío después de confirmar un pedido.
  function vaciarCarrito() {
    setCarrito([]);
  }

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ title: 'Iniciar sesión' }}
        />

        <Stack.Screen name="Countries" options={{ title: 'Países' }}>
          {(props) => <CountriesScreen {...props} carrito={carrito} />}
        </Stack.Screen>

        <Stack.Screen
          name="Categories"
          component={CategoriesScreen}
          options={{ title: 'Categorías' }}
        />

        <Stack.Screen
          name="Products"
          component={ProductsScreen}
          options={{ title: 'Platos' }}
        />

        <Stack.Screen name="ProductDetail" options={{ title: 'Detalle del plato' }}>
          {(props) => (
            <ProductDetailScreen {...props} agregarAlCarrito={agregarAlCarrito} />
          )}
        </Stack.Screen>

        <Stack.Screen name="Cart" options={{ title: 'Carrito y Pedido' }}>
          {(props) => (
            <CartScreen
              {...props}
              carrito={carrito}
              cambiarCantidad={cambiarCantidad}
              vaciarCarrito={vaciarCarrito}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
