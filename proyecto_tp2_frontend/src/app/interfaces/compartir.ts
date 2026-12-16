export interface CompartidoItem {
  _id: string;
  publicacion: {
    _id: string;
    titulo: string;
    mensaje: string;
    imagen?: string;
    createdAt?: string;
    likesCount?: number;
    guardadosCount?: number;
    usuario?: {
      _id: string;
      nombreUsuario: string;
    };
  };
  remitente: {
    _id: string;
    nombreUsuario: string;
    imagenPerfil?: string;
  };
  destinatario: string;
  createdAt: string;
}