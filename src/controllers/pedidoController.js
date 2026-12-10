const Pedido = require('../models/Pedido');
const Product = require('../models/Product');
const { estados } = require('../models/Pedido');

const obtenerPedidos = async (req, res) => {
  const { estado } = req.query;
  const filtro = {};
  if (estado) {
    if (!estados.includes(String(estado))) {
      return res.status(400).json({ success: false, message: `Estado inválido. Usa: ${estados.join(', ')}` });
    }
    filtro.estado = String(estado);
  }

  const pedidos = await Pedido.find(filtro).sort({ createdAt: -1 }).lean();
  res.json({ success: true, total: pedidos.length, data: pedidos });
};

const obtenerPedido = async (req, res) => {
  const pedido = await Pedido.findById(req.params.id).lean();
  if (!pedido) return res.status(404).json({ success: false, message: 'Pedido no encontrado' });
  res.json({ success: true, data: pedido });
};

const crearPedido = async (req, res) => {
  const { nombreCliente, telefono, direccion, notas, productos } = req.body;

  if (!Array.isArray(productos) || productos.length === 0) {
    return res.status(400).json({ success: false, message: 'El pedido debe tener al menos un plato' });
  }

  const items = [];
  let total = 0;

  for (const item of productos) {
    const cantidad = Number(item.cantidad);
    if (!Number.isInteger(cantidad) || cantidad < 1) {
      return res.status(400).json({ success: false, message: 'La cantidad debe ser un número entero mayor a 0' });
    }

    const producto = await Product.findById(item.producto);
    if (!producto) return res.status(400).json({ success: false, message: 'Alguno de los platos ya no existe' });
    if (!producto.available) {
      return res.status(409).json({ success: false, message: `El plato "${producto.name}" no está disponible` });
    }

    items.push({ producto: producto._id, nombre: producto.name, precio: producto.price, cantidad });
    total += producto.price * cantidad;
  }

  const pedido = await Pedido.create({ nombreCliente, telefono, direccion, notas, productos: items, total });
  res.status(201).json({ success: true, message: 'Pedido creado', data: pedido });
};

const cambiarEstadoPedido = async (req, res) => {
  const { estado } = req.body;
  if (!estados.includes(estado)) {
    return res.status(400).json({ success: false, message: `Estado inválido. Usa: ${estados.join(', ')}` });
  }

  const pedido = await Pedido.findByIdAndUpdate(req.params.id, { estado }, { returnDocument: 'after', runValidators: true });
  if (!pedido) return res.status(404).json({ success: false, message: 'Pedido no encontrado' });
  res.json({ success: true, message: 'Estado actualizado', data: pedido });
};

module.exports = { obtenerPedidos, obtenerPedido, crearPedido, cambiarEstadoPedido };
