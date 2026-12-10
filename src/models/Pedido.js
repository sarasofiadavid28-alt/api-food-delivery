const { Schema, model } = require('mongoose');

const estados = ['pendiente', 'preparando', 'en_camino', 'entregado', 'cancelado'];

const pedidoSchema = new Schema(
  {
    nombreCliente: { type: String, required: [true, 'El nombre es obligatorio'], trim: true },
    telefono: { type: String, trim: true },
    direccion: { type: String, required: [true, 'La dirección es obligatoria'], trim: true },
    notas: { type: String, trim: true },
    productos: [
      {
        producto: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        nombre: { type: String, required: true },
        precio: { type: Number, required: true },
        cantidad: { type: Number, required: true, min: [1, 'La cantidad mínima es 1'] },
      },
    ],
    total: { type: Number, required: true },
    estado: { type: String, enum: estados, default: 'pendiente' },
  },
  { timestamps: true, versionKey: false }
);

module.exports = model('Pedido', pedidoSchema);
module.exports.estados = estados;
