export interface Publicacion {
  _id?: string;
  titulo: string;
  mensaje: string;
  imagen?: string;
  usuario:{nombreUsuario:string , _id:string};
  likesCount?: number;   
  likes?: string[];     
  activo?: boolean;
  createdAt?: string;
}